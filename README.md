# Pranav Sai Bhagath — Portfolio

Static multi-page portfolio built with vanilla HTML, CSS, and ES modules in `public/`. All content lives in `public/data/*.json` and deploys to Cloudflare Workers static assets via `wrangler.jsonc`.

## Adding Project Covers (`public/data/projects.json`)

Each project card supports two optional media fields:
- `"image"`: A Cloudinary URL used as the full 4:3 cover photo (grayscale at rest, full color on hover/focus). When empty, a deterministic typographic cover is generated automatically.
- `"screen"`: A transparent product screenshot anchored bottom-right at 82% width over the cover with a dark wash behind it.

## Adding a hackathon

Open `public/data/hackathons.json`, find the next empty slot by `id` (`h9` down to `h1`), fill in the fields, paste your Cloudinary URLs into `photos`, set `date` as `YYYY-MM`, then commit and push. Dated entries sort newest-first automatically and win numbers (`01` to `09`) adjust to match.

Example entry (replace with real details):

```json
{
  "id": "h9",
  "name": "Example AI Buildathon 2026",
  "position": "1st",
  "achievement": "Built an agentic triage assistant for campus helpdesk tickets.",
  "date": "2026-03",
  "photos": [
    "https://res.cloudinary.com/demo-cloud/image/upload/v1/sample-stage.jpg",
    "https://res.cloudinary.com/demo-cloud/image/upload/v1/sample-team.jpg"
  ],
  "repo": "https://github.com/pranav-bhagath19/example-repo",
  "description": "Implemented a multi-step routing graph with FastAPI and LangGraph. Shipped a working demo in 24 hours."
}
```

- **Cloudinary transforms**: `f_auto,q_auto,w_900` (covers) and `f_auto,q_auto,w_1600` (lightbox) are inserted automatically after `/upload/`.
- **Content-Security-Policy**: If you add a `Content-Security-Policy` header in `public/_headers`, include `https://res.cloudinary.com` in `img-src`.

## Auditing CSS & Deploying

```powershell
node scripts/audit-css.mjs
git add -A
git commit -m "Update portfolio"
git push origin main
```
