# Pranav Sai Bhagath — Portfolio

Static multi-page portfolio built with vanilla HTML, CSS, and ES modules in `public/`. All content lives in `public/data/*.json` and deploys to Cloudflare Workers static assets via `wrangler.jsonc`.

## Adding Hackathon Entries

Edit `public/data/hackathons.json`. Entries are sorted automatically in reverse chronological order by `date` (`YYYY-MM`). Any omitted or empty field is skipped on the page.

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
      "https://res.cloudinary.com/your-cloud/image/upload/v1/photo-1.jpg",
      "https://res.cloudinary.com/your-cloud/image/upload/v1/photo-2.jpg"
    ]
  }
]
```

- **Cloudinary transforms**: `f_auto,q_auto,w_1200` (main photo & lightbox) and `f_auto,q_auto,w_400` (thumbnails) are inserted automatically after `/upload/`.
- **Content-Security-Policy**: If you add a `Content-Security-Policy` header in `public/_headers`, include `https://res.cloudinary.com` in `img-src`.

## Deployment

```powershell
git add -A
git commit -m "Update portfolio"
git push origin main
```
