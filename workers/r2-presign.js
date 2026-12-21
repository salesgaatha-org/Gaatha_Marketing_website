/**
 * Cloudflare Worker — media uploads for the gaa-tha.com admin panels.
 *
 * Address:  https://upload.gaa-tha.com   (custom domain on this Worker)
 * Storage:  R2 bucket "gaatha-media", served publicly at https://media.gaa-tha.com
 *
 *   POST   /?fileName=<folder/name.ext>   body = the file   → stores it, returns { publicUrl }
 *   DELETE /?fileName=<folder/name.ext>                     → removes it
 *
 * Every POST and DELETE must carry the header  X-Upload-Key: <password>.
 * The password is the Worker secret UPLOAD_KEY. It is never written in the
 * website code; the admin pages ask for it once and remember it in the browser
 * (see gaatha-upload-auth.js).
 *
 * Settings this Worker needs (see workers/DEPLOY.md):
 *   R2 binding   BUCKET            → gaatha-media
 *   Secret       UPLOAD_KEY        → the upload password
 *   Variable     R2_CUSTOM_DOMAIN  → https://media.gaa-tha.com
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Upload-Key',
  'Access-Control-Max-Age': '86400',
};

const MAX_BYTES = 95 * 1024 * 1024; // Cloudflare itself refuses request bodies over 100 MB
const ALLOWED_TYPE = /^(image\/|video\/|application\/pdf$)/i;
// folder/name.ext — letters, digits, dot, dash, underscore; at least one folder.
const SAFE_KEY = /^[A-Za-z0-9_-]+(\/[A-Za-z0-9._-]+)+$/;

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json' }, CORS),
  });
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (request.method !== 'POST' && request.method !== 'DELETE') {
      return json({ error: 'Method not allowed. Use POST or DELETE.' }, 405);
    }

    // Fail closed: with no password or bucket configured, nothing is accepted.
    if (!env.UPLOAD_KEY) return json({ error: 'Upload password (UPLOAD_KEY) is not set on the Worker' }, 500);
    if (!env.BUCKET) return json({ error: 'R2 bucket binding (BUCKET) is not set on the Worker' }, 500);

    const given = request.headers.get('X-Upload-Key') || '';
    if (!sameText(given, env.UPLOAD_KEY)) return json({ error: 'Wrong or missing upload password' }, 401);

    const fileName = new URL(request.url).searchParams.get('fileName') || '';
    if (!SAFE_KEY.test(fileName) || fileName.includes('..')) {
      return json({ error: 'fileName must look like folder/name.ext' }, 400);
    }

    try {
      if (request.method === 'DELETE') {
        await env.BUCKET.delete(fileName);
        return json({ success: true, fileName });
      }

      const contentType = (request.headers.get('Content-Type') || '').split(';')[0].trim();
      if (!ALLOWED_TYPE.test(contentType)) {
        return json({ error: 'Only images, videos and PDFs can be uploaded' }, 415);
      }
      const data = await request.arrayBuffer();
      if (!data.byteLength) return json({ error: 'No file data provided' }, 400);
      if (data.byteLength > MAX_BYTES) return json({ error: 'File is larger than 95 MB' }, 413);

      await env.BUCKET.put(fileName, data, {
        httpMetadata: { contentType, cacheControl: 'public, max-age=31536000' },
      });

      const base = String(env.R2_CUSTOM_DOMAIN || 'https://media.gaa-tha.com').replace(/\/+$/, '');
      const publicUrl = (/^https?:\/\//.test(base) ? base : 'https://' + base) + '/' + fileName;
      return json({ success: true, publicUrl, fileName });
    } catch (error) {
      return json({ error: (error && error.message) || 'Storage request failed' }, 500);
    }
  },
};
