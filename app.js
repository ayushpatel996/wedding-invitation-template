const details = window.weddingDetails;
const hindiCopy = {
  skip: "सीधे निमंत्रण पर जाएँ",
  eyebrow: "परिवार सहित सादर आमंत्रण",
  and: "और",
  read: "निमंत्रण पढ़ें",
  invitation: "विवाह निमंत्रण",
  celebrations: "विवाह के समारोह",
  venue: "कैसे पहुँचें",
  map: "मैप में खोलें",
  mapPending: "मैप का लिंक अभी उपलब्ध नहीं है",
  rsvpHeading: "कृपया अपनी उपस्थिति की पुष्टि करें",
  replyBy: "उत्तर देने की अंतिम तिथि",
  rsvp: "उपस्थिति की पुष्टि करें",
  rsvpPending: "पुष्टि का लिंक अभी उपलब्ध नहीं है",
};

const portrait = document.querySelector("#cover-portrait");
const coverImage = document.querySelector("#cover-image");
if (details.coverImage?.src) {
  const coverContent = document.querySelector(".cover-content");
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
const eventRows = details.events.map(() => {
  const row = eventTemplate.content.firstElementChild.cloneNode(true);
  eventList.append(row);
  return row;
});
document.querySelector("#celebrations").hidden = details.events.length === 0;

const labels = Array.from(document.querySelectorAll("[data-copy]"), (element) => ({
  element,
  english: element.textContent,
}));
const fields = document.querySelectorAll("[data-field]");
const languageSwitch = document.querySelector(".language-switch");
const languageButtons = languageSwitch.querySelectorAll("button");
const languageStorageKey = "wedding-invitation-language";
const pageUrl = new URL(location.href);

function savedLanguage() {
  try {
    return localStorage.getItem(languageStorageKey);
  } catch {
    return null;
  }
}

function renderLanguage(language) {
  const isHindi = language === "hi";
  const localized = isHindi ? details.hindi ?? {} : {};
  const visibleDetails = { ...details, ...localized };
  const title = isHindi ? "विवाह निमंत्रण" : "Wedding Invitation";
  document.documentElement.lang = language;
  document.title = `${visibleDetails.partnerOne} ${isHindi ? hindiCopy.and : "&"} ${visibleDetails.partnerTwo} | ${title}`;

  for (const { element, english } of labels) {
    element.textContent = isHindi ? hindiCopy[element.dataset.copy] : english;
  }
  for (const field of fields) {
    const key = field.dataset.field;
    field.textContent = visibleDetails[key];
    field.lang = isHindi && localized[key] == null ? "en" : language;
  }
  coverImage.alt = localized.coverImageAlt ?? details.coverImage?.alt ?? "";

  for (const [index, row] of eventRows.entries()) {
    const event = { ...details.events[index], ...localized.events?.[index] };
    row.querySelector("h3").textContent = event.name;
    row.querySelector(".event-time").textContent = [event.date, event.time].filter(Boolean).join(" · ");
    row.querySelector(".event-venue").textContent = event.venue;
    row.querySelector(".event-description").textContent = event.description;
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.value === language));
  }
  window.ScrollTrigger?.refresh();
  document.fonts?.ready.then(() => window.ScrollTrigger?.refresh());
}

const requestedLanguage = pageUrl.searchParams.get("lang");
const initialLanguage = ["en", "hi"].includes(requestedLanguage) ? requestedLanguage : savedLanguage();
renderLanguage(initialLanguage === "hi" ? "hi" : "en");
languageSwitch.hidden = false;

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    if (document.documentElement.lang === button.value) return;
    renderLanguage(button.value);
    try {
      localStorage.setItem(languageStorageKey, button.value);
    } catch {
      // The switch is still usable when browser storage is blocked.
    }
    if (pageUrl.protocol !== "file:") {
      pageUrl.searchParams.set("lang", button.value);
      pageUrl.hash = location.hash;
      history.replaceState(null, "", pageUrl);
    }
  });
}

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
