# Ante Delta v0.5 · Combined Payment Planner

This update rebuilds the Payment Planner around combined decisions rather than a single card payment.

## New behavior

- Three-position optimization control: Cash flow, Balanced, and Credit score
- Suggested payment amounts update when the optimization priority changes
- Every upcoming obligation can be edited in one plan
- Expandable quick-payment presets and consequence explanations
- Live projected checking-balance chart through rent
- Overall plan status using Ante Delta's consequence levels
- Lowest projected balance and revolving-credit impact
- Dynamic payment order that changes with the selected objective
- Responsive mobile layout and reduced-motion support

## Prototype assumptions

The projection uses fictional data and includes:

- Current Chase checking balance
- One salary deposit
- Rent, auto loan, insurance, Amex, Chase, and Spotify
- $2,840 of expected everyday spending through August 1
- $500 protected checking reserve

This is a visual and interaction prototype. It is not financial advice and does not use real account data.

## Install the patch

Replace these files in the repository:

- `app/planner/page.tsx`
- `app/globals.css`

Then run:

```bash
npm run lint
npm run build
```

Suggested commit message:

```text
Combined Payment Planner v0.5
```
