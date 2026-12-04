# Ante Delta v0.2 Visual Polish

This update applies the first feedback pass to the prototype.

## Homepage changes

- Forecast is now the visual center of the dashboard.
- Safe to Spend is the primary financial metric.
- Available Cash remains visible beside it.
- Lowest Projected Balance is highlighted without dominating the page.
- Net worth is reduced to a compact header summary.
- Monthly Performance and the separate obligations table were removed from Home.
- Upcoming obligations are represented as interactive dots on the forecast.
- Selecting a dot shows the amount, category, projected balance, and consequence status.
- Credit utilization is integrated into the forecast context.
- The Action Center is smaller and links to the full Action Center page.
- A forecast-confidence panel explains how reliable the current view is.

## Visual changes

- Warmer off-white canvas and surfaces.
- Softer warm-gray borders and shadows.
- Refined cobalt accent while preserving the existing blue identity.
- Restrained entrance and chart animation.
- More compact executive layout on desktop.
- Reduced scrolling and information density on mobile.
- More recognizable institution marks for the prototype.

## Not included in this pass

- Account search, sorting, and grouping behavior.
- Payment optimization slider and combined payment planning.
- Daily-spending prediction engine.
- Quiet-hours removal and notification redesign.
- Final provider-supplied institution logos.

Those belong to the next interaction and product-logic passes.

## Files changed

- `app/page.tsx`
- `app/globals.css`
- `components/CashForecastChart.tsx`
- `components/ui.tsx`
- `data/mock.ts`

## Validation

- TypeScript check passes.
- Production static export builds successfully.
- The npm lock file uses the public npm registry for Vercel compatibility.
