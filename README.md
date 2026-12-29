# Truss Health website (trusshealth.ai)

The website of Truss Health for every country, an agentic-AI medical-device company for wound care. It introduces the company and its platform, the people and partners behind it, its license and research, news, jobs, and a contact form.

It is a plain static site (HTML, CSS and JavaScript, no framework and no build step), served by nginx in a Docker container on **Azure Container Apps**.

## Pages

| Page | File | What it shows |
|---|---|---|
| Home | `index.html` | Headline, the healing-trajectory chart, the platform (Predict · Detect · Assess), clinical research |
| About | `about.html` | Vision and mission; people (Dr. Kosana, Dr. Alper); partners (KIMS Hospitals, AMTZ, Advanced Wound Healing Clinics, UNLV); CDSCO license, ISO 13485 and the JMIR study |
| Newsroom | `news.html` | Carousel of every story, then all stories by year; each story links to its LinkedIn post |
| Blog | `blog.html`, `blog/*.html` | Articles on infection and range of motion after knee replacement, knee replacement with diabetes and chronic wounds, with sources; one page per post |
| Contact | `contact.html` | Contact form (sent to MailerLite) beside the three offices |
| Careers | `careers.html` | Open roles; applications by email |
| Privacy policy | `privacy.html` | What happens to the details people send; linked under the contact form |
| Not found | `404.html` | Shown with a real 404 status for any address that doesn't exist |

## Folder structure

```
├── index.html, about.html, news.html, blog.html, contact.html, careers.html, privacy.html
├── blog/                 one HTML page per blog post
├── 404.html              page not found
├── google95043aa3351235d9.html   proves to Google Search Console that the site is ours; never rename, edit or delete it
├── robots.txt            lets search engines in, points to the sitemap
├── sitemap.xml           every page and blog post, for search engines
├── css/
│   ├── site.css          all styles; colors, fonts and spacing are variables at the top
│   └── theme.css         page background colors (one setting)
├── js/
│   └── site.js           menu, animations, office cards, form checks and sending, careers dialog, © years
├── images/
│   ├── logo/             logo and T mark (SVG), square PNG mark for search engines
│   ├── people/           portraits
│   ├── partners/         partnership photos
│   ├── news/             newsroom photos
│   ├── certification/    CDSCO and ISO 13485 seals, JMIR study photo
│   ├── blog/             one photo per blog post (Wikimedia Commons; credit under each photo)
│   └── link-preview.png  picture shown when a link is shared (WhatsApp, LinkedIn)
├── Dockerfile            builds the container
├── .dockerignore         keeps everything but the site out of the build
├── docker/
│   └── nginx.conf        web server settings (see below)
├── .gitattributes        container files keep Linux line endings
└── .gitignore
```

## What each part does

- **Pages** share the same header menu and footer. Each page has its own title, description, official address (canonical link) and link-preview tags. The home page also carries the company's details in a form search engines and AI assistants read (schema.org `Organization`).
- **`css/site.css`**: every color is a variable in `:root` (brand navy, cream, blue, orange), so a color changes in one place. Fonts are Montserrat (headings) and DM Sans (text), from Google Fonts.
- **`js/site.js`**:
  - mobile menu
  - fade-in of sections and the chart drawing as they scroll into view
  - the About page's "on this page" bar
  - the rotating office cards on Contact
  - the news carousel, built from the stories listed in `news.html`: add a story to the list and it appears in both places
  - the contact form's checks and sending
  - the careers dialog
  - the cookie question, and Google Analytics for visitors who accept
  - the footer year, which turns "© 2026" into "© 2026–2027" next year, and so on

  The site still reads correctly with JavaScript off.
- **Contact form**: posts straight from the visitor's browser to MailerLite (`assets.mailerlite.com`) and reads the reply, so the visitor stays on the page and sees our own thank-you. The site itself stores nothing. A hidden field catches spam bots.
- **Google Analytics**: runs through Google Tag Manager (`GTM-WFCFF57C`), loaded by `js/site.js` on every page. Nothing is loaded from Google Tag Manager or Analytics until the visitor accepts cookies; advertising use is always denied. "Cookie settings" in the footer asks again, and rejecting deletes the cookies. It runs only on trusshealth.ai, so test copies show the question but count nothing. What is measured is set at tagmanager.google.com. If that changes, `privacy.html` may need to change too.
- **Google Search Console**: two proofs that the site is ours, the file above and the `google-site-verification` tag on the home page. Both must stay.

## Run it locally

Needs Docker Desktop. Opening the files by double-clicking shows a page, but its links to other pages don't work: they have no `.html`, and it takes the server (or GitHub Pages) to find the right file.

```
docker build -t truss-health:test .
docker run -d --name truss-test -p 8088:8080 truss-health:test
```

- Open http://localhost:8088
- Stop it: `docker rm -f truss-test`

## Docker image

- **Base**: `nginx:1.30-alpine`, the official nginx image, stable branch 1.30, on Alpine Linux. Version 1.30.9 was released on 9 Dec 2026 with security fixes. Alpine is a minimal Linux made for containers.
- **Only the site goes in**: the pages, `blog/`, `404.html`, `robots.txt`, `sitemap.xml`, `css/`, `js/` and `images/`. nginx's default page and default server settings are removed. `.dockerignore` keeps everything else (notes, drafts, Git history) out of the build.
- **The configuration is copied before the pages**, so changing a page rebuilds only the last layers.
- **Runs as user `web` (uid 1001) on port 8080**, not as root (see Security).
- **`nginx -t` runs during the build, as that user**, so a configuration that would fail at start-up fails the build instead.
- **Health check**: `/healthz` answers `ok`. Azure uses it to tell whether the container is alive.

