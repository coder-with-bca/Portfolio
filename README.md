# Coder With BCA — Portfolio

A static developer portfolio for **Akash Maurya (Akki)**, creator behind **Coder With BCA**.
Built with plain HTML, CSS, and JavaScript—no frameworks or build step required, and ready to deploy to GitHub Pages at `/Portfolio/`.

## Files

- `index.html` — Page markup, semantic sections, metadata, and JSON-LD schema
- `styles.css` — Dark-navy/cyan/mint theme, responsive layout, orbital emblem animation, and `prefers-reduced-motion` support
- `script.js` — Mobile menu drawer, scroll progress bar, progressive reveal animations, and contact form validation/clipboard copy
- `assets/coder-with-bca-logo.png` — Circular logo emblem used in the header and hero
- `assets/favicon.svg` — Editable vector favicon
- `assets/social-preview.svg` — Editable SVG source for the social sharing card
- `assets/social-preview.png` — 1200×630 Open Graph / Twitter preview image
- `LICENSE` — MIT License

## Local Preview

Because the site uses relative asset paths (`styles.css`, `script.js`, `assets/...`), you can preview it with any static server:

```bash
# Using Python (if installed)
python -m http.server 8080
```

Then open `http://localhost:8080/` in your browser. To mirror the GitHub Pages `/Portfolio/` subpath locally, place the folder inside a parent directory named `Portfolio` or serve from the parent folder and open `http://localhost:8080/Portfolio/`.

## Deploy to GitHub Pages (`/Portfolio/`)

1. Put all files (`index.html`, `styles.css`, `script.js`, `assets/`, `README.md`, `LICENSE`) at the root of your `Portfolio` repository.
2. Open **Settings → Pages** in the repository.
3. Choose **Deploy from a branch**, select your main branch and `/ (root)`, and save.
4. Your site will be served at `https://coder-with-bca.github.io/Portfolio/`.

## Enabling Real Contact Form Submissions Later

GitHub Pages only hosts static files, so the contact form defaults to **Copy message** mode (`CONTACT_CONFIG.endpoint = ""` in `script.js`). Nothing is transmitted in the background.

If you decide to enable direct form submissions later:

1. Pick a static-form provider (for example **Formspree**, **Web3Forms**, or your own **Cloudflare Worker** / serverless endpoint) that provides a public form submission URL without exposing private API secrets in client-side JavaScript.
2. Open `script.js` and set `CONTACT_CONFIG.endpoint` to your approved HTTPS endpoint URL (for example `"https://formspree.io/f/your-form-id"`).
3. Test a real submission and verify your provider's dashboard receives the message and returns a `2xx` HTTP response. The button label automatically switches to **Send message** when `endpoint` is non-empty.
4. Update the short helper paragraph next to the form in `index.html` to describe how submissions are handled.
