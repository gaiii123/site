# Redesign validation

Refinement validated on 1 January 2027 using locally installed Google Chrome on Windows, Node.js 22.13.1, Playwright, axe-core and Lighthouse 12.8.2. Browser checks and Lighthouse ran against the local static server; the production copy build also passed.

## Results

| Check                                          | Result                                                                                    |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| JavaScript syntax checks                       | Passed                                                                                    |
| Static production build                        | Passed                                                                                    |
| Editor diagnostics                             | No errors in edited application files                                                     |
| Page JavaScript errors                         | None during browser flows                                                                 |
| Failed resource requests                       | None during browser flows                                                                 |
| Horizontal overflow                            | None at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px                              |
| axe-core WCAG 2 A/AA, 2.1 AA and 2.2 AA checks | Zero reported violations in the settled page, mobile menu, product lab and privacy dialog |

The interaction suite verified service accordion exclusivity and project-type selection; required fields, whitespace and email validation; brief generation, download, clipboard, editing and clearing; order sample selection, quantity adjustment, approval and reset; route selection, dispatch and reset; mobile-menu Tab containment, Escape, focus restoration, background scroll locking and anchor navigation; process animation; reduced motion; and the privacy dialog.

Additional checks verified the configured-mailbox branch using an intercepted test configuration. It creates a `mailto:` draft without sending a message. Denied clipboard access falls back to selecting the brief for manual copying. `motion: false` disables animation. With JavaScript disabled, the primary content and artwork remain visible, and form submission is disabled with an explanation.

## Recorded performance

Lighthouse mobile audit of the local production build, using its default simulated mobile throttling:

| Category       | Score |
| -------------- | ----: |
| Performance    |    98 |
| Accessibility  |   100 |
| Best practices |   100 |
| SEO            |   100 |

| Metric                   | Recorded result |
| ------------------------ | --------------: |
| First Contentful Paint   |           1.0 s |
| Largest Contentful Paint |           1.6 s |
| Total Blocking Time      |           150 ms |
| Cumulative Layout Shift  |               0 |
| Speed Index              |           1.0 s |

The original detailed vector render scored 71 for mobile performance. Responsive WebP exports, a 48 KB self-hosted Latin font and gzip text compression removed the principal bottlenecks. Earlier vector studies remain in the repository; the current smooth material renderer is an offline development tool. The final browser-flow run recorded approximately 130 KB of encoded resource bodies for its initial page load; this excludes HTTP overhead and is not a field traffic measurement.

These are local lab results, not a guarantee for a hosting platform, device or network. Real-user INP was not measured; Total Blocking Time is reported separately and is not an INP measurement. Automated accessibility checks are not a full WCAG conformance certification. Safari, Firefox, physical mobile devices and screen-reader sessions were not tested.

Raw results: [Lighthouse](./validation/lighthouse-mobile.json), [browser checks](./validation/browser-results.json), [dialog accessibility](./validation/dialog-audits.json).

## Visual review

See [the creative direction review](./creative-review.md) for the Option E comparison and current refinements. Reviewed desktop, tablet and mobile layouts, intermediate animation states, dialogs, services, contact and footer. Refinements included mobile headline sizing, tablet artwork composition, process-copy contrast, dialog hover contrast, keyboard focus containment, quieter validation behavior and faster hero rendering.

- [Desktop, full page](./previews/desktop.png)
- [Hero](./previews/hero.png)
- [Mobile](./previews/mobile.png) · [Mobile, full page](./previews/mobile-full.png)
- [Tablet](./previews/tablet.png) · [Mobile navigation](./previews/mobile-menu.png)
- [Services](./previews/services.png) · [Product concepts](./previews/concepts.png)
- [Process, intermediate state](./previews/process-middle.png) · [Process, final state](./previews/process-end.png)
- [Contact](./previews/contact.png) · [Footer](./previews/footer.png)

## Reproduce the browser checks

Start the local server as described in the [README](../README.md). For the optional browser checks, install testing packages locally:

```sh
npm install --no-save --package-lock=false playwright axe-core
npm run test:browser
```

The script uses an installed Google Chrome. It writes temporary screenshots and results to the ignored `.qa` directory. It defaults to `http://localhost:8080`; set `TEST_URL` to test another local preview. The tested behavior is implemented in [scripts/test-browser.mjs](../scripts/test-browser.mjs).

## Remaining configuration

- Supply a verified public mailbox in [config.js](../config.js) to enable email drafts. There is currently no submission backend; copy/download works without one.
- Set verified production URLs for canonical and social metadata when deploying.
- Enable host compression and HTTPS. No external deployment was performed.
