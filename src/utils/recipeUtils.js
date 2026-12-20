/**
 * Editorial utility helpers for parsing, scaling, classifying,
 * and formatting live TheMealDB recipe data.
 */

export function parseIngredients(meal) {
  if (!meal) return [];
  const items = [];
  for (let i = 1; i <= 20; i += 1) {
    const rawName = (meal[`strIngredient${i}`] || '').trim();
    const rawMeasure = (meal[`strMeasure${i}`] || '').trim();
    if (!rawName) continue;
    items.push({
      id: `${meal.idMeal}-ing-${i}`,
      name: rawName,
      measure: rawMeasure,
      category: categorizeIngredient(rawName),
    });
  }
  return items;
}

const UNICODE_FRACTIONS = {
  '¼': 0.25,
  '½': 0.5,
  '¾': 0.75,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
};

function parseNumberToken(token) {
  if (!token) return null;
  let cleaned = token.trim();
  for (const [glyph, val] of Object.entries(UNICODE_FRACTIONS)) {
    if (cleaned === glyph) return val;
    if (cleaned.includes(glyph)) {
      const prefix = cleaned.replace(glyph, '').trim();
      const base = prefix ? Number.parseFloat(prefix) : 0;
      return Number.isNaN(base) ? val : base + val;
    }
  }
  // Handle mixed fraction like "1 1/2"
  const mixed = cleaned.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  }
  // Handle simple fraction like "1/2"
  const frac = cleaned.match(/^(\d+)\/(\d+)$/);
  if (frac) {
    return Number(frac[1]) / Number(frac[2]);
  }
  // Handle hyphenated mixed like "1-1/2"
  const dashMixed = cleaned.match(/^(\d+)-(\d+)\/(\d+)$/);
  if (dashMixed) {
    return Number(dashMixed[1]) + Number(dashMixed[2]) / Number(dashMixed[3]);
  }
  const num = Number.parseFloat(cleaned);
  return Number.isNaN(num) ? null : num;
}

function formatScaledNumber(value) {
  if (value <= 0) return '0';
  const whole = Math.floor(value);
  const remainder = value - whole;

  const fractionMap = [
    [0, ''],
    [0.125, '⅛'],
    [0.25, '¼'],
    [1 / 3, '⅓'],
    [0.5, '½'],
    [2 / 3, '⅔'],
    [0.75, '¾'],
    [1, ''],
  ];

  // For larger metric values (>= 10), round cleanly
  if (value >= 25) {
    return String(Math.round(value));
  }
  if (value >= 10) {
    return Number.isInteger(value) ? String(value) : String(Math.round(value * 2) / 2);
  }

  let closest = fractionMap[0];
  let minDiff = Math.abs(remainder - closest[0]);
  for (const entry of fractionMap) {
    const diff = Math.abs(remainder - entry[0]);
    if (diff < minDiff) {
      minDiff = diff;
      closest = entry;
    }
  }

  if (minDiff < 0.08) {
    const adjustedWhole = closest[0] === 1 ? whole + 1 : whole;
    if (adjustedWhole === 0 && closest[1]) return closest[1];
    if (closest[1]) return `${adjustedWhole} ${closest[1]}`;
    return String(adjustedWhole);
  }

  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/**
 * Scales a free-form TheMealDB measure string from `baseServings` to `targetServings`.
 */
export function scaleMeasure(measure, targetServings, baseServings = 4) {
  if (!measure) return '';
  const trimmed = measure.trim();
  if (!trimmed || targetServings === baseServings) return trimmed;

  const ratio = targetServings / baseServings;
  const nonScalable = /^(to taste|pinch|dash|as needed|garnish|to serve|for frying|for serving|optional|handful|sprig|a pinch|a dash|some)$/i;
  if (nonScalable.test(trimmed)) return trimmed;

  // Handle range like "2-3 tbsp" or "2 - 3"
  const rangeMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*[-–to]+\s*(\d+(?:\.\d+)?)(.*)$/i);
  if (rangeMatch && !rangeMatch[1].includes('/')) {
    const low = Number.parseFloat(rangeMatch[1]);
    const high = Number.parseFloat(rangeMatch[2]);
    if (!Number.isNaN(low) && !Number.isNaN(high) && high >= low) {
      return `${formatScaledNumber(low * ratio)}–${formatScaledNumber(high * ratio)}${rangeMatch[3]}`;
    }
  }

  // Handle leading fraction/mixed/number followed by unit (e.g. "1 1/2 cups", "200g", "½ tsp")
  const leadingMatch = trimmed.match(/^((?:\d+\s+\d+\/\d+)|(?:\d+-\d+\/\d+)|(?:\d+\/\d+)|(?:\d*[¼½¾⅓⅔⅛⅜⅝⅞])|(?:\d+(?:\.\d+)?))(.*)$/);
  if (leadingMatch) {
    const rawNum = leadingMatch[1];
    const rest = leadingMatch[2];
    const baseVal = parseNumberToken(rawNum);
    if (baseVal !== null) {
      // Avoid scaling "1st", "2nd" or odd cases
      if (/^(st|nd|rd|th)\b/i.test(rest)) return trimmed;
      return `${formatScaledNumber(baseVal * ratio)}${rest}`;
    }
  }

  return trimmed;
}

