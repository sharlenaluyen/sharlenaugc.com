# sharlenaugc.com

Portfolio site for Sharlena Luyen: photography, short-form video, and long-form video.
It is a plain static site (HTML, CSS, and JavaScript, no build step) hosted on Cloudflare.

## Preview Locally

```sh
npm install        # once, installs Wrangler (Cloudflare's CLI)
npm run dev        # opens a local preview, usually at http://localhost:8787
```

## Deploy to sharlenaugc.com

```sh
npx wrangler login # once, opens your browser to sign in to Cloudflare
npm run deploy
```

`wrangler.jsonc` attaches the site to `sharlenaugc.com` and `www.sharlenaugc.com`.
Because the domain is already on your Cloudflare account, Cloudflare creates the DNS
records and HTTPS certificate on the first deploy. If the domain already has DNS records
for the root or `www` (for example, a parking page), delete them in the Cloudflare
dashboard first, or the deploy will report a conflict.

### Optional: Deploy Automatically From GitHub

Push this repo to GitHub, then in the Cloudflare dashboard go to
**Workers & Pages → Create → Import a repository**, pick the repo, and set the deploy
command to `npx wrangler deploy`. Every push to `main` then updates the live site.

## Updating the Portfolio

All content lives in **`public/content/portfolio.json`**. Edit it, save, and redeploy.

### Photos

1. Put the image in `public/media/photos/` (export JPGs around 1600 to 2000px on the long edge).
2. Add an entry to `photos`:

```json
{
  "src": "media/photos/my-new-photo.jpg",
  "width": 1600, "height": 1067,
  "category": "Interior",
  "tag": "Interior · Natural Light",
  "caption": "A short, sensory caption",
  "alt": "A plain description of what is in the photo, for screen readers"
}
```

Each distinct `category` automatically becomes a filter button.

### Short-Form Videos (Reels, TikToks, Shorts)

Fill in **one** of these for each entry in `shortForm`:

| Field     | Use it for                                                        | Behavior on the site                        |
|-----------|-------------------------------------------------------------------|---------------------------------------------|
| `video`   | An MP4 you host, e.g. `media/videos/reel-1.mp4` (under 25 MB)     | Plays silently on hover; opens with sound   |
| `youtube` | A YouTube Shorts ID (the part after `/shorts/`)                    | Opens in a vertical player                  |
| `link`    | An Instagram or TikTok post URL                                    | Opens the post in a new tab                 |

Add a `poster` image (a strong cover frame) for the best look. Entries with none of the
three fields show a "Coming Soon" badge, so replace or delete the starter entries before
launch. Use `disclosure` for things like `"Sponsored by Example Hotel"` or `"Gifted stay"`.

### Long-Form Videos

Set `youtube` to the video ID (the part after `watch?v=`). The poster falls back to the
YouTube thumbnail if you leave `poster` empty. The player loads only when someone clicks
play, which keeps the page fast.

### Email and Social Links

Edit `site.email` and the `site.socials` URLs at the top of the JSON. A social link with
an empty `url` is hidden. To receive mail at `hello@sharlenaugc.com`, turn on
**Email Routing** for the domain in Cloudflare and forward it to your inbox.

## Brand Notes

Colors, fonts, and copy follow the *UGC Brand Guidelines: Soft, Bright & True*:
Playfair Display and Nunito Sans, the pastel palette in `public/styles.css`, no em dashes,
the Oxford comma, title case headings, and descriptive alt text on every photo.

## Files

```
public/
  index.html               page structure
  styles.css               brand styling
  app.js                   portfolio rendering and interactions
  content/portfolio.json   all portfolio content (edit this)
  media/photos/            images
  404.html                 not-found page
  _headers                 caching and security headers
wrangler.jsonc             Cloudflare deploy settings
```
