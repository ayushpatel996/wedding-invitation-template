const details = window.weddingDetails;

for (const field of document.querySelectorAll("[data-field]")) {
  field.textContent = details[field.dataset.field];
}
document.title = `${details.partnerOne} & ${details.partnerTwo} | Wedding Invitation`;

const portrait = document.querySelector("#cover-portrait");
const coverImage = document.querySelector("#cover-image");
if (details.coverImage?.src) {
  const coverContent = document.querySelector(".cover-content");
  coverImage.alt = details.coverImage.alt ?? "";
  portrait.hidden = false;
  coverContent.classList.add("has-portrait");
  coverImage.addEventListener("error", () => {
    portrait.hidden = true;
    coverContent.classList.remove("has-portrait");
    window.ScrollTrigger?.refresh();
  }, { once: true });
  coverImage.src = details.coverImage.src;
}

const eventTemplate = document.querySelector("#event-template");
const eventList = document.querySelector("#event-list");
for (const event of details.events) {
  const row = eventTemplate.content.cloneNode(true);
  row.querySelector("h3").textContent = event.name;
  row.querySelector(".event-time").textContent = [event.date, event.time].filter(Boolean).join(" · ");
  row.querySelector(".event-venue").textContent = event.venue;
  row.querySelector(".event-description").textContent = event.description;
  eventList.append(row);
}
document.querySelector("#celebrations").hidden = details.events.length === 0;

function configureLink(id, url) {
  if (!/^https?:\/\//i.test(url ?? "")) return;
  const link = document.querySelector(`#${id}-link`);
  link.href = url;
  link.removeAttribute("aria-disabled");
  link.removeAttribute("aria-describedby");
  document.querySelector(`#${id}-status`).hidden = true;
}
configureLink("map", details.mapUrl);
configureLink("rsvp", details.rsvpUrl);

function setupMotion() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const coverTransition = gsap.timeline({
      scrollTrigger: { trigger: ".cover", start: "top top", end: "bottom 35%", scrub: 0.65 },
    });
    coverTransition.to(".portrait-image img", { yPercent: 8, scale: 1.16, ease: "none" }, 0);
    coverTransition.to(".cover-copy", { y: -24, opacity: 0.48, ease: "none" }, 0);

    gsap.from(".invitation-content > *", {
      y: 20, opacity: 0.3, stagger: 0.12, ease: "none",
      scrollTrigger: { trigger: ".invitation-content", start: "top 96%", end: "center 64%", scrub: 0.5 },
    });

    if (details.events.length) {
      const markers = Array.from(document.querySelectorAll(".event-marker"));
      if (markers.length > 1) {
        gsap.to(eventList, {
          "--line-progress": 1, ease: "none",
          scrollTrigger: { trigger: markers[0], endTrigger: markers.at(-1), start: "center 78%", end: "center 67%", scrub: 0.5 },
        });
      }
      for (const card of document.querySelectorAll(".event-card")) {
        gsap.from(card, {
          y: 22, opacity: 0.35, ease: "none",
          scrollTrigger: { trigger: card, start: "top 98%", end: "top 67%", scrub: 0.5 },
        });
      }
    }
    gsap.from(".closing-content > :is(h2, .closing-copy)", {
      y: 22, opacity: 0.45, stagger: 0.15, ease: "none",
      scrollTrigger: { trigger: ".closing-content", start: "top 97%", end: "top 54%", scrub: 0.5 },
    });
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const gsapBase = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
  Promise.all([loadScript(gsapBase + "gsap.min.js"), loadScript(gsapBase + "ScrollTrigger.min.js")])
    .then(setupMotion)
    .catch(() => { /* All content and links render independently of animation. */ });
}
