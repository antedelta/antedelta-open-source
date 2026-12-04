# Prototype review checklist

## Home dashboard

- Can the user identify the highest priority issue in under ten seconds?
- Is the safe-to-spend amount understandable?
- Does the 30-day forecast feel calm rather than alarming?
- Is the distinction between charge cards and credit cards clear?

## Payment Planner

- Is the minimum-payment recommendation understandable without sounding prescriptive?
- Are housing, auto loan, and insurance priorities visible?
- Is the tradeoff between cash preservation and future cost clear?

## Mobile

- Are the first three dashboard sections enough for a quick check?
- Are all tap targets comfortable?
- Does the bottom navigation remain understandable?
- Are values readable without horizontal scrolling?

## Consequences

- Do colors match actual severity?
- Is uncertainty clearly labeled?
- Does the timeline avoid false precision?

## Before adding real data

- Replace mock records with typed domain models.
- Add production authentication and MFA.
- Add database row-level access rules.
- Encrypt account-provider access tokens.
- Add webhook verification and audit logs.
- Add data export, provider disconnect, and deletion workflows.
