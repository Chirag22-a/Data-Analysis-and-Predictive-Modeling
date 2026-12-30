"""Regenerate browser model data from the local training pipelines."""
import json
from pathlib import Path
import runpy
from shutil import copyfile
from tempfile import TemporaryDirectory

from joblib import load
import numpy as np

ROOT = Path(__file__).resolve().parent
TITANIC, HOUSING, SMS, CHURN = sorted(ROOT.glob("task-0*"))


def save(folder, payload):
    path = folder / "web" / "model.json"
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, allow_nan=False,
                               separators=(",", ":")) + "\n", encoding="utf-8")


def housing():
    # Reuse the project's actual fitted pipeline. Keep temporary reports separate.
    with TemporaryDirectory() as tmp:
        script = Path(tmp) / "main.py"
        copyfile(HOUSING / "main.py", script)
        ns = runpy.run_path(str(script))
    model = ns["model"]
    data = ns["data"].data
    scale, linear = model.steps[-2][1], model.steps[-1][1]
    coef = linear.coef_ / scale.scale_
    intercept = float(linear.intercept_ - coef @ scale.mean_)
    np.testing.assert_allclose(data.to_numpy() @ coef + intercept, model.predict(data), atol=1e-10)
    samples = []
    for name, lat, lon, target in [("Oakland", 37.81, -122.25, 2.85),
                                   ("Fresno", 36.76, -119.79, 1.25),
                                   ("San Diego", 32.73, -117.16, 3.35)]:
        nearby = data[(abs(data.Latitude-lat) < .055) & (abs(data.Longitude-lon) < .055)]
        estimates = model.predict(nearby)
        pos = int(np.argmin(abs(estimates-target)))
        samples.append({"name": name, "values": nearby.iloc[pos].tolist()})
    save(HOUSING, dict(features=list(data.columns), coef=coef.tolist(),
                       intercept=intercept, samples=samples))


def spam(reports):
    pipeline = load(reports / "spam_pipeline.joblib")
    vectorizer, nb = pipeline["tfidf"], pipeline["classifier"]
    assert list(nb.classes_) == ["ham", "spam"]
    weights = nb.feature_log_prob_[1] - nb.feature_log_prob_[0]
    prior = float(nb.class_log_prior_[1] - nb.class_log_prior_[0])
    # The browser only needs the fitted vocabulary, IDF and log likelihood ratios.
    terms = {str(term): [round(float(idf), 10), round(float(weight), 10)]
             for term, idf, weight in zip(vectorizer.get_feature_names_out(),
                                         vectorizer.idf_, weights)}
    save(SMS, dict(prior=prior, stop=sorted(vectorizer.get_stop_words()), terms=terms))


def churn(reports):
    pipeline = load(reports / "churn_pipeline.joblib")
    prep, lr = pipeline["preprocess"], pipeline["model"]
    if not hasattr(lr, "coef_"):
        raise ValueError("This browser export requires the logistic regression model.")
    scale = prep.named_transformers_["numeric"]["scale"]
    encoder = prep.named_transformers_["categorical"]["onehot"]
    weights = iter(lr.coef_[0].tolist())
    numeric = {key: dict(mean=float(mu), scale=float(sigma), coef=next(weights))
               for key, mu, sigma in zip(prep.transformers_[0][2], scale.mean_, scale.scale_)}
    categorical = {key: {str(label): next(weights) for label in labels}
                   for key, labels in zip(prep.transformers_[1][2], encoder.categories_)}
    assert next(weights, None) is None
    records, _ = runpy.run_path(str(CHURN / "main.py"))["load_customers"]()
    records = records.dropna()
    scores = pipeline.predict_proba(records)[:, 1]
    intercept = float(lr.intercept_[0])
    logit = sum((records[key]-p["mean"])/p["scale"]*p["coef"] for key, p in numeric.items())
    logit += sum(records[key].map(w) for key, w in categorical.items()) + intercept
    np.testing.assert_allclose(1/(1+np.exp(-logit)), scores, atol=1e-10)
    samples = []
    for name, group, target in [
        ("New customer", records.tenure.between(2, 6) & (records.Contract == "Month-to-month")
         & (records.InternetService == "Fiber optic"), .78),
        ("Family plan", (records.Dependents == "Yes") & (records.Contract == "One year")
         & (records.MultipleLines == "Yes"), .37),
        ("Long-term plan", (records.tenure >= 60) & (records.Contract == "Two year"), .09)
    ]:
        pos = np.argmin(abs(scores[group]-target))
        samples.append(dict(name=name, values=records[group].iloc[pos].to_dict()))
    save(CHURN, dict(intercept=intercept, numeric=numeric, categorical=categorical, samples=samples))


if __name__ == "__main__":
    housing()
    spam(SMS / "reports")
    churn(CHURN / "reports")
