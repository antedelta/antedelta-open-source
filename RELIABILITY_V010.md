# Ante Delta v0.10 · Forecast interaction reliability

This pass deliberately adds no new product features. It hardens three existing interactions:

1. The everyday-spending range now uses an immediate draft value and a debounced committed value. The thumb moves without rebuilding the forecast on every pointer event.
2. Range limits and guardrail markers are computed from a stable baseline forecast, so the control no longer changes its own geometry while being dragged.
3. Recharts-generated focus targets are suppressed in the forecast component, with a CSS fallback to prevent browser focus contours from flashing after graph clicks.
4. Chart animation is paused while the spending range is actively manipulated.
5. The selected-scenario card now uses an explicit grid and spacing hierarchy instead of inherited generic margins.
6. Browser storage failures no longer break the forecast control.

Validation:

- `npm run lint`
- `npm run build`