/**
 * Splits raw instructions text into clean numbered steps.
 */
export function parseInstructions(raw) {
  if (!raw) return [];
  const normalized = raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  // Split by explicit STEP labels or numbered lines or paragraphs
  let blocks = normalized
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Strip standalone "STEP 1", "Step 2:", or bare "1." header lines by merging or dropping
  const cleaned = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const line = blocks[i];
    if (/^(step\s*\d+[:.\s-]*|\d+[.)])$/i.test(line)) {
      continue;
    }
    const stripped = line
      .replace(/^step\s*\d+[:.\s-]+/i, '')
      .replace(/^\d+[.)]\s+/, '')
      .trim();
    if (stripped.length > 0) {
      cleaned.push(stripped);
    }
  }

  // If the entire text came back as 1 huge paragraph, split by sentence pairs
  if (cleaned.length <= 1 && normalized.length > 260) {
    const sentences = normalized.match(/[^.!?]+[.!?]+(?:\s|$)/g);
    if (sentences && sentences.length >= 3) {
      const grouped = [];
      for (let i = 0; i < sentences.length; i += 2) {
        grouped.push(sentences.slice(i, i + 2).join('').trim());
      }
      return grouped.filter(Boolean);
    }
  }

  return cleaned;
}

/**
 * Extracts explicit minute/hour cues from instructions or produces a grounded estimate.
 * Always includes `isEstimate` so the UI labels honestly.
 */
export function estimateCookTime(meal) {
  if (!meal || !meal.strInstructions) {
    return { prep: null, cook: null, total: null, label: null, isEstimate: true };
  }

  const text = meal.strInstructions.toLowerCase();
  const hourMatches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)/g)];
  const minMatches = [...text.matchAll(/(\d+)\s*(?:minutes?|mins?)/g)];

  let extractedMinutes = 0;
  for (const m of hourMatches) {
    const hrs = Number.parseFloat(m[1]);
    if (hrs > 0 && hrs <= 8) extractedMinutes += hrs * 60;
  }
  for (const m of minMatches) {
    const mins = Number.parseInt(m[1], 10);
    if (mins > 0 && mins <= 180) extractedMinutes += mins;
  }

  const steps = parseInstructions(meal.strInstructions).length;
  const ingredients = parseIngredients(meal).length;

  let total;
  let isEstimate = true;

  if (extractedMinutes >= 10 && extractedMinutes <= 240) {
    // Cap slightly because instructions sometimes mention resting/marinating overlaps
    total = Math.round(Math.min(extractedMinutes, 180) / 5) * 5;
  } else if (extractedMinutes > 240) {
    total = 120;
  } else {
    const base = 15 + steps * 4 + ingredients * 1.5;
    total = Math.round(Math.min(Math.max(base, 20), 95) / 5) * 5;
  }

  const prep = Math.max(10, Math.round((total * 0.3) / 5) * 5);
  const cook = Math.max(5, total - prep);

  const label =
    total >= 60
      ? total % 60 === 0
        ? `${total / 60} hr`
        : `${Math.floor(total / 60)} hr ${total % 60} min`
      : `${total} min`;

  return { prep, cook, total, label, isEstimate };
}

