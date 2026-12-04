# Ante Delta v1.0: Model-first workspace

This release reorganizes Ante Delta around a forward financial model rather than around bank accounts.

## Core navigation

- **Home**: executive forecast, safe-to-spend, compact actions, credit position, and planned decisions.
- **Forecast**: mathematical cash workspace with scenarios, adaptive horizon, spending control, event inspection, and model decomposition.
- **Plan**: combined payment optimization across Cash Flow, Balanced, and Credit Score objectives.
- **Data**: accounts, obligations, income, planned expenses, activity, and recurring inputs.
- **More**: Action Center, forecast model, reports, notifications, settings, and security.

## Planned Expense workflow

A planned expense can be modeled before purchase with:

- amount and maximum estimate
- purchase date
- payment account or card
- flexible timing
- essential classification
- company reimbursement
- before-and-after forecast comparison
- card utilization and projected checking-payment date

The expense is stored locally in the prototype and appears in Home, Forecast, Plan, and Data. Card purchases create a utilization event on the purchase date and a cash event on the projected card-payment date.

## Model transparency

The Forecast Model page exposes:

- the daily balance equation
- future-event evidence levels
- weekday spending factors
- confidence and typical error
- prototype backtest charts

## Prototype boundary

All balances, transactions, dates, consequences, and forecasts remain fictional. Local browser storage is used only to preserve prototype assumptions and planned expenses. No bank API, authentication backend, or production database is included.
