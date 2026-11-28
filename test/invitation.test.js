const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function source(file) {
  return fs.readFileSync(path.join(__dirname, "..", file), "utf8");
}

const html = source("index.html");
const copyKeys = [...html.matchAll(/data-copy="([^"]+)"/g)].map((match) => match[1]);
const fieldKeys = [...html.matchAll(/data-field="([^"]+)"/g)].map((match) => match[1]);
const app = source("app.js");
const config = source("wedding-config.js");

function element(dataset = {}) {
  const children = new Map();
  const attributes = new Map();
  const listeners = new Map();
  return {
    dataset,
    attributes,
    classList: { add() {}, remove() {} },
    hidden: false,
    textContent: "",
    setAttribute(name, value) { attributes.set(name, value); },
    removeAttribute(name) { attributes.delete(name); },
    addEventListener(name, handler) { listeners.set(name, handler); },
    click() { listeners.get("click")(); },
    querySelector(selector) {
      if (!children.has(selector)) children.set(selector, element());
      return children.get(selector);
    },
  };
}

function preview(query = "", customize = () => {}, remembered = null) {
  const page = element();
  const labels = copyKeys.map((copy) => Object.assign(element({ copy }), { textContent: copy }));
  const fields = fieldKeys.map((field) => element({ field }));
  const buttons = ["en", "hi"].map((value) => Object.assign(element(), { value }));
  const rows = [];
  page.querySelector(".language-switch").querySelectorAll = () => buttons;
  page.querySelector("#event-template").content = { firstElementChild: { cloneNode: () => element() } };
  page.querySelector("#event-list").append = (row) => rows.push(row);
  page.querySelectorAll = (selector) => selector === "[data-copy]" ? labels : fields;
  page.documentElement = { lang: "en" };
  page.dispatchEvent = () => {};
  for (const id of ["map", "rsvp"]) {
    page.querySelector("#" + id + "-link").setAttribute("aria-disabled", "true");
  }

  const location = new URL("https://example.test/invitation/" + query);
  const storage = new Map([["wedding-invitation-language", remembered]]);
  const context = vm.createContext({
    window: {},
    document: page,
    location,
    URL,
    Event,
    localStorage: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    history: { replaceState: (_state, _title, url) => { location.href = url.href; } },
  });
  vm.runInContext(config, context);
  customize(context.window.weddingDetails);
  vm.runInContext(app, context);
  return { page, labels, fields, buttons, rows, location, storage };
}

test("every template label has Hindi copy and a Hindi share link selects it", () => {
  const { page, labels, buttons } = preview("?lang=hi", undefined, "en");
  assert.equal(page.documentElement.lang, "hi");
  assert.equal(buttons[1].attributes.get("aria-pressed"), "true");
  assert.ok(labels.length > 0);
  for (const label of labels) assert.match(label.textContent, /\p{Script=Devanagari}/u);
});

test("events keep their translations when reordered and fall back field by field", () => {
  const { rows, fields } = preview("?lang=hi", (details) => {
    assert.equal(new Set(details.events.map((event) => event.id)).size, details.events.length);
    details.events.reverse();
    delete details.events[0].hi.venue;
    delete details.hindi.partnerOne;
  });
  assert.equal(rows[0].dataset.eventId, "event-3");
  assert.equal(rows[0].querySelector("h3").textContent, "[तीसरा समारोह]");
  assert.equal(rows[0].querySelector(".event-venue").textContent, "[Venue]");
  const name = fields.find((field) => field.dataset.field === "partnerOne");
  assert.equal(name.textContent, "[Partner One]");
  assert.equal(name.lang, "en");
});

test("older configurations still render Hindi event data", () => {
  const { rows } = preview("?lang=hi", (details) => {
    details.hindi.events = details.events.map((event) => event.hi);
    details.events = details.events.map((event) => event.en);
  });
  assert.equal(rows[1].querySelector("h3").textContent, "[दूसरा समारोह]");
});

test("the language switch updates preference and URL while blank links stay disabled", () => {
  const { page, buttons, location, storage } = preview("?lang=en#top", (details) => {
    details.mapUrl = "https://example.test/map";
  });
  const rsvp = page.querySelector("#rsvp-link");
  assert.equal(rsvp.attributes.get("aria-disabled"), "true");
  assert.equal(rsvp.href, undefined);
  assert.equal(page.querySelector("#map-link").href, "https://example.test/map");
  buttons[1].click();
  assert.equal(page.documentElement.lang, "hi");
  assert.equal(storage.get("wedding-invitation-language"), "hi");
  assert.equal(location.search, "?lang=hi");
  assert.equal(location.hash, "#top");
  buttons[0].click();
  assert.equal(page.documentElement.lang, "en");
});
