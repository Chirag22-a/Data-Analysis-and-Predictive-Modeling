"use strict";
const el = id => document.getElementById(id);
const sms = el("message");
const examples = [
  ["Prize offer", "WINNER! You have been selected to receive a FREE cash prize of 1000 pounds. Call now to claim your reward!"],
  ["Meetup", "Hey, are we still meeting at the cafe at 5? I can grab a table."],
  ["Delivery", "Your delivery is scheduled for tomorrow morning. Please confirm you will be home."]
];
let classify;

function show(state, headline, icon, note, score, terms = []) {
  el("result").className = state;
  el("icon").textContent = icon;
  el("verdict").textContent = headline;
  el("number").textContent = score == null ? "—" : (score * 100).toFixed(1) + "%";
  el("fill").style.width = (score || 0) * 100 + "%";
  el("explain").hidden = !terms.length;
  el("explanation").textContent = state === "spam" ? "Terms that raised the score" : "Terms that lowered the score";
  el("terms").replaceChildren(...terms.map(f => {
    const chip = document.createElement("span");
    chip.textContent = f.term;
    return chip;
  }));
  el("note").textContent = note;
}

function check() {
  if (!classify || !sms.value.trim()) return;
  const {spam, score, features} = classify(sms.value);
  if (!features.length) {
    show("", "No match", "?", "The model did not recognize any terms. Try a longer English message.");
    return;
  }
  const terms = features.filter(f => spam ? f.effect > 0 : f.effect < 0).slice(0, 4);
  show(spam ? "spam" : "ham", spam ? "Likely spam" : "Likely not spam", spam ? "!" : "✓",
    spam ? "The score is above the 50% spam threshold. Check the sender before responding." :
    "The score is below the spam threshold. The model can miss suspicious messages.", score, terms);
}

function changed() {
  el("length").textContent = sms.value.length + " / 2000";
  el("run").disabled = !classify || !sms.value.trim();
  buttons.forEach((b,i) => b.setAttribute("aria-pressed", String(sms.value === examples[i][1])));
  if (classify) show("", "Ready to check", "…", "Enter a message and select Check message to see the result.");
}
const buttons = examples.map(([title, text]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = title;
  b.onclick = () => {sms.value = text; changed(); check();};
  el("examples").append(b);
  return b;
});
el("checker").onsubmit = event => {event.preventDefault(); check();};
el("clear").onclick = () => {sms.value = ""; changed(); sms.focus();};
sms.oninput = changed;
sms.value = examples[0][1];
changed();
fetch("model.json").then(r => {
  if (!r.ok) throw new Error("Model unavailable");
  return r.json();
}).then(data => {
  classify = makeClassifier(data);
  el("run").textContent = "Check message";
  changed();
  check();
}).catch(() => {
  el("run").textContent = "Model unavailable";
  show("", "Could not load", "!", "Reload this page to try again.");
});
