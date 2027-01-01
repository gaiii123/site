# Asset credits

- **Inter**: Rasmus Andersson and contributors, SIL Open Font License 1.1. The project-provided full variable font and its [license](./assets/Inter-OFL.txt) are retained. The Latin-only WOFF2 is distributed by [Google Fonts](https://fonts.google.com/specimen/Inter) and is self-hosted. There are no runtime Google Fonts requests.
- **Technical labels**: the visitor's system monospace font (Courier New fallback); no extra font download.
- **Zerofold brandmark, wordmark arrangement, favicon, ribbon sculpture, process line and social graphic**: original code-generated assets created for this redesign. The artwork generator is [scripts/generate-art.mjs](./scripts/generate-art.mjs); the current smooth sculpture renderer is [scripts/render-metal.mjs](./scripts/render-metal.mjs), and its browser exporter is [scripts/export-art.mjs](./scripts/export-art.mjs).
- **Product concepts**: existing project-authored order and dispatch demos, retained and restyled. Sample names and transactions are demonstrations, not client claims.
- **Existing photography and old identity files**: preserved in the source repository to avoid deleting user assets. They are not referenced by the redesign or included in its production file list.

Creative research consulted [Codrops](https://tympanus.net/codrops/) for motion-led web design and [Bruno Simon's portfolio](https://bruno-simon.com/) for interaction and rendering considerations. No source code, branding, images or compositions were copied from these references. No external AI APIs or paid assets were used.

No runtime libraries were introduced. Playwright, axe-core, Prettier and Lighthouse were used locally for validation, formatting and artwork export; they are not included in the published static files.
