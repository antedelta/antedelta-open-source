# Ante Delta v0.8

## Forecast spending control

- Everyday spending starts at the regression model's predicted daily average.
- The user can adjust the average with a range control directly above the forecast graph.
- The weekday pattern is preserved. The selected average scales the learned weekday curve rather than making every day identical.
- Three compact reference values are shown: reserve protection, break-even, and model prediction.
- The selected value is stored locally in the browser and reused by the Payment Planner.

## Simplified guardrail

The previous multi-panel guardrail was replaced with one status and one sentence:

- Reserve protected
- Stays positive but uses reserve
- Reduce spending by approximately X per day
- Payment schedule must change when fixed obligations alone create the shortfall

## Planner advice

The Planner now recommends Cash Flow, Balanced, or Credit Score based on:

- Expected lowest checking balance
- Protected reserve
- Essential obligations due
- Revolving utilization versus target
- The daily spending pace selected in the forecast

The fictional scenario currently recommends Cash Flow because the expected forecast crosses below zero.
