<img src="docs/data-projects.svg" alt="Data Analysis &amp; Predictive Modeling by Chirag Aggarwal. In the cleaned Titanic sample, survival was 63.1% in first class, 50.9% in second and 25.7% in third." width="100%">

Compare raw and cleaned data, then explore three predictive models. Click a project name or screenshot to open the demo. All four apps run in your browser, so messages and customer profiles stay on your device.

[Live demos](#live-demos) &nbsp;·&nbsp; [Results](#results) &nbsp;·&nbsp; [Run locally](#run-locally) &nbsp;·&nbsp; [Chirag’s GitHub profile](https://github.com/Chirag22-a)

<a id="screenshots"></a>

## Live demos

<table>
  <tr>
    <td width="50%" valign="top">
      <p><strong><a href="https://titanic-explorer-sable.vercel.app/">Titanic Explorer ↗</a></strong></p>
      <a href="https://titanic-explorer-sable.vercel.app/"><img src="docs/screenshots/Titanic-Explorer.jpg" alt="Titanic Explorer shows 784 cleaned records, survival by ticket class and a comparison of missing values." width="100%"></a>
      <p><code>Data cleaning with pandas</code></p>
      <p>Compare missing values in the <strong>Original</strong> and <strong>Cleaned</strong> data, then explore survival rates by ticket class.</p>
      <p><a href="task-01-data-cleaning/main.py">Source code</a> &nbsp;·&nbsp; <a href="task-01-data-cleaning/README.md">Project guide</a></p>
    </td>
    <td width="50%" valign="top">
      <p><strong><a href="https://golden-state-homes.vercel.app/">Golden State Homes ↗</a></strong></p>
      <a href="https://golden-state-homes.vercel.app/"><img src="docs/screenshots/Golden-State-Homes.jpg" alt="Golden State Homes estimates a median home value of $284,856 for the Oakland example in 1990 dollars." width="100%"></a>
      <p><code>Linear regression</code></p>
      <p>Choose Oakland, Fresno or San Diego. Adjust eight census measurements to estimate a district’s median home value in <strong>1990 dollars</strong>.</p>
      <p><a href="task-02-house-prices/main.py">Source code</a> &nbsp;·&nbsp; <a href="task-02-house-prices/README.md">Project guide</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <p><strong><a href="https://spamlens-sms.vercel.app/">SpamLens ↗</a></strong></p>
      <a href="https://spamlens-sms.vercel.app/"><img src="docs/screenshots/SpamLens.jpg" alt="SpamLens flags the prize offer as likely spam and highlights the terms that increased its score." width="100%"></a>
      <p><code>TF-IDF + Naive Bayes</code></p>
      <p>Compare <strong>Prize offer</strong> and <strong>Meetup</strong> to see which words raise or lower the spam score for each SMS.</p>
      <p><a href="task-03-spam-classifier/main.py">Source code</a> &nbsp;·&nbsp; <a href="task-03-spam-classifier/README.md">Project guide</a></p>
    </td>
    <td width="50%" valign="top">
      <p><strong><a href="https://churnscope-telco.vercel.app/">ChurnScope ↗</a></strong></p>
      <a href="https://churnscope-telco.vercel.app/"><img src="docs/screenshots/ChurnScope.jpg" alt="ChurnScope scores a new customer profile at 78.0% and shows the largest model contributions." width="100%"></a>
      <p><code>Logistic regression</code></p>
      <p>Choose one of three customer profiles. Change the contract, tenure or monthly charges and see which factors move the churn score.</p>
      <p><a href="task-04-churn-prediction/main.py">Source code</a> &nbsp;·&nbsp; <a href="task-04-churn-prediction/README.md">Project guide</a></p>
    </td>
  </tr>
</table>

## Results

| Project | What the data shows |
| --- | --- |
| [**Titanic Explorer**](task-01-data-cleaning/reports/summary.txt) | Removing 107 identical rows left [784 records](task-01-data-cleaning/reports/titanic_cleaned.csv). The chart above uses this cleaned sample. Without passenger IDs, identical rows could belong to different people. |
| [**Golden State Homes**](task-02-house-prices/reports/metrics.txt) | On 4,128 test districts, the mean absolute error was about **$53,320**. The target is a district median from the 1990 census. |
| [**SpamLens**](task-03-spam-classifier/reports/metrics.txt) | Multinomial Naive Bayes caught **111 of 149** spam messages and missed 38. It flagged none of the 966 legitimate messages in this SMS test set. |
| [**ChurnScope**](task-04-churn-prediction/reports/metrics.txt) | Logistic regression scored **0.8413 ROC-AUC** versus **0.8364** for random forest on the same 1,409 test records. The demo uses fictional customers and uncalibrated scores. |

## Run locally

<a id="browser-versions"></a>

### Preview a demo

Each project includes a `web/` folder. The housing, SMS and churn demos load saved model parameters from `web/model.json`, so you can try them without training a model.

From the repository root, run these PowerShell commands to preview SpamLens.

```powershell
Set-Location task-03-spam-classifier
py -m http.server 8000 --bind 127.0.0.1 --directory web
```

Open [localhost on port 8000](http://127.0.0.1:8000/). Press **Ctrl+C** to stop the server. For another demo, start in that project’s folder and run the same server command.

<details>
<summary>Titanic Explorer needs two CSV files</summary>

From the repository root, copy the [original](task-01-data-cleaning/data/titanic.csv) and [cleaned](task-01-data-cleaning/reports/titanic_cleaned.csv) files into the web folder before starting the server.

```powershell
Set-Location task-01-data-cleaning
Copy-Item -Path data/titanic.csv, reports/titanic_cleaned.csv -Destination web/
py -m http.server 8000 --bind 127.0.0.1 --directory web
```

</details>

<a id="run-a-task"></a>

### Reproduce a report

Open PowerShell in the project folder you want to run. Each task has its own `requirements.txt` and writes results to `reports/`.

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe main.py
```

The housing script downloads the California Housing dataset on its first run. After training, try the [SMS command line](task-03-spam-classifier/README.md#run-on-windows) or the [Streamlit customer form](task-04-churn-prediction/README.md#try-a-customer-profile).

<details>
<summary>Refresh the three browser models</summary>

Run these commands from the repository root in one shared environment. The [export script](export_web.py) fits the housing model, loads the two saved pipelines and rewrites each app’s `web/model.json`. It expects the churn comparison to select logistic regression.

```powershell
py -m venv .venv
$python = ".\.venv\Scripts\python.exe"
& $python -m pip install -r task-02-house-prices/requirements.txt -r task-03-spam-classifier/requirements.txt -r task-04-churn-prediction/requirements.txt
& $python task-03-spam-classifier/main.py
& $python task-04-churn-prediction/main.py
& $python export_web.py
```

</details>

---

[Explore the AI and machine learning projects →](https://github.com/Chirag22-a/AI-ML-Projects)
