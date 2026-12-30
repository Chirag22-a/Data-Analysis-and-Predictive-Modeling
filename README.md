# Data Analysis and Predictive Modeling

Four interactive demos built from the IncodeVision Python projects. Click a screenshot to open its live app. Each demo runs in your browser, so the messages and profiles you enter stay on your device.

## Live demos

| Project | Topic | Live demo |
| --- | --- | --- |
| [**Titanic Explorer**](task-01-data-cleaning/README.md) | Titanic data cleaning and visualization | [Explore passenger records ↗](https://titanic-explorer-sable.vercel.app/) |
| [**Golden State Homes**](task-02-house-prices/README.md) | California house price estimation | [Estimate a home value ↗](https://golden-state-homes.vercel.app/) |
| [**SpamLens**](task-03-spam-classifier/README.md) | SMS spam classification | [Check a message ↗](https://spamlens-sms.vercel.app/) |
| [**ChurnScope**](task-04-churn-prediction/README.md) | Customer churn prediction | [Compare customer profiles ↗](https://churnscope-telco.vercel.app/) |

## Screenshots

### Titanic Explorer

Compare **Original** and **Cleaned** to see how removing 107 identical rows changes the sample from 891 to 784 records. Explore survival by ticket class or download the [cleaned CSV](task-01-data-cleaning/reports/titanic_cleaned.csv). The dataset lacks passenger IDs, so identical rows may represent different people.

[![Titanic Explorer shows 784 cleaned records, survival by ticket class and a comparison of missing values.](docs/screenshots/Titanic-Explorer.jpg)](https://titanic-explorer-sable.vercel.app/)

### Golden State Homes

Choose Oakland, Fresno or San Diego, then adjust any of the eight district measurements. The linear regression model estimates a district’s median home value in **1990 dollars**. The [test report](task-02-house-prices/reports/metrics.txt) gives a mean absolute error of about $53,320.

[![Golden State Homes estimates a median home value of $284,856 for the Oakland example in 1990 dollars.](docs/screenshots/Golden-State-Homes.jpg)](https://golden-state-homes.vercel.app/)

### SpamLens

Switch between **Prize offer** and **Meetup** to see which words change the score. The classifier uses TF-IDF and Multinomial Naive Bayes. It detected [111 of 149 spam messages](task-03-spam-classifier/reports/metrics.txt) in the test set. The model was evaluated on SMS messages only.

[![SpamLens flags the prize offer as likely spam and highlights the terms that increased its score.](docs/screenshots/SpamLens.jpg)](https://spamlens-sms.vercel.app/)

### ChurnScope

Compare three sample accounts or edit the contract, tenure and monthly charges. The [model comparison](task-04-churn-prediction/reports/metrics.txt) selected logistic regression over random forest by test ROC-AUC. The score shows how the model classifies a fictional profile. It is uncalibrated and intended for exploration.

[![ChurnScope scores a new customer profile at 78.0% and shows the largest model contributions.](docs/screenshots/ChurnScope.jpg)](https://churnscope-telco.vercel.app/)

## Run a task

In PowerShell, open the project folder and run the following commands.

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe main.py
```

The housing script downloads the California Housing dataset on its first run. SpamLens and ChurnScope save their trained pipelines in their respective `reports` folders. See the [SMS command-line example](task-03-spam-classifier/README.md) and [Streamlit instructions](task-04-churn-prediction/README.md#try-a-customer-profile) for local predictions.

## Browser versions

Each project has a `web/` folder with its HTML, CSS and JavaScript. Titanic Explorer uses the original and cleaned CSVs. The other three apps load fitted model parameters from `web/model.json`.

To refresh those parameters, train the SMS and churn models first. Then run `py export_web.py` from the repository root in an environment with the dependencies for projects 2–4. The script also fits the housing model. It expects logistic regression to be the selected churn model.

To preview a demo locally, open its project folder and run `py -m http.server 8000 --bind 127.0.0.1 --directory web`. For Titanic Explorer, first copy `data/titanic.csv` and `reports/titanic_cleaned.csv` into `web/`. Open [localhost:8000](http://127.0.0.1:8000/) in a browser.
