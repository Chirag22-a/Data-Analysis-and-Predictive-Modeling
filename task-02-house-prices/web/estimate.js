"use strict";

// The exported coefficients already include the training pipeline's scaling.
const fields = [
  ["MedInc", "Median income", 0, 150001, "$", "", 10000],
  ["HouseAge", "Median house age", 1, 52, "", "yrs"],
  ["AveRooms", "Rooms per household", 0.1, 142],
  ["AveBedrms", "Bedrooms per household", 0.1, 35],
  ["Population", "Population", 1, 35682],
  ["AveOccup", "People per household", 0.1, 1244],
  ["Latitude", "Latitude", 32.54, 41.95, "", "°"],
  ["Longitude", "Longitude", -124.35, -114.31, "", "°"]
];
const byId = id => document.getElementById(id);
const currency = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0
});
const result = byId("estimate");
const statusLine = byId("status");
const form = byId("housing");
let model;
let selected = 0;
const inputs = [];
const presets = [];

function predict(values) {
  return 100000 * values.reduce((y, x, i) => y + x * model.coef[i], model.intercept);
}

function render() {
  const values = inputs.map((input, i) => {
    // Preserve the original ratio for an untouched district measurement.
    if (input.value === input.defaultValue) return model.samples[selected].values[i];
    return input.valueAsNumber / (fields[i][6] || 1);
  });
  const custom = inputs.some(input => input.value !== input.defaultValue);
  presets.forEach((button, i) => button.setAttribute("aria-pressed", !custom && i === selected));
  const errors = inputs.map((input, i) => {
    const [, label, min, max] = fields[i];
    let message = "";
    if (input.validity.stepMismatch) message = label + " must be a whole number.";
    else if (!input.validity.valid) message = label + " must be between " + min + " and " + max + ".";
    else if (i === 3 && values[3] > values[2]) message = "Bedrooms cannot exceed the total number of rooms.";
    input.setAttribute("aria-invalid", Boolean(message));
    input.title = message;
    return message;
  });
  const error = errors.find(Boolean);
  const estimate = predict(values);
  const warning = error || (estimate <= 0 ? "This combination produced an implausible estimate." :
    estimate > 500001 ? "Above the dataset’s upper limit of $500,001." : "");
  result.value = error || estimate <= 0 ? "—" : currency.format(estimate);
  statusLine.textContent = warning || "Historical estimate in 1990 dollars";
  statusLine.parentElement.classList.toggle("warn", Boolean(warning));
  byId("updated").textContent = error || (custom ? "Custom district · Updated" : "Estimates update as you type");
}

function selectSample(index) {
  selected = index;
  inputs.forEach((input, i) => {
    const raw = model.samples[index].values[i] * (fields[i][6] || 1);
    const value = Number(raw.toFixed(i === 0 ? 0 : 3));
    input.value = input.defaultValue = String(value);
  });
  render();
}

function mount() {
  fields.forEach(([name, title, min, max, before, after], i) => {
    if (model.features[i] !== name) throw new Error("Unexpected input order");
    const label = document.createElement("label");
    label.textContent = title;
    const box = document.createElement("span");
    box.className = "box";
    const input = document.createElement("input");
    const integer = i === 1 || i === 4;
    Object.assign(input, {name, type: "number", min, max, required: true, step: integer ? "1" : "any",
      inputMode: integer ? "numeric" : name === "Longitude" ? "text" : "decimal"});
    input.setAttribute("aria-describedby", "updated");
    inputs.push(input);
    box.append(before || "", input, after || "");
    label.append(box);
    byId("fields").append(label);
  });
  model.samples.forEach((sample, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = sample.name;
    button.addEventListener("click", () => selectSample(i));
    byId("samples").append(button);
    presets.push(button);
  });
  form.addEventListener("input", render);
  form.addEventListener("submit", event => event.preventDefault());
  byId("revert").addEventListener("click", () => selectSample(selected));
  selectSample(0);
  byId("controls").disabled = false;
}

byId("learn").addEventListener("click", () => byId("notes").showModal());
fetch("model.json").then(response => {
  if (!response.ok) throw new Error("Model unavailable");
  return response.json();
}).then(data => {
  model = data;
  mount();
}).catch(() => {
  statusLine.textContent = "Could not load the model. Refresh this page to retry.";
});