/**
 * Generates a concise editorial summary sentence for a meal (since TheMealDB has no description field).
 */
export function buildEditorialExcerpt(meal, maxLength = 118) {
  if (!meal) return '';
  const area = meal.strArea && meal.strArea !== 'Unknown' ? meal.strArea : '';
  const cat = meal.strCategory || '';
  const ingredients = parseIngredients(meal)
    .slice(0, 3)
    .map((i) => i.name.toLowerCase());

  if (ingredients.length >= 2) {
    const ingPhrase =
      ingredients.length === 3
        ? `${ingredients[0]}, ${ingredients[1]}, and ${ingredients[2]}`
        : `${ingredients[0]} and ${ingredients[1]}`;
    const prefix = area ? `A ${area} ` : 'A ';
    const type = cat ? cat.toLowerCase() : 'dish';
    const text = `${prefix}${type} built around ${ingPhrase}.`;
    return text.length > maxLength ? `${text.slice(0, maxLength - 1).trim()}…` : text;
  }

  if (meal.strInstructions) {
    const first = parseInstructions(meal.strInstructions)[0] || '';
    if (first.length <= maxLength) return first;
    return `${first.slice(0, maxLength - 1).trim()}…`;
  }

  return `${area || 'House'} ${cat.toLowerCase() || 'favorite'} prepared from scratch.`;
}

const MEAT_KEYWORDS = [
  'chicken', 'beef', 'pork', 'lamb', 'mutton', 'goat', 'veal', 'bacon', 'ham',
  'sausage', 'chorizo', 'prosciutto', 'salami', 'turkey', 'duck', 'goose',
  'mince', 'steak', 'brisket', 'rib', 'venison', 'lard', 'gelatin',
  'salmon', 'tuna', 'cod', 'shrimp', 'prawn', 'crab', 'lobster', 'fish',
  'anchovy', 'anchovies', 'sardine', 'mackerel', 'mussel', 'clam', 'oyster',
  'squid', 'calamari', 'octopus', 'scallop', 'haddock', 'tilapia', 'trout',
  'fish sauce', 'oyster sauce', 'worcestershire', 'chicken stock', 'beef stock',
  'chicken broth', 'beef broth', 'duck fat', 'pancetta', 'pepperoni', 'suet',
];

const DAIRY_EGG_KEYWORDS = [
  'milk', 'butter', 'cream', 'cheese', 'parmesan', 'cheddar', 'mozzarella',
  'feta', 'ricotta', 'mascarpone', 'ghee', 'yogurt', 'yoghurt', 'egg',
  'eggs', 'honey', 'sour cream', 'crème fraîche', 'creme fraiche', 'buttermilk',
  'halloumi', 'paneer', 'gouda', 'gruyere', 'brie', 'whey', 'custard', 'condensed milk',
];

export function classifyDietary(meal) {
  if (!meal) return { isVegetarian: false, isVegan: false };
  const cat = (meal.strCategory || '').toLowerCase();
  if (cat === 'vegan') return { isVegetarian: true, isVegan: true };
  if (cat === 'vegetarian') return { isVegetarian: true, isVegan: false };
  if (['beef', 'chicken', 'lamb', 'pork', 'seafood', 'goat'].includes(cat)) {
    return { isVegetarian: false, isVegan: false };
  }

  const ingredients = parseIngredients(meal).map((i) => i.name.toLowerCase());
  const hasMeat = ingredients.some((ing) =>
    MEAT_KEYWORDS.some((kw) => ing.includes(kw))
  );
  if (hasMeat) return { isVegetarian: false, isVegan: false };

  const hasDairyOrEgg = ingredients.some((ing) =>
    DAIRY_EGG_KEYWORDS.some((kw) => ing.includes(kw))
  );
  return { isVegetarian: true, isVegan: !hasDairyOrEgg };
}

