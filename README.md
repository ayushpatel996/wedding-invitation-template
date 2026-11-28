# Wedding Invitation Template

A mobile-first Indian wedding invitation with English and Hindi copy, scroll-linked GSAP motion, and editable sample details.

## Live demo

[Open in English](https://ayushpatel996.github.io/wedding-invitation-template/?lang=en) · [हिन्दी में खोलें](https://ayushpatel996.github.io/wedding-invitation-template/?lang=hi)

Guests can switch languages on the cover. The invitation remembers their choice, and either link opens in the specified language.

## Preview locally

Open [`index.html`](index.html) in a browser, or run this from the project directory and open [localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000
```

The site uses plain HTML, CSS, and JavaScript with no build step. GSAP and fonts load from CDNs. The invitation remains readable if those assets are unavailable or the visitor prefers reduced motion.

## Customize

1. Edit [`wedding-config.js`](wedding-config.js) to replace the names, date, venue, and invitation copy.
2. Add, remove, or reorder whole entries in `events`. Give each event a unique `id` and keep its `en` and `hi` text together. Missing Hindi fields fall back to English.
3. Replace [`wedding-portrait.jpg`](wedding-portrait.jpg) or update the image path and alt text in the configuration. The cover uses a 4:5 crop.
4. Set `mapUrl` and `rsvpUrl` to full HTTPS links. Leave them blank to show the placeholder buttons. Both languages share these links.

Edit [`styles.css`](styles.css) for the palette and typography, [`motion.js`](motion.js) for scroll transitions, and [`app.js`](app.js) for language controls and rendering.

## Checks

Run the checks with Node.js from the project directory.

```sh
node --test
```

## Deployment

GitHub Pages publishes this project from the root of `main`. Changes to that branch deploy automatically. The site and its files are public, so only include details you want visitors to see.

When changing a local stylesheet or script, update the shared asset version in [`index.html`](index.html) so Pages loads the matching files together.
