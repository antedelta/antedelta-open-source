# Ante Delta v0.3 Accounts

This update restructures the Accounts page around account types and adds working controls.

## Changes

- Groups accounts into Cash accounts, Savings, Credit and charge cards, and Loans.
- Displays every primary balance in USD.
- Preserves original EUR balances as secondary information.
- Uses a fictional fixed prototype rate of EUR 1 = USD 1.09.
- Adds working account search across institution, account name, type, and last four digits.
- Adds working All, USD, and EUR filters based on original account currency.
- Adds sorting by recommended order, largest balance, institution, and freshness.
- Replaces large account cards with compact expandable account rows.
- Adds an interactive account detail expansion with connection quality and actions.
- Adds a liquid-cash composition bar for checking versus savings.
- Adds an empty search state and mobile-specific compact layout.

## Validation

- `npm run lint` passes.
- `npm run build` passes.
- Static export includes `/accounts/`.
