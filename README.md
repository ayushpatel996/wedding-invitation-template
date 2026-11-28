# Wedding Invitation Template

A mobile-first, single-page invitation with scroll-linked GSAP motion and placeholder copy.

## Preview

Open `index.html` in a browser, or serve this directory with `python -m http.server 8000` and open http://localhost:8000. No build step is required. GSAP and the fonts load from their respective CDNs. The invitation remains readable if they are unavailable or the visitor prefers reduced motion.

## Customize

- Edit `wedding-config.js` for names, date, location, copy, portrait, event cards, map link, and RSVP link.
- Replace the sample photo and update its path and alt text in the same configuration file. The portrait uses a 4:5 crop.
- Add or remove events in the `events` array. Leave `mapUrl` and `rsvpUrl` blank for placeholders, or supply full HTTPS links to enable the buttons.
- The type and palette are declared at the top of `styles.css`. The scroll sequences are in `app.js`.
