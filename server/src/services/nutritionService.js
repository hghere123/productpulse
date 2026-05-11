const BASE_RULES = {
  calories: 320,
  healthScore: 6
};

const KEYWORD_RULES = [
  { match: ["salad"], calories: -140, health: 3, tags: ["low-calorie", "fresh"] },
  { match: ["grilled"], calories: -40, health: 2, tags: ["grilled", "high-protein"] },
  { match: ["fried", "pakora", "crispy"], calories: 160, health: -3, tags: ["fried"] },
  { match: ["butter", "makhani"], calories: 120, health: -2, tags: ["rich"] },
  { match: ["paneer"], calories: 90, health: 1, tags: ["high-protein", "vegetarian-protein"] },
  { match: ["chicken"], calories: 110, health: 1, tags: ["high-protein"] },
  { match: ["egg"], calories: 60, health: 1, tags: ["high-protein"] },
  { match: ["dal", "lentil", "rajma", "chole"], calories: 40, health: 2, tags: ["high-protein", "fiber-rich"] },
  { match: ["paratha"], calories: 180, health: -2, tags: ["carb-heavy"] },
  { match: ["rice", "biryani", "pulao"], calories: 120, health: -1, tags: ["comfort-food"] },
  { match: ["soup"], calories: -80, health: 2, tags: ["light"] },
  { match: ["millet", "quinoa", "brown rice"], calories: 20, health: 2, tags: ["whole-grain"] },
  { match: ["steamed"], calories: -60, health: 2, tags: ["steamed", "low-calorie"] },
  { match: ["cheese", "cream", "malai"], calories: 130, health: -2, tags: ["rich"] },
  { match: ["tofu", "sprouts"], calories: 10, health: 2, tags: ["high-protein", "low-calorie"] }
];

const VEG_KEYWORDS = [
  "paneer",
  "dal",
  "rajma",
  "chole",
  "salad",
  "paratha",
  "tofu",
  "sprouts",
  "vegetable",
  "veg"
];

const NON_VEG_KEYWORDS = ["chicken", "mutton", "fish", "egg", "keema"];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function normalizeTags(tags = []) {
  return tags
    .flatMap((tag) => String(tag).split(","))
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

export function estimateNutrition({ dishName, isVeg, inputTags = [] }) {
  const text = `${dishName} ${normalizeTags(inputTags).join(" ")}`.toLowerCase();
  let calories = BASE_RULES.calories;
  let healthScore = BASE_RULES.healthScore;
  const tags = new Set();

  for (const rule of KEYWORD_RULES) {
    if (rule.match.some((keyword) => text.includes(keyword))) {
      calories += rule.calories;
      healthScore += rule.health;
      rule.tags.forEach((tag) => tags.add(tag));
    }
  }

  let inferredVeg = isVeg;

  if (typeof inferredVeg !== "boolean") {
    const hasNonVeg = NON_VEG_KEYWORDS.some((keyword) => text.includes(keyword));
    const hasVeg = VEG_KEYWORDS.some((keyword) => text.includes(keyword));

    if (hasNonVeg) {
      inferredVeg = false;
    } else if (hasVeg) {
      inferredVeg = true;
    } else {
      inferredVeg = null;
    }
  }

  if (inferredVeg === true) {
    tags.add("veg");
  }

  if (calories <= 280) {
    tags.add("low-calorie");
    healthScore += 1;
  }

  if (tags.has("high-protein")) {
    healthScore += 1;
  }

  if (tags.has("fried")) {
    healthScore -= 1;
  }

  return {
    estimatedCalories: Math.round(clamp(calories, 140, 980) / 10) * 10,
    healthScore: clamp(Math.round(healthScore), 1, 10),
    tags: Array.from(tags)
  };
}