## nginx (`docker/nginx.conf`)

- **One server on port 8080.** Azure's ingress takes visitors on HTTPS (443) and passes them to it.
- **Addresses without `.html`**: `/about` shows `about.html`, `/blog/<post>` shows the post, `/` shows `index.html`. An address typed with `.html` or with a `/` at the end is redirected to the clean one. The exception is Google's Search Console file, which must keep its full name.
- **Real 404s**: a missing address gets `404.html` with status 404, so search engines don't index error pages.
- **Caching**:

  | Content | Browsers keep it |
  |---|---|
  | Pages, CSS and JavaScript | Checked on every visit, downloaded again only if changed |
  | Images | 1 day |

  File names don't change between versions, so these stay short and updates show up quickly.
- **Compression** (gzip) for HTML, CSS, JavaScript, SVG and XML over 1 KB.
- **Redirects are path-only** (`absolute_redirect off`), so they don't point at the container's internal port 8080.
- **Access logging is off**: no visitor addresses are written to logs. Errors go to the container's error output, which Azure collects.

## Security

### The container

- **No root.** nginx runs as `web`, an ordinary user. Port 8080 is used because ports below 1024 would need root. If nginx were ever broken into, the attacker would have an ordinary user's rights, not the container's administrator's.
- **The site files can't be changed by the server.** They belong to root and are read-only for `web`. Only `/var/cache/nginx` (temporary files, the process ID) is writable.
- **Supported, patched software.** nginx 1.27, used by the old site, has had no updates since June 2025. 1.30 is the supported stable branch. **Rebuild the image at least monthly, and straight away when nginx or Alpine announce a security fix**: `nginx:1.30-alpine` always pulls the latest 1.30.x.
- **Nothing else in the image**: no notes, scripts, source images or Git files.

### Requests

- **Read-only.** Only `GET` and `HEAD` are accepted; anything else gets `405`. The site has no forms of its own (the contact form goes to MailerLite).
- **No request bodies**: limited to 1 KB (`client_max_body_size`).
- **Version hidden**: `server_tokens off`, so responses and error pages don't say which nginx version runs.

### Response headers (on every response, error pages included)

| Header | What it does |
|---|---|
| `Strict-Transport-Security: max-age=31536000` | Browsers use only HTTPS for this site for a year, even if someone types `http://` |
| `Content-Security-Policy` | Lists exactly what a page may load (below). Blocks injected scripts and content from other sites |
| `X-Content-Type-Options: nosniff` | Browsers use the declared file type and don't guess, so a file can't be run as something it isn't |
| `X-Frame-Options: DENY` | No other site can show ours inside a frame (stops click-jacking) |
| `Referrer-Policy: strict-origin-when-cross-origin` | Other sites see only our domain, not the full page address, when a visitor follows a link out |
| `Permissions-Policy` | Turns off camera, microphone, location, payment and USB for the site |
| `Cross-Origin-Opener-Policy: same-origin` | Keeps our pages apart from windows opened by other sites |

**Content Security Policy, directive by directive**

| Directive | Allows |
|---|---|
| `default-src 'self'` | Anything not listed below: only from our own site |
| `script-src 'self' 'sha256-…' https://www.googletagmanager.com` | Our `js/site.js`, Google Tag Manager, plus the one-line inline script in each page's head (it marks that JavaScript is on), allowed by its exact fingerprint. **If that line changes, update the hash** |
| `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com` | Our CSS, Google Fonts' CSS, and inline styles (the logo animation uses them) |
| `font-src https://fonts.gstatic.com` | Google Fonts files |
| `img-src 'self'` and two Google addresses | Our own images, and Google Analytics' measuring requests |
| `connect-src 'self' https://assets.mailerlite.com` and three Google addresses | The contact form sending to MailerLite, and Google Analytics sending visits |
| `form-action 'self' https://assets.mailerlite.com` | Where a form may be sent |
| `frame-ancestors 'none'` | No site may frame ours |
| `base-uri 'self'`, `object-src 'none'` | No page-address tricks, no plug-ins |
| `upgrade-insecure-requests` | Anything requested over `http://` is fetched over HTTPS |

The Google addresses are [Google's own list](https://developers.google.com/tag-platform/security/guides/csp) for Tag Manager with Analytics. A new kind of tag added in Tag Manager may need more addresses here; until then the policy blocks it.

### HTTPS

The container speaks plain HTTP on 8080 inside Azure; Azure's ingress handles HTTPS and the certificate. In the Container App, set ingress to **HTTPS only** (no insecure connections) and target port 8080.

## Updating the site

- **Text or images**: edit the files, rebuild, redeploy. Update `<lastmod>` in `sitemap.xml` for changed pages.
- **The inline script in the page heads**: if it changes, update its hash in the Content Security Policy.
- **New page**: put it at the top level (the `Dockerfile` copies every `*.html` there) and add it to `sitemap.xml` and to the menu of every page. Use lowercase letters, digits and hyphens in the file name, and write links and addresses without `.html`. nginx needs no change.
- **New blog post**: copy an existing post in `blog/` (it already has the head, menu, footer and structured data), change the title, description, canonical address, dates and text, add a card to `blog.html` and an entry to `sitemap.xml`. Pages in `blog/` link to the rest of the site with `../`, without `.html` (`../about`; the home page is `../`). No change to nginx or the `Dockerfile` is needed.
- **Security**: rebuild monthly and after nginx or Alpine security releases.
