# Zerofold

A statically deployable website built with semantic HTML, CSS and vanilla JavaScript. No runtime libraries, framework, API keys or installation are required.

## Run locally

With Node.js installed, run from this directory:

```sh
npm run dev
```

Open **http://localhost:8080**. Stop with Ctrl+C. If PowerShell blocks npm's script shim, use `npm.cmd run dev`, or run `node scripts/serve.mjs` directly.

VS Code: **Terminal → Run Task → Zerofold: local preview**. The existing Chrome launch configuration uses the same port. Alternatively, open [index.html](./index.html) with Live Server. The site can also be viewed directly from the file system; clipboard permissions work best on localhost or HTTPS.

## Production build

```sh
npm run check
npm run build
npm run preview
```

Stop the development server before starting the production preview, since both default to port 8080. Use `node scripts/serve.mjs --dist --port=8081` for a simultaneous preview.

The build copies an explicit list of public files into [dist/](./dist/). It has no compilation step. Upload the **contents** of that directory to a static host. Nothing has been published or deployed externally.

Enable HTTPS and the host's Brotli/gzip compression. The included server provides gzip for local measurement but is a development preview server, not a production service. Set a verified absolute canonical URL, `og:url`, and absolute social-image URL when the production domain is known. No domain has been invented.

## Update the content

- [index.html](./index.html): navigation, all page copy, services, five process steps, contact form, privacy notice and retained product demos.
- [styles.css](./styles.css): semantic palette, typography, spacing, layouts and responsive breakpoints. Tokens are in `:root`.
- [main.js](./main.js): dialogs, focus handling, active navigation, service selection, inline validation, brief download and clipboard behavior.
- [motion.js](./motion.js): subtle ribbon parallax, process-line simplification, section entrances and magnetic button movement.
- [lab.js](./lab.js) and [lab.css](./lab.css): the retained sample order and dispatch concepts. These are explicitly local simulations, not connected services.

## Contact configuration

There is **no configured mailbox or submission backend**. The form validates the fields and prepares a brief that can be copied or downloaded. It never displays a false delivery confirmation or sends data automatically.

When a public mailbox is verified, set `publicEmail` in [config.js](./config.js). This reveals the mailbox and adds an **Open email app** action with the prepared brief. The visitor still sends the email themselves. Do not put secrets in this public configuration file.

If a submission service is added later, implement its real success/error states and update the privacy notice to describe that service. Currently, form details stay in page memory until cleared or reloaded; there is no local storage, analytics or tracking code.

## Artwork and motion

The original Z ribbon brandmark has light and dark variants in [assets/](./assets/). Edit the `shape` path in [scripts/generate-art.mjs](./scripts/generate-art.mjs), then run `npm run art` to regenerate the mark, wordmark arrangements, favicon and vector sculpture sources. Changing the HTML wordmark text is separate from the exported SVG arrangement.

The current sculpture is rendered by [scripts/render-metal.mjs](./scripts/render-metal.mjs): a smooth parametric ribbon with rounded edges, reflected studio lights, orange strips and a subdued floor reflection. WebGL runs only in this optional offline rendering tool. The website serves responsive WebP images and needs no client-side WebGL. Earlier vector studies remain in the source repository but are not deployed.

To export new WebP files and the social preview after changing the sculpture, install the optional **development-only** renderer and use an installed Google Chrome:

```sh
npm install --no-save --package-lock=false playwright
node scripts/export-art.mjs
npm run build
```

These tools are not shipped or required to run/build the existing site. The social artwork is saved as [assets/zerofold-social.png](./assets/zerofold-social.png).

Set `motion: false` in [config.js](./config.js) to disable the motion system. The site also respects `prefers-reduced-motion`; essential content is always present. Scroll animation runs on requestAnimationFrame only when scroll/resize events occur, pauses while the page is hidden, and does not hijack scrolling.

## Verification and credits

See [validation results](./docs/validation.md) for the tested interactions, measured performance, limitations and screenshots. See [asset credits](./ASSET-CREDITS.md) for font licensing and design research.
