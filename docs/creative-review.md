# Zerofold — creative direction review

Reviewed the rendered desktop, tablet and mobile website against the supplied Option E image and original brief. Refined on 1 January 2027.

## Findings and changes

| Area | Critical finding | Implemented correction |
| --- | --- | --- |
| Hero | The huge left-aligned headline competed with the diagonal sculpture. It departed from the reference's quiet, centered hierarchy. | Centered the headline, shortened the supporting sentence and kept the primary action immediately underneath. |
| Material and lighting | Visible polygon bands, a uniform grey surface and a floating shadow made the first sculpture look unfinished. | Replaced it with a smooth, rounded 3D ribbon, reflected softboxes, orange strip lights and a subdued floor reflection. Rendered offline to responsive WebP. |
| Typography | Excessive negative tracking crowded the large headings. Tiny all-caps slogans added noise. | Relaxed heading tracking, balanced mobile line breaks and enlarged service descriptors into readable sentence case. |
| Mobile | The sculpture separated the explanation from the action; oversized spacing weakened the hierarchy. | Grouped message and CTA above the complete sculpture, shortened the hero and checked 320–430px layouts. |
| Section rhythm | Repeated secondary slogans and generic service diagrams made otherwise restrained sections feel templated. | Removed those decorations. Kept the editorial service rows and the process transformation as the principal supporting visual. |
| Brandmark | The folded Z reads cleanly at small sizes but is a familiar geometric category. | Preserved the established mark and adjusted header wordmark spacing/scale. This review does not claim trademark uniqueness. |
| Copy | Repeated abstract promises weakened the practical service explanations. | Removed redundant slogans and made the studio introduction more concrete. Preserved Sri Lanka, the actual service scope and explicitly labelled sample demos. |
| Motion | Hero rotation and a wireframe reveal distracted from the grounded material treatment. | Replaced these with restrained vertical parallax. Batched geometry reads before animation writes; retained native scrolling, reduced motion and the process sequence. |

## Assessment after refinement

The page is closer to Option E in hierarchy, restraint and sculptural emphasis. The sculpture remains a stylized studio render: it does not reproduce the reference's photographic surface irregularities, atmospheric haze or detailed floor reflections. Those are the remaining material-realism differences; adding UI decoration would not solve them.

The two warm ivory sections provide deliberate contrast within the predominantly dark site. Services, process and contact retain different purposes and densities. The concept demonstrations remain accessible and are not presented as client work. The contact form still prepares a local brief; it does not pretend to deliver a message.

## Verification and previews

Nine viewport widths passed overflow checks. Form, demo, dialog, keyboard and reduced-motion checks passed, with no browser errors or failed requests. The settled page and three dialogs reported zero axe violations. Local Lighthouse: performance 98; accessibility, best practices and SEO 100; LCP 1.6s; CLS 0. These are lab results, not real-device or field guarantees.

- [Desktop hero](./previews/hero.png) · [Full desktop](./previews/desktop.png)
- [Mobile hero](./previews/mobile.png) · [Full mobile](./previews/mobile-full.png)
- [Tablet](./previews/tablet.png) · [Services](./previews/services.png)
- [Process](./previews/process-middle.png) · [Contact](./previews/contact.png)

See [validation](./validation.md) for raw results, reproduction steps and limitations. No runtime libraries or external services were added.
