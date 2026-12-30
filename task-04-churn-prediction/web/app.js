const $ = id => document.getElementById(id)
const profile = $('profile')
const fields = profile.elements
const names = {
  tenure: 'Tenure', Contract: 'Contract', InternetService: 'Internet service',
  MonthlyCharges: 'Monthly charges', TotalCharges: 'Total charges',
  PaymentMethod: 'Payment method', PaperlessBilling: 'Paperless billing',
  PhoneService: 'Phone service', MultipleLines: 'Multiple lines',
  OnlineSecurity: 'Online security', OnlineBackup: 'Online backup',
  DeviceProtection: 'Device protection', TechSupport: 'Tech support',
  StreamingTV: 'Streaming TV', StreamingMovies: 'Streaming movies',
  Partner: 'Partner', Dependents: 'Dependents', gender: 'Gender',
  SeniorCitizen: 'Senior citizen'
}
const internetExtras = ['OnlineSecurity', 'OnlineBackup', 'DeviceProtection',
  'TechSupport', 'StreamingTV', 'StreamingMovies']
let selected = 0

// This is the fitted model's decision function. Each input contributes one
// term, either a standardized numeric feature or the active one-hot weight.
function predict(model, values) {
  const terms = []
  for (const [key, {mean, scale, coef}] of Object.entries(model.numeric)) {
    terms.push({key, value: ((values[key] - mean) / scale) * coef})
  }
  for (const [key, weights] of Object.entries(model.categorical)) {
    terms.push({key, value: weights[values[key]]})
  }
  const logit = terms.reduce((total, term) => total + term.value, model.intercept)
  if (!Number.isFinite(logit)) throw new Error('Unexpected input to model')
  terms.sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
  return {score: 1 / (1 + Math.exp(-logit)), terms}
}

function addField(key, model, panel) {
  const money = ['MonthlyCharges', 'TotalCharges'].includes(key)
  const label = document.createElement('label')
  label.textContent = names[key]
  const input = document.createElement(money ? 'input' : 'select')
  input.id = input.name = key
  input.required = true
  if (money) {
    label.className = 'money'
    Object.assign(input, {
      type: 'number', inputMode: 'decimal', min: 0, step: '0.01',
      max: key === 'MonthlyCharges' ? 500 : 100000
    })
  } else if (key === 'SeniorCitizen') {
    input.add(new Option('No', '0'))
    input.add(new Option('Yes', '1'))
  } else {
    for (const choice of Object.keys(model.categorical[key])) {
      input.add(new Option(choice.replace(' (automatic)', ' · Auto'), choice))
    }
  }
  label.append(input)
  $(panel).append(label)
}

// A missing service has its own training category, distinct from declining an add-on.
function serviceOptions(keys, active, unavailable) {
  for (const key of keys) {
    const input = fields[key]
    if (!active) {
      if (input.value !== unavailable) input.dataset.previous = input.value
      input.value = unavailable
    } else if (input.value === unavailable) {
      input.value = input.dataset.previous || 'No'
    }
    input.disabled = !active
    for (const option of input.options) option.hidden = active === (option.value === unavailable)
  }
}

function point(fraction, radius) {
  const angle = Math.PI * fraction
  return [190 - Math.cos(angle) * radius, 191 - Math.sin(angle) * radius].join(' ')
}

function prepareArtwork() {
  const path = 'M49 191 A141 141 0 0 1 331 191'
  $('arc').setAttribute('d', path)
  $('track').setAttribute('d', path)
  for (let i = 0; i <= 50; i++) {
    const tick = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    tick.setAttribute('d', 'M' + point(i / 50, 157) + ' L' + point(i / 50, i % 5 ? 161 : 167))
    tick.setAttribute('stroke', i % 5 ? '#4d6278' : '#90adc3')
    tick.setAttribute('stroke-width', '1.5')
    $('ticks').append(tick)
  }
  for (let i = 0; i < 27; i++) {
    const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    const y = i * 2.6
    curve.setAttribute('d', `M0 ${58+y*.5} C85 ${5+y*2},119 ${178-y*2},196 ${66-y*.6}
      S286 ${170-y*1.4},356 ${75+y*.5} Q397 ${17+y},440 ${60+y*.3}`)
    curve.setAttribute('stroke-opacity', '.58')
    $('lines').append(curve)
  }
}

