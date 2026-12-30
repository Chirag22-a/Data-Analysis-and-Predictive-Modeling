"use strict";

// Reproduce scikit-learn's word tokenizer, bigrams, L2-normalization and
// MultinomialNB log posterior difference without transmitting the message.
function makeClassifier(model) {
  const stop = new Set(model.stop);
  return function classify(message) {
    const words = (message.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || [])
      .filter(word => !stop.has(word));
    const counts = new Map();
    function collect(key) {
      if (Object.hasOwn(model.terms, key)) counts.set(key, 1 + (counts.get(key) || 0));
    }
    words.forEach((word, i) => {
      collect(word);
      if (i) collect(words[i-1] + " " + word);
    });
    const features = Array.from(counts, ([term, n]) => {
      const [idf, weight] = model.terms[term];
      return {term, tfidf: idf*n, weight};
    });
    const norm = Math.sqrt(features.reduce((s, x) => s + x.tfidf ** 2, 0)) || 1;
    let logOdds = model.prior;
    for (const f of features) {
      f.effect = f.tfidf / norm * f.weight;
      logOdds += f.effect;
    }
    features.sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));
    return {spam: logOdds > 0, score: 1/(1+Math.exp(-logOdds)), features};
  };
}
