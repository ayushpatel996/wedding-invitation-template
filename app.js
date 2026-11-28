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
    document.dispatchEvent(new Event("invitation:layout"));
  }, { once: true });
  coverImage.src = details.coverImage.src;
}

const eventTemplate = document.querySelector("#event-template");
const eventList = document.querySelector("#event-list");
const eventRows = details.events.map((event, index) => {
  const row = eventTemplate.content.firstElementChild.cloneNode(true);
  if (event.id) row.dataset.eventId = event.id;
  eventList.append(row);
  return {
    row,
    english: event.en ?? event,
    // Older templates stored Hindi events in a separate list.
    hindi: event.hi ?? (event.en ? undefined : details.hindi?.events?.[index]),
  };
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
    element.textContent = isHindi ? hindiCopy[element.dataset.copy] ?? english : english;
  }
  for (const field of fields) {
    const key = field.dataset.field;
    field.textContent = visibleDetails[key];
    field.lang = isHindi && localized[key] == null ? "en" : language;
  }
  coverImage.alt = localized.coverImageAlt ?? details.coverImage?.alt ?? "";

  for (const { row, english, hindi } of eventRows) {
    const event = isHindi ? { ...english, ...hindi } : english;
    row.querySelector("h3").textContent = event.name;
    row.querySelector(".event-time").textContent = [event.date, event.time].filter(Boolean).join(" · ");
    row.querySelector(".event-venue").textContent = event.venue;
    row.querySelector(".event-description").textContent = event.description;
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.value === language));
  }
  document.dispatchEvent(new Event("invitation:layout"));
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