function showTerms(terms) {
  $('bars').replaceChildren()
  for (const {key, value} of terms.slice(0, 3)) {
    const row = document.createElement('div')
    row.className = 'factor ' + (value < 0 ? 'negative' : 'positive')
    const track = document.createElement('div')
    track.className = 'bar'
    const bar = document.createElement('i')
    bar.style.width = (Math.abs(value) / (Math.abs(terms[0].value) || 1) * 50) + '%'
    track.append(bar)
    const amount = document.createElement('strong')
    amount.textContent = (value < 0 ? '−' : '+') + Math.abs(value).toFixed(2)
    row.append(names[key], track, amount)
    $('bars').append(row)
  }
}

function update(model) {
  serviceOptions(internetExtras, fields.InternetService.value !== 'No', 'No internet service')
  serviceOptions(['MultipleLines'], fields.PhoneService.value !== 'No', 'No phone service')
  const months = Number(fields.tenure.value)
  $('months').textContent = months + (months === 1 ? ' month' : ' months')
  $('tenure').style.setProperty('--pct', (months / 72 * 100) + '%')
  $('tenure').setAttribute('aria-valuetext', $('months').textContent)
  const invalid = [...fields].find(el => el.willValidate && !el.validity.valid)
  for (const key of ['arc', 'marker']) $(key).style.visibility = invalid ? 'hidden' : 'visible'
  $('status').textContent = invalid ? 'Check inputs' : 'Live estimate'
  if (invalid) {
    $('score').textContent = '—'
    $('classification').textContent = 'Check ' + names[invalid.name].toLowerCase()
    $('threshold').textContent = 'Enter $0 to $' + invalid.max + ' with up to two decimal places.'
    $('bars').replaceChildren()
    return
  }
  const values = Object.fromEntries(Object.keys(names).map(key => [key, fields[key].value]))
  const {score, terms} = predict(model, values)
  $('arc').setAttribute('stroke-dasharray', score * 100 + ' 100')
  $('marker').setAttribute('transform', 'translate(' + point(score, 141) + ')')
  const unit = document.createElement('span')
  unit.textContent = '%'
  $('score').replaceChildren((score * 100).toFixed(1), unit)
  $('classification').textContent = score >= 0.5 ? 'Higher churn risk' : 'Lower churn risk'
  $('classification').classList.toggle('high', score >= 0.5)
  $('threshold').textContent = 'Classification threshold of 50%'
  showTerms(terms)
}

function loadSample(model, index) {
  selected = index
  const sample = model.samples[index]
  for (const key of Object.keys(names)) {
    const input = fields[key]
    delete input.dataset.previous
    input.value = input.type === 'number' ? Number(sample.values[key]).toFixed(2) : sample.values[key]
  }
  Array.from($('samples').children).forEach((btn, i) => btn.setAttribute('aria-pressed', i === index))
  update(model)
}

async function start() {
  prepareArtwork()
  const response = await fetch('model.json')
  if (!response.ok) throw new Error('Model unavailable')
  const model = await response.json()
  Object.keys(names).slice(1).forEach((key, i) => addField(key, model, i < 6 ? 'basic' : 'more'))
  model.samples.forEach(({name}, i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = name
    button.addEventListener('click', () => loadSample(model, i))
    $('samples').append(button)
  })
  $('reset').addEventListener('click', () => loadSample(model, selected))
  profile.addEventListener('submit', event => event.preventDefault())
  profile.addEventListener('input', () => update(model))
  loadSample(model, 0)
  $('loading').hidden = true
  $('dashboard').hidden = false
}

start().catch(error => {
  $('loading').textContent = 'The model could not load. Refresh the page to try again.'
  console.error(error)
})
