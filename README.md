# Drawing gallery

A website for selling original drawings, with a private admin at `/admin`.
Buyers contact you on WhatsApp, email or Instagram; there is no cart or payment.

- **Next.js 16** (App Router, Cache Components), Tailwind CSS 4, Motion, Lenis
- **Vercel Blob** stores every image and one data file, `data/site.json`. No database.
- Until you upload your own work, the site shows 8 placeholder drawings so it looks complete.

## Deploy guide

You need a free [GitHub](https://github.com) account, a free [Vercel](https://vercel.com) account, and Node.js 20 or newer.

### 1. Push to GitHub and import into Vercel

```bash
cd D:\drawing-gallery
git add .
git commit -m "Drawing gallery"
```

On GitHub, create an empty repository (no README), then run the two commands GitHub shows under
"push an existing repository", for example:

```bash
git branch -M main
git remote add origin https://github.com/YOUR-NAME/drawing-gallery.git
git push -u origin main
```

In Vercel: **Add New → Project → Import** your repository → **Deploy**. Leave the settings as they are.
The first deploy shows the placeholder site.

### 2. Create a Blob store

In the Vercel project: **Storage → Create → Blob**, choose **Public** access, and connect it
to all environments. Vercel adds `BLOB_READ_WRITE_TOKEN` to the project for you.

### 3. Generate your password hash

In the project folder, with a password of at least 10 characters:

```bash
npm run secrets -- "your long admin password"
```

It prints two blocks: values for Vercel, and lines for `.env.local`. Keep the window open for step 4.

### 4. Add the environment variables

**In Vercel** (Settings → Environment Variables), add the two values from the first block exactly as printed:

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD_HASH` | starts with `$2b$12$` |
| `SESSION_SECRET` | 64 random letters and digits |

**On your computer**, open `.env.local` and:

- paste `BLOB_READ_WRITE_TOKEN` from Vercel → Storage → your Blob store → **.env.local** tab
- replace the `ADMIN_PASSWORD_HASH` and `SESSION_SECRET` lines with the second block. In this file every `$`
  in the hash must be written as `\$`; the generator already does that for you.

`.env.local` is never committed, so your password stays on your machine.

### 5. Run locally, then deploy

```bash
npm install
npm run dev
```

Open http://localhost:3500 for the site and http://localhost:3500/admin for the admin.
When it looks right, redeploy: in Vercel, **Deployments → ⋯ → Redeploy** (needed once so the new variables apply),
or simply push a new commit.

### 6. Log in and upload your first drawings

Go to `https://your-site.vercel.app/admin`, sign in, open **Artworks**, and drop in photos (or use **Take photo**
on your phone). Each one becomes a hidden draft. Open it, add the title, price and details, set it to
**Available**, and save. It is live straight away.

Then make it yours in **Site settings** (name, logo, colours, WhatsApp number, hero image) and **Pages**
(story, about, commissions). Delete or hide the placeholder drawings whenever you like.

## Good to know

- **Backups:** a copy of `site.json` is saved before every change and the last 10 are kept (Admin → Backups).
  Use **Export backup** now and then for a copy on your own computer.
- **Deleted images are gone.** Deleting a drawing or replacing an image also deletes the old file, so restoring an
  older backup brings back the text but not images deleted since.
- **Login lock:** 5 wrong passwords lock login for 5 minutes. The count is kept in server memory, so a new server
  instance starts it fresh.
- **Without a Blob token** the site still runs locally: data is kept in a `.data` folder, but image uploads are disabled.
- **Image protection** is light: a watermark and no right-click save. Anyone determined can still take a screenshot.
- Fixed wording that has no admin field (process steps, commission steps, FAQ) lives in `src/lib/copy.ts`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site locally |
| `npm run build` | Production build (what Vercel runs) |
| `npm test` | Unit tests |
| `npm run secrets -- "password"` | Generate `ADMIN_PASSWORD_HASH` and `SESSION_SECRET` |
| `node scripts/make-placeholders.mjs` | Regenerate the placeholder drawings |
