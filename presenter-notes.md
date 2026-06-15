# Presenter Notes
## Does Private AI Investment Drive Economic Growth?
MDM4U · June 6, 2026 · Mrs. Ventrella

---

### 01 · Title
- Open with the question — say it out loud, don't just show it
- "54 countries, 12 years of data"
- "I had a hypothesis — the data pushed back"

---

### 02 · Section — Introduction
*(advance, nothing to say)*

---

### 03 · Research Question & Hypothesis
- Question: does **cumulative AI investment** correlate with **average GDP growth**?
- Why it matters: if the link is real, it affects policy — funding, infrastructure, education
- Hypothesis: **positive correlation** — more AI investment → higher growth, because productivity and new industries

---

### 04 · Why It Matters
- Jobs and incomes — not abstract, real stakes
- AI is a **general-purpose technology**, like electricity or the internet — reshapes many sectors at once
- Prior work: R&D broadly tied to growth **(Griffith, 2000)** — but AI-specific effects are new and unconfirmed
- Can't judge by reading news — need data across many countries

---

### 05 · Variables & Terms
- **Independent:** cumulative private AI investment, US$ billions, from Stanford HAI
- **Dependent:** average annual GDP growth %, from World Bank
- **Third variable:** GDP per capita — possible common cause
- **r** = direction and strength of linear link, −1 to +1, near 0 = no link
- **R²** = share of variation the model explains

---

### 06 · Section — Data & Method
*(advance)*

---

### 07 · The Dataset
- **54 countries** total; **33** have AI investment data, **21 are missing it**
- Time span: **2013–2024** (12 years)
- Sources: Stanford HAI AI Index for investment; World Bank for GDP
- Secondary data — cleaned from existing databases, not collected in the field

---

### 08 · Section — One-Variable Analysis
*(advance)*

---

### 09 · Distribution: AI Investment
- **Heavy right skew** — 30 of 33 countries invested under $25B
- Mean **$22.9B** >> Median **$3.0B** — pulled far right by the USA and China
- **Three outliers** beyond 1.5×IQR: USA ($471B), China ($119B), UK
- Takeaway: investment is dominated by two countries — keep that in mind

---

### 10 · Distribution: GDP Growth
- More symmetric, centres near **2%**
- Median **2.08%**, mean **2.60%**, IQR **2.00 pp**, std dev **1.80%**
- **Two outliers:** Ukraine **−2.41%** (conflict-driven collapse) and Ireland **7.6%** (multinational accounting distortion)
- The middle 50% of countries grew between **1.46% and 3.46%** — relatively tight band

---

### 11 · Section — Two-Variable Analysis
*(advance)*

---

### 12 · Linear Regression & Outliers
- Left panel: all 33 countries — **r = 0.075**, **R² = 0.006** — barely a link
- Right panel: remove USA and China — **r flips to −0.04** — the relationship is gone
- Equation: **ŷ = 0.00165x + 2.49** — positive but nearly flat
- "The only reason there's a slope at all is two data points"

---

### 13 · Non-Linear Regression
- Tried a quadratic (parabola of best fit)
- Equation: **ŷ = −0.0000765x² + 0.0366x + 2.24**
- R² improves: **0.006 → 0.098**
- BUT: the curve bends up toward China and down toward the USA — it's fitting the outliers, not a real pattern
- More complexity, same underlying problem

---

### 14 · Outlier Sensitivity
- All 33 countries: **r = 0.075** — weak positive
- Remove USA: **r jumps to 0.325** — China alone now pulls the line
- Remove both: **r = −0.040** — link disappears, even turns faintly negative
- "One data point can flip the entire story — that's a red flag, not a finding"

---

### 15 · Interpolation & Extrapolation
- Model: **ŷ = 0.00165x + 2.49**
- **Interpolate** at $10B (within non-outlier range, upper fence = $21B): **0.00165(10) + 2.49 = 2.51%**
- **Extrapolate** at $1000B (beyond the data): **0.00165(1000) + 2.49 = 4.14%**
- Problem: **R² = 0.006** — the line barely beats guessing the mean (2.52%)
- Technically calculable, practically meaningless — both predictions are unreliable

---

### 16 · Third Variable: GDP per Capita
- GDP per capita vs. GDP growth: **r = −0.119** — wealthier countries grew slightly slower
- That's the convergence effect — emerging economies can grow faster from a lower base
- But: richer countries also invest more in AI (**r = 0.20**)
- "Wealth could be driving both AI investment and growth at the same time — a classic confounder"

---

### 17 · Causation
Three possible stories for the same data:
1. **AI → growth** — plausible in theory, but effects take years and can't be isolated
2. **Wealth → both** — rich economies can afford AI and already have growth infrastructure
3. **Growth → AI** — fast-growing large economies attract more AI capital (arrow reversed)

Hidden variables: **education, existing R&D base, political stability, market size, currency effects**

"Correlation is not causation — the data alone can't tell us which story is right"

---

### 18 · Section — Conclusions
*(advance)*

---

### 19 · What the Data Shows
1. **Hypothesis not supported** — r = 0.075, investment explains under 1% of growth variation
2. **Outlier-driven result** — remove USA and China, r = −0.04, link vanishes
3. **Curved model barely helps** — R² = 0.098 but only by bending toward the outliers
4. **Correlation ≠ causation** — national wealth is a plausible common cause

---

### 20 · Limitations
- **Private investment only** — excludes government AI budgets → total spend understated
- **Absolute dollars, not normalized** — raw $B favours large economies
- **21 of 54 countries missing** AI data — sample may skew toward wealthier nations
- **R&D years vary** — each country uses its latest available year, not one fixed year
- **Currency effects** — GDP in USD shifts with exchange rates, not just real income
- **Short window** — 12 years, one technology; can't isolate AI from the rest of the economy

---

### 21 · Extension Questions
- **Normalize:** AI investment as % of GDP instead of raw dollars — levels the playing field
- **Time lag:** does today's investment predict growth **3–5 years later**?
- **Control for R&D:** holding total R&D constant, does AI add anything beyond general research?
- **Broader metrics:** productivity or employment might capture AI's impact better than GDP alone

---

### 22 · Bibliography
*(display and hold — no notes needed)*
