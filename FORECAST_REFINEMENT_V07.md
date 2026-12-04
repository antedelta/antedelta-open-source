# Ante Delta v0.7

## Forecast precision and obligations refinement

This release fixes chart layout and interaction issues, improves spacing consistency, replaces the native account-sort dropdown, highlights everyday spending, and adds a complete obligations overview.

### Included

- Wider dynamic Y-axis labels with proper negative-value formatting
- Correct forecast tooltip value selection, avoiding `NaN` from the confidence-band tuple
- Everyday-spending bars and tooltip detail on the full forecast chart
- Single continuous forecast-confidence meter
- Premium custom sort menu on Accounts
- Daily spending guardrail to stay above zero and preserve the configured reserve
- Rent and parking modeled separately
- Obligations overview containing cards, loans, insurance, subscriptions, rent, and parking
- Payment Planner updated to plan rent and parking independently
- Desktop and mobile spacing refinements

### Validation

- `npm run lint` passes
- `npm run build` passes
- Static export includes `/obligations/`
