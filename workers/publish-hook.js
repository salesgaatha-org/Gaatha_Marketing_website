/**
 * Cloudflare Worker — "Publish site" hook for content-admin.html
 *
 * The admin panel POSTs here; the worker fires a GitHub `repository_dispatch`
 * event (type `cms-publish`) on the site repo, which runs
 * .github/workflows/deploy.yml: it rebuilds every page with the Firebase
 * overrides merged in (node build/build.js), commits the output and deploys
 * to Netlify. The GitHub token never leaves this worker.
 *
 * Address: https://publish.gaa-tha.com (custom domain on this Worker).
 * Every POST must carry the header  X-Upload-Key: <password>, the same
 * password as the upload Worker (gaatha-upload-auth.js adds it).
 *
 * Settings (see workers/DEPLOY.md):
 *   Secret    UPLOAD_KEY     the admin upload password
 *   Secret    GITHUB_TOKEN   fine-grained PAT with "Contents: read & write" on the repo
 *   Variable  GITHUB_REPO    salesgaatha-org/Gaatha_Marketing_website
 */
export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Upload-Key',
      'Access-Control-Max-Age': '86400',
      'Content-Type': 'application/json',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST') return new Response(JSON.stringify({ error: 'POST only' }), { status: 405, headers: cors });
    if (!env.GITHUB_TOKEN || !env.GITHUB_REPO || !env.UPLOAD_KEY) return new Response(JSON.stringify({ error: 'Publish hook not configured' }), { status: 500, headers: cors });
    if ((request.headers.get('X-Upload-Key') || '') !== env.UPLOAD_KEY) return new Response(JSON.stringify({ error: 'Wrong or missing upload password' }), { status: 401, headers: cors });

    let payload = {};
    try { payload = await request.json(); } catch (_) { /* optional body */ }

    const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/dispatches`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'gaatha-publish-hook',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ event_type: 'cms-publish', client_payload: { requestedAt: payload.requestedAt || new Date().toISOString(), by: payload.by || 'admin' } }),
    });

    if (res.status !== 204) {
      const text = await res.text();
      return new Response(JSON.stringify({ error: 'GitHub refused the dispatch', status: res.status, detail: text.slice(0, 300) }), { status: 502, headers: cors });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: cors });
  },
};
