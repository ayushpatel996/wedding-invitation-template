# Wedding Invitation Template

A mobile-first, single-page invitation with scroll-linked GSAP motion and placeholder copy.

## Preview

Open `index.html` in a browser, or serve this directory with `python -m http.server 8000` and open http://localhost:8000. No build step is required. GSAP and the fonts load from their respective CDNs. The invitation remains readable if they are unavailable or the visitor prefers reduced motion.

## Customize

- Edit `wedding-config.js` for names, date, location, copy, portrait, event cards, map link, and RSVP link.
- Update the `hindi` block with the same details in Hindi. Keep its events in the same order as the English events. Missing Hindi fields use the English text. Both languages share the photo, map link, and RSVP link.
- Guests can switch languages on the cover. The choice is saved in their browser and can also be shared using `?lang=hi` or `?lang=en`.
- Replace the sample photo and update its path and alt text in the same configuration file. The portrait uses a 4:5 crop.
- Add or remove events in the `events` array. Leave `mapUrl` and `rsvpUrl` blank for placeholders, or supply full HTTPS links to enable the buttons.
- The type and palette are declared at the top of `styles.css`. The scroll sequences are in `app.js`.
