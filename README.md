<div align="center">

# mise.

### *Cook something unexpected.*

A playful, bold recipe discovery web app built for curious cooks, half-empty fridges, and real weeknight appetites — powered live by **TheMealDB API**.

**[Live Demo → mise-recipe-finder.vercel.app](https://mise-recipe-finder.vercel.app/)** · **[Report an Issue](https://github.com/devikasingh098/MISE/issues)**

<br />

![React](https://img.shields.io/badge/React-19-171717?style=flat-square&logo=react&logoColor=F6C945)
![Vite](https://img.shields.io/badge/Vite-8-F04B32?style=flat-square&logo=vite&logoColor=F8F5ED)
![React Router](https://img.shields.io/badge/React_Router-7-A9A0E8?style=flat-square&logo=reactrouter&logoColor=171717)
![TheMealDB](https://img.shields.io/badge/Data-TheMealDB_API-B8D9C4?style=flat-square)

</div>

---

## Inside the Kitchen

Most recipe sites look the same — endless walls of text before you ever see an ingredient. **mise.** swaps that out for bold color-blocked sections, tactile cards, playful doodles, and tools that actually help you decide what to cook tonight.

Every recipe, photo, ingredient list, and instruction set comes straight from **TheMealDB** — nothing hardcoded.

<br />

## Screenshots

![mise. homepage — tomato red experimental hero with floating dish cutouts](docs/screenshots/homepage.png)

<br />

| Ingredient Search | Discover & Filters |
| :---: | :---: |
| ![Ingredient search matching Eggs and Tomatoes client-side](docs/screenshots/ingredient-search.png) | ![Discover recipes page with category, cuisine, time, sort, and dietary filters](docs/screenshots/discover.png) |

<br />

| Recipe Details & Serving Calculator | Mobile Experience |
| :---: | :---: |
| ![Pad Thai recipe detail poster with scalable servings and step cards](docs/screenshots/recipe-details.png) | <img src="docs/screenshots/mobile.png" alt="mise. mobile layout at 390px width" width="240" /> |

---

## Features

- **Ingredient-Based Discovery** — Pick from quick-select staples (*Eggs, Tomatoes, Cheese, Potatoes, Onions, Rice, Chicken, Mushrooms, Spinach, Bread*) or type any ingredient with live autocomplete (`list.php?i=list`). Matches are ranked exact-first with missing ingredients flagged clearly.
- **Recipe Roulette** — Can't decide? Spin an animated wheel backed by TheMealDB's `random.php` endpoint to reveal a real dish with cook time, bookmarking, and instant spin-again.
- **Discovery & Cuisine Filters** — Search by dish name or ingredients, browse by **A–Z**, toggle **All / Veg / Vegan / Non-Veg**, filter by category, cuisine, or estimated cooking time, and sort alphabetically or fastest-first.
- **Recipe Details & Serving Calculator** — Poster-style hero, adjustable servings (**1–16**) that automatically scale fractions, ranges, and metric quantities, interactive prep checklist, numbered steps, share button (Web Share API / clipboard fallback), print stylesheet (`@media print`), video/source links, and related dishes.
- **Saved Recipes** — Bookmark any recipe into a `localStorage`-persisted box with instant search, cuisine filtering, single removal, and confirmed clear-all.
- **Shopping List** — Add individual ingredients or all unchecked items straight from a recipe, add custom groceries, check off purchases with a progress bar, clear completed items, and view items auto-grouped by aisle (*Produce, Dairy & Eggs, Meat & Seafood, Pantry & Grains, Spices & Herbs, Oils & Condiments, Bakery, Other*).
- **Collections & Mood Discovery** — Six mood tiles (*Quick & Easy, Comfort Food, Healthy-ish, Sweet Tooth, Midnight Cravings, Weekend Feast*), eight world cuisine cards (*Indian, Italian, Mexican, Chinese, Thai, Japanese, Mediterranean, American*), and six curated collections (*15-minute magic, Budget-friendly bites, Comfort on a plate, Sweet little things, One-pot wonders, Protein-packed plates*).
- **Responsive Interface** — Works across desktop, laptop, tablet, and mobile with a compact navigation drawer and global Quick Search and Surprise Me overlays.

---

## Visual System

| Token | Hex | Role |
| --- | --- | --- |
| Tomato Red | `#F04B32` | Hero, primary CTAs, saved states, highlights |
| Butter Yellow | `#F6C945` | Moods, recipe posters, footer, stickers |
| Mint Green | `#B8D9C4` | Recipe Playground, ingredients panel, Discover hero |
| Lavender | `#A9A0E8` | Recipe Roulette, categories hero, shopping form |
| Ink Black | `#171717` | Outlines, offset shadows, collections band |
| Warm White | `#F8F5ED` | Primary surface, navbar, world cuisines |

Typography pairs **Bricolage Grotesque** (display), **DM Sans** (UI & reading), and **Caveat** (handwritten notes).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI & Build | React 19, Vite 8 |
| Routing | React Router 7 (`BrowserRouter`) |
| Icons | Lucide React |
| Styling | Custom CSS (custom properties, grid, keyframes, `@media print`) |
| Fonts | Google Fonts (`Bricolage Grotesque`, `DM Sans`, `Caveat`) |
| Data | [TheMealDB API](https://www.themealdb.com/api.php) |
| Storage | `localStorage` (favorites & shopping list) + in-memory / `sessionStorage` API cache |
| Linting | Oxlint |
| Hosting | Vercel |

---

## TheMealDB API Integration

All requests use TheMealDB's free developer endpoint (`https://www.themealdb.com/api/json/v1/1/`):

| Endpoint | Used For |
| --- | --- |
| `search.php?s=` | Name search and curated dish lookups |
| `search.php?f=` | A–Z recipe browsing |
| `filter.php?i=` | Candidate matching for ingredient search |
| `filter.php?c=` | Category filtering and related recipes |
| `filter.php?a=` | Cuisine / area filtering |
| `lookup.php?i=` | Full recipe details and ingredient hydration |
| `random.php` | Recipe Roulette and Surprise Me modal |
| `categories.php` | Category directory and Discover filter |
| `list.php?a=list` | Global cuisine directory |
| `list.php?i=list` | Ingredient autocomplete dictionary |

### Key Implementation Details

- **Client-side multi-ingredient matching** — TheMealDB's free tier filters by one ingredient per request. `searchByMultipleIngredients` in `src/services/recipeApi.js` fetches candidates per selected ingredient, hydrates top overlapping meals via `lookup.php?i=`, verifies full ingredient lists client-side, sorts exact matches first, and displays matched vs. missing ingredients.
- **Mediterranean cuisine mapping** — TheMealDB does not include a literal `Mediterranean` area, so the Mediterranean tile combines `Greek`, `Spanish`, `Turkish`, `Lebanese`, and `Moroccan` results.
- **Estimated cooking times** — TheMealDB omits explicit prep/cook fields, so `estimateCookTime` in `src/utils/recipeUtils.js` parses time cues from instructions (or falls back to step/ingredient complexity) and marks every duration clearly with `~`.

---

## Getting Started

### Prerequisites

- **Node.js** `18+`
- **npm** `9+`

### Installation

```bash
git clone https://github.com/devikasingh098/MISE.git
cd MISE
npm install
npm run dev
```

Open the local URL shown by Vite (default: `http://localhost:5173`).

### Commands

| Command | Action |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint across the codebase |

### Environment Variables

None required. The app talks directly to TheMealDB's public free-tier API with no secret keys or `.env` configuration.

---

## Project Structure

```text
MISE/
├── docs/
│   └── screenshots/
│       ├── discover.png
│       ├── homepage.png
│       ├── ingredient-search.png
│       ├── mobile.png
│       └── recipe-details.png
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── CategoryTile.jsx
│   │   ├── Footer.jsx
│   │   ├── IngredientPlayground.jsx
│   │   ├── LoadingSkeleton.jsx
│   │   ├── Navbar.jsx
│   │   ├── RecipeCard.jsx
│   │   ├── RecipeGrid.jsx
│   │   ├── RecipeRoulette.jsx
│   │   ├── ScrollReveal.jsx
│   │   ├── SearchOverlay.jsx
│   │   ├── StickerArt.jsx
│   │   ├── SurpriseModal.jsx
│   │   └── Toast.jsx
│   ├── context/
│   │   └── AppContext.jsx
│   ├── data/
│   │   └── editorial.js
│   ├── hooks/
│   │   ├── useFavorites.js
│   │   ├── useScrollReveal.js
│   │   └── useShoppingList.js
│   ├── pages/
│   │   ├── Categories.jsx
│   │   ├── Collections.jsx
│   │   ├── Discover.jsx
│   │   ├── Favorites.jsx
│   │   ├── Home.jsx
│   │   ├── RecipeDetails.jsx
│   │   └── ShoppingList.jsx
│   ├── services/
│   │   └── recipeApi.js
│   ├── styles/
│   │   └── global.css
│   ├── utils/
│   │   └── recipeUtils.js
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
└── vite.config.js
```

---

## Deployment

Deployed on **Vercel** from the `main` branch via [`vercel.json`](./vercel.json):

- **Live URL:** [https://mise-recipe-finder.vercel.app/](https://mise-recipe-finder.vercel.app/)
- **Framework:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Catch-all rewrite to `/index.html` ensures direct URL loads and refreshes work on every route.

---

## Future Improvements

- Persistent pantry profile for staples you always keep on hand.
- Weekly meal planner with merged grocery list generation.
- Metric ↔ imperial unit toggle alongside the serving calculator.
- Per-step cooking timers inside Recipe Details.
- Personal notes saved alongside bookmarked recipes.

---

## License

No `LICENSE` file is currently included in this repository. All rights reserved by the author until a license is added. Recipe data and dish photography are courtesy of [TheMealDB](https://www.themealdb.com/).
