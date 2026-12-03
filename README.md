# Pranav Sai Bhagath — Portfolio

Static multi-page portfolio built with vanilla HTML, CSS, and ES modules in `public/`. All content lives in `public/data/*.json` and deploys to Cloudflare Workers static assets via `wrangler.jsonc`.

## Adding Project Covers (`public/data/projects.json`)

Each project card supports two optional media fields:
- `"image"`: A Cloudinary URL used as the full 4:3 cover photo (grayscale at rest, full color on hover/focus). When empty, a deterministic typographic cover is generated automatically.
- `"screen"`: A transparent product screenshot anchored bottom-right at 82% width over the cover with a dark wash behind it.

## Adding Hackathon Entries (`public/data/hackathons.json`)

Entries are sorted automatically in reverse chronological order by `date` (`YYYY-MM`). Any omitted or empty field is skipped on the page.

```json
[
  {
    "name": "Hackathon Name",
    "organizer": "Organizer",
    "date": "2026-02",
    "result": "Winner",
    "project": "Project Name",
    "description": "Two to three sentences describing what you built.",
    "repo": "https://github.com/pranav-bhagath19/repo-name",
    "photos": [
      "https://res.cloudinary.com/your-cloud/image/upload/v1/photo-1.jpg"
    ]
  }
]
```

- **Cloudinary transforms**: `f_auto,q_auto,w_1200` (main photo & lightbox) and `f_auto,q_auto,w_400` (thumbnails) are inserted automatically after `/upload/`.
- **Content-Security-Policy**: If you add a `Content-Security-Policy` header in `public/_headers`, include `https://res.cloudinary.com` in `img-src`.

## Auditing CSS & Deploying

```powershell
node scripts/audit-css.mjs
git add -A
git commit -m "Update portfolio"
git push origin main
```
