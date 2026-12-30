"use strict";

const byId = id => document.getElementById(id);
const pageSize = 10;
let version = "cleaned";
let page = 0;
const datasets = {};

async function readDataset(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error("Cannot read " + file);
  // Both bundled CSV files contain simple, unquoted fields.
  const [header, ...lines] = (await response.text()).trim().split(/\r?\n/);
  const keys = header.split(",");
  if (!keys.includes("survived") || !lines.length) throw new Error("Missing passenger data");
  const rows = lines.map(line => {
    const cells = line.split(",");
    if (keys.length !== cells.length) throw new Error("Invalid passenger record");
    return Object.fromEntries(keys.map((k, i) => [k, cells[i]]));
  });
  const blanks = key => rows.filter(r => !r[key]).length;
  return {
    rows,
    duplicates: rows.length - new Set(lines).size,
    missing: keys.reduce((n, key) => n + blanks(key), 0),
    blanks
  };
}

const survived = rows => rows.reduce((sum, row) => sum + Number(row.survived), 0);
const percent = n => (n * 100).toFixed(1) + "%";

function element(tag, text, cls) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}

function makeRow(values) {
  const row = element("tr");
  for (const value of values) row.append(element("td", value === "" ? "—" : value));
  return row;
}

function renderReport() {
  const {original, cleaned} = datasets;
  const table = byId("report");
  table.replaceChildren(makeRow(["Duplicate rows", original.duplicates, cleaned.duplicates]));
  for (const [key, title] of [["age", "Missing age"], ["deck", "Missing deck"], ["embark_town", "Missing port"]]) {
    table.append(makeRow([title, original.blanks(key), cleaned.blanks(key)]));
  }
}

const groups = {
  class: {First: "First class", Second: "Second class", Third: "Third class"},
  sex: {female: "Female", male: "Male"},
  embark_town: {Cherbourg: "Cherbourg", Queenstown: "Queenstown", Southampton: "Southampton", "": "Unknown"},
  alone: {True: "Alone", False: "With family"}
};

function renderChart() {
  const {rows} = datasets[version];
  const group = byId("group").value;
  const chart = byId("chart");
  chart.replaceChildren();
  for (const [key, name] of Object.entries(groups[group])) {
    const subset = rows.filter(row => row[group] === key);
    if (subset.length === 0) continue;
    const count = survived(subset);
    const ratio = count / subset.length;
    const label = element("div", name);
    label.append(element("small", count + " of " + subset.length));
    const rail = element("div", undefined, "rail");
    const fill = element("span");
    fill.style.width = (ratio * 100) + "%";
    rail.append(fill);
    const bar = element("div", undefined, "bar");
    bar.title = name + " · " + count + " survived, " + (subset.length - count) + " did not survive";
    bar.append(label, rail, element("strong", percent(ratio)));
    chart.append(bar);
  }
  byId("chart-note").textContent = "Survivors appear in " + survived(rows) + " of " + rows.length + " " + version + " records.";
}

function renderRecords() {
  const ticket = byId("ticket").value;
  const outcome = byId("outcome").value;
  const filtered = datasets[version].rows.filter(r =>
    (!ticket || r.class === ticket) && (!outcome || r.survived === outcome)
  );
  const start = page * pageSize;
  const end = Math.min(start + pageSize, filtered.length);
  const records = filtered.slice(start, end).map(r => makeRow([
    r.class, r.sex, r.age, Number(r.fare).toFixed(2), r.embark_town, r.deck,
    r.survived === "1" ? "Yes" : "No"
  ]));
  byId("records").replaceChildren(...records);
  byId("page-info").textContent = filtered.length ? (start + 1) + "–" + end + " of " + filtered.length + " rows" : "No matching rows";
  byId("prev").disabled = page === 0;
  byId("next").disabled = end >= filtered.length;
}

function firstPage() {
  page = 0;
  renderRecords();
}

function showDataset(selected) {
  version = selected;
  const {rows, duplicates, missing} = datasets[selected];
  byId("count").textContent = rows.length;
  byId("dupes").textContent = duplicates;
  byId("missing").textContent = missing;
  byId("survival").textContent = percent(survived(rows) / rows.length);
  for (const id of Object.keys(datasets)) byId(id).setAttribute("aria-pressed", id === selected);
  renderChart();
  firstPage();
}

async function init() {
  [datasets.original, datasets.cleaned] = await Promise.all([
    readDataset("titanic.csv"), readDataset("titanic_cleaned.csv")
  ]);
  for (const id of Object.keys(datasets)) {
    byId(id).addEventListener("click", () => showDataset(id));
  }
  byId("group").addEventListener("change", renderChart);
  byId("ticket").addEventListener("change", firstPage);
  byId("outcome").addEventListener("change", firstPage);
  byId("prev").addEventListener("click", () => { page--; renderRecords(); });
  byId("next").addEventListener("click", () => { page++; renderRecords(); });
  renderReport();
  showDataset(version);
  byId("status").hidden = true;
  byId("explorer").hidden = false;
}

init().catch(() => {
  byId("status").textContent = "Couldn’t load the passenger data. Refresh the page or download the cleaned CSV above.";
});
