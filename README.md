# Ante Delta 1.1 Prototype

**See what follows.**

Project website: [antedelta.com](https://antedelta.com)

Ante Delta is a high-fidelity, responsive financial forecasting and decision prototype. It treats accounts, obligations, income, reimbursements, transactions, and planned expenses as inputs to a forward cash model.

The current build uses fictional data. It contains no bank connections, production authentication, payment initiation, or real notification delivery.

## Primary routes

- `/` executive forecast and action summary
- `/forecast/` interactive mathematical forecast workspace
- `/plan/` combined payment and decision optimizer
- `/data/` structured model inputs
- `/more/` model, reports, actions, settings, and tools

## Supporting routes

- `/actions/` prioritized Action Center
- `/accounts/` detailed account workspace
- `/obligations/` obligation and consequence registry
- `/activity/` transaction and activity inputs
- `/model/` formulas, assumptions, confidence, and model evidence
- `/reports/` cash buffer, utilization, and debt history
- `/settings/` financial-model and display preferences
- `/settings/notifications/` notification preferences
- `/settings/security/` security and privacy controls

Legacy routes `/cash-flow/` and `/planner/` remain compatible and render the new Forecast and Plan workspaces.

## Interactive behavior

- Responsive desktop and mobile navigation
- Balance privacy toggle
- Expected, conservative, and confirmed-only forecast scenarios
- Smart, 30-day, 60-day, and 90-day horizons
- Stable everyday-spending control
- Forecast event inspection and decomposition
- Cash Flow, Balanced, and Credit Score optimization modes
- Combined payment planning
- Planned-expense modeling before purchase
- Flexible purchase-date and reimbursement assumptions
- Before-and-after forecast comparison
- Planned-expense lifecycle management
- Account, obligation, income, activity, and recurring-data tabs
- Live ECB-reference EUR/USD conversion through the existing prototype hook
- Browser persistence for selected spending and planned decisions

## Run locally

Use a supported Node.js LTS release (Node.js 20.9 or later) and npm.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Validate and export

```bash
npm run lint
npm run build
```

The project uses Next.js static export. The generated site is written to `out/` and can be deployed to Vercel or another static host.

## Deploy through GitHub and Vercel

1. Fork or clone this repository on GitHub.
2. Import the repository into Vercel.
3. Keep the framework preset as Next.js.
4. Deploy with automatic build settings.

No environment variables are required for this fictional-data version. The optional live EUR/USD rate uses Frankfurter's public API with the ECB provider; the app falls back to a cached or mock rate when the service is unavailable.

On Windows, run `run-ante-delta.bat` from the project folder. It uses Node.js from `PATH`; set `ANTE_DELTA_NODE_DIR` to a portable Node.js folder if needed.

## Prototype security boundary

Do not enter real financial information into this build. Before real data is introduced, Ante Delta needs production authentication, encrypted database storage, separate environments, audited access policies, provider-token encryption, backups, and a reviewed financial data model.

See `MODEL_WORKSPACE_V100.md` for the release architecture and `BRAND_IDENTITY_V11.md` for the approved visual identity integration.

## Contributing

Bug reports and focused pull requests are welcome. Describe the problem, the resulting behavior, and the checks you performed. Use fictional data in examples, tests, and screenshots; do not include credentials or real financial records.

Run `npm run lint` and `npm run build` for code changes. For browser behavior changes, install Chromium with `npx playwright install chromium`, then run `npm run test:e2e`. Explain any forecasting assumptions you change and include desktop or mobile screenshots when they help review an interface change.

## License

Ante Delta's original source code is licensed under the [MIT License](LICENSE), copyright 2026 antedelta. Third-party dependencies retain their respective licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

The code license does not transfer ownership of the antedelta.com domain or imply endorsement by Ante Delta.
