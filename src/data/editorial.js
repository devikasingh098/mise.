/**
 * Editorial & playful curation mapping mise. concepts onto live TheMealDB queries.
 * Every recipe displayed across the platform comes straight from TheMealDB API.
 */

export const STICKER_COLORS = [
  { bg: '#F6C945', fg: '#171717' }, // butter yellow
  { bg: '#B8D9C4', fg: '#171717' }, // mint green
  { bg: '#A9A0E8', fg: '#171717' }, // lavender
  { bg: '#F04B32', fg: '#F8F5ED' }, // tomato red
  { bg: '#F8F5ED', fg: '#171717' }, // warm white
];

export const POPULAR_INGREDIENTS = [
  'Eggs',
  'Tomatoes',
  'Cheese',
  'Potatoes',
  'Onions',
  'Rice',
  'Chicken',
  'Mushrooms',
  'Spinach',
  'Bread',
];

export const HERO_FEATURE_QUERIES = [
  { query: 'Shakshuka', sticker: 'HOT & SPICY', color: '#F6C945' },
  { query: 'Pad Thai', sticker: 'WOK MAGIC', color: '#B8D9C4' },
  { query: 'Ramen', sticker: 'SLURP IT', color: '#A9A0E8' },
];

export const PLAYGROUND_QUERIES = [
  'Biryani',
  'Arrabiata',
  'Salmon',
  'Ratatouille',
  'Katsu',
  'Carbonara',
];

export const MOODS = [
  {
    id: 'quick',
    title: 'QUICK & EASY',
    note: 'Done before you get hangry',
    bg: '#F6C945',
    fg: '#171717',
    queryType: 'search',
    queries: ['Pasta', 'Fried Rice', 'Omelette', 'Tacos'],
    photoQuery: 'Arrabiata',
    maxTime: 35,
    tilt: '-1.5deg',
  },
  {
    id: 'comfort',
    title: 'COMFORT FOOD',
    note: 'Warm hugs in bowl form',
    bg: '#F04B32',
    fg: '#F8F5ED',
    queryType: 'category',
    queries: ['Pasta', 'Beef', 'Lamb'],
    photoQuery: 'Lasagne',
    tilt: '1.2deg',
  },
  {
    id: 'healthy',
    title: 'HEALTHY-ISH',
    note: 'Fresh crunch, zero guilt',
    bg: '#B8D9C4',
    fg: '#171717',
    queryType: 'category',
    queries: ['Vegetarian', 'Vegan', 'Seafood'],
    photoQuery: 'Salad',
    tilt: '-0.8deg',
  },
  {
    id: 'sweet',
    title: 'SWEET TOOTH',
    note: 'Life is short, eat the tart',
    bg: '#A9A0E8',
    fg: '#171717',
    queryType: 'category',
    queries: ['Dessert'],
    photoQuery: 'Tart',
    tilt: '1.4deg',
  },
  {
    id: 'midnight',
    title: 'MIDNIGHT CRAVINGS',
    note: 'Cheesy, saucy, unapologetic',
    bg: '#171717',
    fg: '#F8F5ED',
    queryType: 'search',
    queries: ['Noodles', 'Cheese', 'Pancakes', 'Burger'],
    photoQuery: 'Pancakes',
    tilt: '-1.1deg',
  },
  {
    id: 'weekend',
    title: 'WEEKEND FEAST',
    note: 'Slow simmers & big tables',
    bg: '#F8F5ED',
    fg: '#171717',
    queryType: 'search',
    queries: ['Biryani', 'Tagine', 'Ramen', 'Roast'],
    photoQuery: 'Tagine',
    tilt: '0.9deg',
  },
];

