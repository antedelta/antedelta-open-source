# Ante Delta v0.6: Forecasting Engine

This prototype release replaces the fixed forecast with a deterministic client-side forecasting engine.

## Included

- Smart horizon through the latest relevant rent and card due date
- 30, 60, and 90-day alternatives
- Expected, conservative, and confirmed-only scenarios
- Ordinary least-squares-style ridge regression using:
  - day of week
  - time trend
  - month-end effect
- A visible weekday spending profile
- Model fit and typical-error indicators
- Full-value expected reimbursements by default
- Manual company-expense and reimbursement pairs
- Forecast assumption toggles
- Dynamic safe-to-spend calculation until the next confirmed salary
- Interactive event dots and scenario-sensitive balances
- Dynamic homepage forecast summary

## Prototype limitations

- Historical spending observations are fictional and deterministically generated.
- Events, salary, payment dates, and company expenses are fictional.
- Browser state is not persisted after a full reset.
- The regression is intended to validate product behavior, not provide financial advice.
- In production, observations will be built from categorized posted transactions and user corrections.

## Files added or changed

- `lib/forecast.ts`
- `components/CashForecastChart.tsx`
- `app/cash-flow/page.tsx`
- `app/page.tsx`
- `app/globals.css`
