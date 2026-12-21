# Media hosting and uploads — how it is set up and how to rebuild it

Every image and video the admin panels upload is stored in Cloudflare R2 and
shown on the site from `https://media.gaa-tha.com`. If that address stops
working, **all uploaded images and videos disappear from the website**, so the
pieces below must all stay in place.

## What must exist

Everything lives in **one Cloudflare account: the one that holds the
`gaa-tha.com` domain**. A bucket or Worker in any other account cannot be
connected to the domain.

| Piece | Name | What it does |
|---|---|---|
| R2 bucket | `gaatha-media` | Stores the files |
| Bucket custom domain | `media.gaa-tha.com` | Public address of the files |
| Worker | `r2-presign` | Receives uploads from the admin panels and writes them to the bucket |
| Worker custom domain | `upload.gaa-tha.com` | Address the admin panels send uploads to |
| Worker R2 binding | `BUCKET` → `gaatha-media` | Lets the Worker write to the bucket |
| Worker variable | `R2_CUSTOM_DOMAIN` = `https://media.gaa-tha.com` | Used to build the public link |
| Worker secret | `UPLOAD_KEY` | The upload password admins type once per browser |

The website code refers only to `media.gaa-tha.com`, `upload.gaa-tha.com` and
`publish.gaa-tha.com`. None of them depends on a Cloudflare account name.

## Rules that prevent another outage

1. **Never delete the `gaatha-media` bucket or its custom domain.** Cloudflare
   cannot restore a deleted bucket.
2. **Do not move `gaa-tha.com` to another Cloudflare account** without first
   recreating the bucket, its files and the Worker there. Moving the domain
   alone breaks `media.gaa-tha.com` (Cloudflare "Error 1000").
3. **Do not edit the `media`, `upload` or `publish` DNS records by hand.** Cloudflare
   creates them when the custom domains are connected.
4. **Keep the R2 payment method valid** and have at least two people with
   access to the Cloudflare account.
5. **Keep the original files.** Save every image and video you upload in a
   shared folder (for example Google Drive) as well. R2 is not a backup.

## Setting it up from scratch (Cloudflare dashboard)

1. **Bucket:** R2 → Create bucket → name `gaatha-media`.
2. **Public address:** bucket → Settings → Custom Domains → Add →
   `media.gaa-tha.com`. If Cloudflare says a DNS record already exists, delete
   the `media` record under `gaa-tha.com` → DNS → Records and add it again.
   Wait for the status to show Active.
3. **Worker:** Workers & Pages → Create → Worker → name `r2-presign` → Deploy,
   then Edit code, replace everything with the contents of
   `workers/r2-presign.js`, and Deploy.
4. **Worker settings:** `r2-presign` → Settings:
   - Bindings → Add → R2 bucket → variable name `BUCKET`, bucket `gaatha-media`.
   - Variables and Secrets → Add → type Text, name `R2_CUSTOM_DOMAIN`,
     value `https://media.gaa-tha.com`.
   - Variables and Secrets → Add → type Secret, name `UPLOAD_KEY`, value a long
     password of your choice. Store it in your password manager.
   - Domains & Routes → Add → Custom domain → `upload.gaa-tha.com`.
5. Deploy the Worker again if the dashboard asks.

With the Wrangler command line instead of steps 3–5:

```bash
cd workers
```

```bash
npx wrangler login
```

```bash
npx wrangler secret put UPLOAD_KEY
```

```bash
npx wrangler deploy
```

## Checking that it works

- `https://media.gaa-tha.com/anything.png` shows a plain "404 Not Found"
  page. A Cloudflare "Error 1000" page means the bucket's custom domain is not
  connected.
- `https://upload.gaa-tha.com` shows
  `{"error":"Method not allowed. Use POST or DELETE."}`.
- In an admin panel, upload an image. The browser asks for the upload password
  once; the image then appears and its link starts with
  `https://media.gaa-tha.com/`.

## The upload password

- Admins are asked for it the first time they upload or delete a file in each
  browser. It is remembered on that device only.
- To change it: Worker → Settings → Variables and Secrets → edit `UPLOAD_KEY`.
  Each admin is asked for the new one on their next upload.
- It is never written in the website code or in this repository.

## Limits

- Images, videos and PDFs only, up to 95 MB per file.
- File names look like `folder/name.ext` (the admin panels generate them).

## Publish button

The "Publish site" button in the content admin calls a second Worker, which
asks GitHub to rebuild and redeploy the site. Media uploaded in the reels,
clients, websites and branding panels appears on the site straight away; the
Publish button is only needed to bake content-admin changes into the service,
case-study and blog pages.

| Piece | Name |
|---|---|
| Worker | `gaatha-publish` (code: `workers/publish-hook.js`) |
| Worker custom domain | `publish.gaa-tha.com` |
| Worker variable | `GITHUB_REPO` = `salesgaatha-org/Gaatha_Marketing_website` |
| Worker secret | `UPLOAD_KEY` — the same upload password as above |
| Worker secret | `GITHUB_TOKEN` — a GitHub fine-grained token (below) |

Creating the GitHub token: GitHub → Settings → Developer settings → Personal
access tokens → Fine-grained tokens → Generate new token. Resource owner
`salesgaatha-org`, repository access "Only select repositories" →
`Gaatha_Marketing_website`, repository permission **Contents: Read and write**.
The token has an expiry date; when it expires the Publish button fails with
"Publish hook returned 502" and a new token must be saved in `GITHUB_TOKEN`.

Check: `https://publish.gaa-tha.com` shows `{"error":"POST only"}`.

If the button is unavailable, the same rebuild can be started by hand:
GitHub → the repository → Actions → "Deploy to Netlify" → Run workflow.