export const AISLE_CATEGORIES = [
  'Produce',
  'Dairy & Eggs',
  'Meat & Seafood',
  'Pantry & Grains',
  'Spices & Herbs',
  'Oils & Condiments',
  'Bakery',
  'Other',
];

export function categorizeIngredient(name = '') {
  const n = name.toLowerCase();
  if (
    /(tomato|onion|garlic|potato|carrot|celery|pepper|chilli|chili|spinach|kale|lettuce|cucumber|courgette|zucchini|aubergine|eggplant|mushroom|lemon|lime|orange|apple|banana|berry|strawberr|blueberr|avocado|broccoli|cauliflower|cabbage|pea|bean sprout|ginger|scallion|spring onion|shallot|leek|squash|pumpkin|corn|beet|radish|asparagus|sweetcorn|mango|pineapple|grape|pear|peach|fig|fennel|artichoke|turnip|parsnip)/.test(n)
  ) {
    return 'Produce';
  }
  if (
    /(milk|cheese|butter|cream|yogurt|yoghurt|egg|parmesan|cheddar|mozzarella|feta|ricotta|paneer|ghee|mascarpone|halloumi|buttermilk|crème|sour cream)/.test(n)
  ) {
    return 'Dairy & Eggs';
  }
  if (
    /(chicken|beef|pork|lamb|salmon|tuna|shrimp|prawn|fish|cod|bacon|sausage|ham|chorizo|turkey|duck|crab|lobster|mussel|clam|squid|mince|steak|anchov|pancetta|goat|veal|prosciutto|salami|haddock|scallop)/.test(n)
  ) {
    return 'Meat & Seafood';
  }
  if (
    /(salt|peppercorn|cumin|coriander|paprika|turmeric|cinnamon|nutmeg|clove|cardamom|oregano|thyme|rosemary|basil|parsley|cilantro|mint|dill|sage|bay leaf|bay leaves|curry|garam masala|chili powder|chilli powder|cayenne|saffron|star anise|fennel seed|mustard seed|sumac|za'atar|sesame seed|spice|seasoning|herb)/.test(n)
  ) {
    return 'Spices & Herbs';
  }
  if (
    /(olive oil|oil|vinegar|soy sauce|fish sauce|oyster sauce|sesame oil|tahini|mustard|ketchup|mayonnaise|worcestershire|hot sauce|sriracha|pesto|honey|maple syrup|jam|miso|curry paste|tomato paste|tomato puree|passata|stock|broth|wine|sherry|balsamic|dressing)/.test(n)
  ) {
    return 'Oils & Condiments';
  }
  if (
    /(bread|bun|roll|baguette|tortilla|pita|pitta|naan|croissant|brioche|flatbread|bagel|ciabatta|sourdough|pastry|puff pastry|filo)/.test(n)
  ) {
    return 'Bakery';
  }
  if (
    /(flour|sugar|rice|pasta|spaghetti|penne|noodle|oat|quinoa|couscous|lentil|chickpea|bean|baking powder|baking soda|yeast|cornstarch|cornflour|cocoa|chocolate|vanilla|nut|almond|walnut|cashew|peanut|pecan|raisin|coconut milk|breadcrumbs|panko|can|tinned|chopped tomatoes|plum tomatoes|polenta|semolina)/.test(n)
  ) {
    return 'Pantry & Grains';
  }
  return 'Other';
}

export function normalizeIngredientName(name = '') {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Checks whether a recipe ingredient name matches a user-selected search ingredient.
 */
export function ingredientMatches(recipeIngName, userIngName) {
  const r = normalizeIngredientName(recipeIngName);
  const u = normalizeIngredientName(userIngName);
  if (!r || !u) return false;
  if (r === u || r.includes(u) || u.includes(r)) return true;

  // Simple singular/plural tolerance
  const stem = (s) => s.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
  const rs = stem(r);
  const us = stem(u);
  if (rs.length >= 3 && us.length >= 3 && (rs.includes(us) || us.includes(rs))) {
    return true;
  }
  return false;
}

export function formatShortArea(area) {
  if (!area || area === 'Unknown') return 'Global';
  return area;
}
