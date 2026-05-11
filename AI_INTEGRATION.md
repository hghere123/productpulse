# AI Integration

## Nutrition Pipeline Design

Society HomeChef uses a rules-based nutrition estimation engine instead of a paid AI API. The goal is explainability, deterministic behavior, and zero external dependency for the MVP.

The pipeline lives in:

- `server/src/services/nutritionService.js`

It runs every time a chef publishes a dish.

## Inputs

The heuristic reads:

- dish name
- explicit veg/non-veg input
- optional hint tags entered by the chef

These are merged into one normalized text string and evaluated against keyword rules.

## Outputs

The service generates:

- `estimatedCalories`
- `healthScore` out of 10
- `tags`

These fields are persisted on the `Dish` record so the resident feed can display them directly without recomputation.

## Heuristic Rules

Sample rule ideas implemented in code:

- `salad` lowers calories and increases health score
- `grilled` slightly lowers calories and improves score
- `fried`, `pakora`, `crispy` increase calories and reduce score
- `butter`, `makhani`, `cream`, `cheese` add calories and reduce score
- `paneer`, `chicken`, `egg`, `dal`, `sprouts`, `tofu` push the `high-protein` tag
- `paratha` increases calories and reduces health score
- `soup` lowers calories and improves score
- inferred vegetarian dishes get the `veg` tag

## Calorie Estimation Logic

The current logic:

1. Starts from a base calorie estimate of `320`
2. Adds or subtracts calorie deltas based on matched keywords
3. Clamps the result between `140` and `980`
4. Rounds to the nearest 10 calories

This is intentionally simple and visible, not nutritionally exact.

## Health Score Logic

The health score:

1. Starts from a base score of `6`
2. Applies positive or negative rule adjustments
3. Adds small bonuses for `low-calorie` and `high-protein`
4. Applies a penalty when `fried` signals are present
5. Clamps the final score between `1` and `10`

This makes the score easy to explain during demos:

- healthier cooking methods trend upward
- richer and fried dishes trend downward
- protein and lighter dishes get credit

## Why Heuristic AI Was Chosen

For the MVP, heuristics beat a black-box model because they are:

- free
- deterministic
- debuggable
- easy to document
- easy to adjust during product learning

The user requirement prioritized explainability over accuracy, and this approach matches that well.

## Future Improvements

Potential next steps:

- ingredient extraction from a richer chef form
- portion-size-aware calorie ranges
- confidence scores and reason traces per dish
- society-specific dietary tags
- optional LLM-based dish parsing with manual fallback
- image-assisted validation of dish type and portion category
