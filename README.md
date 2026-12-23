# shu.ha.ri architecture studio

This static site introduces Abin Thomas’s Calicut practice and explains how clients participate in a project. It uses HTML, CSS and JavaScript with no build step.

## Preview

From the repository root, run `python -m http.server 3000 --bind 127.0.0.1` and open [the homepage](http://127.0.0.1:3000/).

## Share the guide

Use the path after your website address to link directly to a topic.

| Path | Topic |
| --- | --- |
| `/#contract-journey` | Process overview |
| `/#stage-1` | Design brief |
| `/#stage-2` | Concept and massing |
| `/#stage-3` | Preliminary design and furnished floor plans |
| `/#stage-4` | 3D visualisation |
| `/#stage-5` | Working, submission and structural drawings |
| `/#stage-6` | Building services and landscape |
| `/#stage-7` | Site visits and completion |
| `/#questions` | Preparation, timing, fees, changes and site support |

## Maintain the site

- The guide text, illustrations and questions live in `index.html`. Each article supplies the label for its navigation link. Preserve the stage IDs so shared links keep working. The payment split, timeline and visit allowance are examples. Confirm them with the studio when updating the guide.
- `css/home.css` and `js/home.js` handle the gallery, guide, enlarged drawings and reduced motion. The other pages share `css/style.css`, `css/components.css`, `js/theme.js` and `js/app.js`.
- `about.html` covers the studio philosophy. `founder.html` introduces Abin. `work.html` uses the project and materials data in `js/app.js`.
- `contact.html` opens a prefilled WhatsApp draft. The visitor sends it from WhatsApp. The site has no submission database.
- WebP images live in `assets/images/`. Gallery images use a full version and a 720-pixel version with a `-720.webp` suffix. Keep the image widths in the HTML and gallery script in sync with replacements. Fonts and their licences are in `assets/fonts/`.

When editing the guide, open a stage link directly and check the navigation, illustrations and contact path at phone and desktop widths in both themes.