export const WORLD_CUISINES = [
  {
    id: 'indian',
    name: 'Indian',
    note: 'Big spice energy',
    areas: ['Indian'],
    photoQuery: 'Tandoori',
    color: '#F04B32',
    fg: '#F8F5ED',
  },
  {
    id: 'italian',
    name: 'Italian',
    note: 'Carbs & confidence',
    areas: ['Italian'],
    photoQuery: 'Carbonara',
    color: '#B8D9C4',
    fg: '#171717',
  },
  {
    id: 'mexican',
    name: 'Mexican',
    note: 'Zesty, smoky, loud',
    areas: ['Mexican'],
    photoQuery: 'Enchilada',
    color: '#F6C945',
    fg: '#171717',
  },
  {
    id: 'chinese',
    name: 'Chinese',
    note: 'Sweet, heat & wok hei',
    areas: ['Chinese'],
    photoQuery: 'Kung Pao',
    color: '#A9A0E8',
    fg: '#171717',
  },
  {
    id: 'thai',
    name: 'Thai',
    note: 'Lime, chilli & crunch',
    areas: ['Thai'],
    photoQuery: 'Pad Thai',
    color: '#B8D9C4',
    fg: '#171717',
  },
  {
    id: 'japanese',
    name: 'Japanese',
    note: 'Quiet umami bombs',
    areas: ['Japanese'],
    photoQuery: 'Ramen',
    color: '#F8F5ED',
    fg: '#171717',
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean',
    note: 'Olive oil & sunshine',
    areas: ['Greek', 'Spanish', 'Turkish', 'Lebanese', 'Moroccan'],
    photoQuery: 'Shakshuka',
    color: '#F6C945',
    fg: '#171717',
  },
  {
    id: 'american',
    name: 'American',
    note: 'Go big or go hungry',
    areas: ['American'],
    photoQuery: 'Pancakes',
    color: '#F04B32',
    fg: '#F8F5ED',
  },
];

export const COLLECTIONS = [
  {
    slug: '15-minute-magic',
    number: '01',
    title: '15-minute magic',
    shortDesc: 'Blink and dinner is already steaming on the table.',
    longDesc:
      'Zero drama, minimal chopping, maximum payoff. Brisk stir-fries, zippy pastas, and skillet meals built for real weeknights when the clock is ticking.',
    color: '#F6C945',
    fg: '#171717',
    photoQuery: 'Arrabiata',
    strategy: 'queries',
    queries: ['Omelette', 'Fried Rice', 'Arrabiata', 'Fajitas', 'Salad'],
  },
  {
    slug: 'budget-friendly-bites',
    number: '02',
    title: 'Budget-friendly bites',
    shortDesc: 'Huge flavor built on humble pantry legends.',
    longDesc:
      'Eggs, beans, rice, potatoes, and tinned tomatoes doing serious heavy lifting. Proof that cooking well never requires a luxury grocery run.',
    color: '#B8D9C4',
    fg: '#171717',
    photoQuery: 'Shakshuka',
    strategy: 'queries',
    queries: ['Shakshuka', 'Curry', 'Pasta', 'Soup', 'Potato'],
  },
  {
    slug: 'comfort-on-a-plate',
    number: '03',
    title: 'Comfort on a plate',
    shortDesc: 'Melty edges, rich sauces, second helpings guaranteed.',
    longDesc:
      'For rainy evenings, long Mondays, and moments that call for something warm, saucy, and completely unbothered by trends.',
    color: '#F04B32',
    fg: '#F8F5ED',
    photoQuery: 'Lasagne',
    strategy: 'queries',
    queries: ['Lasagne', 'Pie', 'Stew', 'Mac', 'Risotto'],
  },
  {
    slug: 'sweet-little-things',
    number: '04',
    title: 'Sweet little things',
    shortDesc: 'Tarts, cakes, and late-night treats worth the oven time.',
    longDesc:
      'From glossy caramel tarts to deeply fudgy cakes, consider this your official permission slip to start thinking about dessert first.',
    color: '#A9A0E8',
    fg: '#171717',
    photoQuery: 'Tart',
    strategy: 'category',
    categories: ['Dessert'],
  },
  {
    slug: 'one-pot-wonders',
    number: '05',
    title: 'One-pot wonders',
    shortDesc: 'All the flavor, half the washing up.',
    longDesc:
      'Tagines, biryanis, curries, and simmered stews where every ingredient shares a single pot and the sink stays wonderfully quiet.',
    color: '#F8F5ED',
    fg: '#171717',
    photoQuery: 'Tagine',
    strategy: 'queries',
    queries: ['Tagine', 'Biryani', 'Chilli', 'Risotto', 'Stew'],
  },
  {
    slug: 'protein-packed-plates',
    number: '06',
    title: 'Protein-packed plates',
    shortDesc: 'Bold, filling dishes that actually keep you going.',
    longDesc:
      'Tender chicken, flaky salmon, spicy chickpeas, and sizzling wok bowls built to fuel busy days without sacrificing taste.',
    color: '#F6C945',
    fg: '#171717',
    photoQuery: 'Salmon',
    strategy: 'category',
    categories: ['Chicken', 'Seafood'],
  },
];
