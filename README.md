# mise.

> **Cook something unexpected.**

A playful, bold, and interactive recipe discovery web application built with React, Vite, and the live **TheMealDB API**. Raid your fridge, spin the dinner roulette wheel, explore cuisines from around the world, and keep your cooking organized with saved recipes and an aisle-sorted shopping list.

![React](https://img.shields.io/badge/React-19-171717?style=flat-square&logo=react&logoColor=F6C945)
![Vite](https://img.shields.io/badge/Vite-8-F04B32?style=flat-square&logo=vite&logoColor=F8F5ED)
![React Router](https://img.shields.io/badge/React%20Router-7-A9A0E8?style=flat-square&logo=reactrouter&logoColor=171717)
![TheMealDB](https://img.shields.io/badge/API-TheMealDB-B8D9C4?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-F6C945?style=flat-square)

---

## Overview

**mise.** combines the visual energy of a creative food-tech brand with practical everyday kitchen tools. Instead of a conventional recipe grid, every section uses intentional color blocking (tomato red `#F04B32`, butter yellow `#F6C945`, mint green `#B8D9C4`, lavender `#A9A0E8`, ink black `#171717`, and warm white `#F8F5ED`), bold typography (**Bricolage Grotesque**, **DM Sans**, and **Caveat**), tactile offset shadows, and custom hand-drawn SVG accents.

All recipe content is fetched live from TheMealDB — no hardcoded fake recipe catalog.

---

## ✨ Features

| Feature | Description |
| --- | --- |
| **Experimental Hero** | Asymmetric tomato-red hero featuring overlapping organic dish frames, floating ingredient doodles, and quick jumps to ingredient matching and roulette. |
| **What's in Your Fridge?** | Interactive ingredient playground with live autocomplete (`list.php?i=list`), animated sticker chips, popular quick-pick ingredients, clear-all, and real client-side multi-ingredient matching. |
| **Recipe Roulette** | Animated spinning wheel powered by TheMealDB's `random.php` endpoint with reveal card, cook time estimate, bookmarking, and spin-again action. |
| **The Recipe Playground** | Asymmetric 12-column collage showcasing featured dishes with varied proportions and playful sticker badges. |
| **Pick Your Mood & Around the World** | Six bright mood tiles (*Quick & Easy*, *Comfort Food*, *Healthy-ish*, *Sweet Tooth*, *Midnight Cravings*, *Weekend Feast*) and eight cuisine tiles (*Indian*, *Italian*, *Mexican*, *Chinese*, *Thai*, *Japanese*, *Mediterranean*, *American*). |
| **The mise Collections** | Six curated recipe edits (*15-minute magic*, *Budget-friendly bites*, *Comfort on a plate*, *Sweet little things*, *One-pot wonders*, *Protein-packed plates*) populated live from TheMealDB. |
| **Discover Page** | Search by dish name or multiple ingredients, filter by category, cuisine, dietary preference (*All / Veg / Vegan / Non-Veg*), estimated cooking time, sort order, and an A–Z index strip. |
| **Recipe Details Page** | Poster-style hero, adjustable **serving calculator** (1–16 servings scaling fractions and metric units), interactive **ingredient checklist**, numbered step cards, **Save**, **Share**, **Print** (`@media print` layout), video/source links, and related recipes. |
| **Saved Recipes** | `localStorage`-persisted recipe box with search, cuisine filter, remove, and clear-all confirmation. |
| **Shopping List** | `localStorage`-persisted grocery list auto-categorized by aisle (*Produce*, *Dairy & Eggs*, *Meat & Seafood*, *Pantry & Grains*, *Spices & Herbs*, *Oils & Condiments*, *Bakery*, *Other*) with custom items, progress bar, remaining count, purchase toggles, and clear-completed. |
| **Quick Search & Surprise Modal** | Global overlays accessible from the sticky navbar and footer. |

---

## 📸 Screenshots

> Screenshots will be added after capturing final production views.

| View | Placeholder |
| --- | --- |
| **Homepage & Hero** | `<!-- TODO: Add ./docs/screenshots/home-hero.png -->` |
| **What's in Your Fridge?** | `<!-- TODO: Add ./docs/screenshots/ingredient-playground.png -->` |
| **Recipe Roulette** | `<!-- TODO: Add ./docs/screenshots/recipe-roulette.png -->` |
| **Recipe Details** | `<!-- TODO: Add ./docs/screenshots/recipe-details.png -->` |
| **Mobile Navigation** | `<!-- TODO: Add ./docs/screenshots/mobile-view.png -->` |

---

## 🛠️ Tech Stack

- **Frontend:** [React 19](https://react.dev/) & [Vite 8](https://vite.dev/)
- **Routing:** [React Router](https://reactrouter.com/) (`BrowserRouter`)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Styling:** Modern custom CSS (CSS custom properties, grid/flexbox layouts, keyframe animations, `@media print`)
- **Typography:** Google Fonts (`Bricolage Grotesque`, `DM Sans`, `Caveat`)
- **Data:** [TheMealDB API](https://www.themealdb.com/api.php)
- **Persistence:** Browser `localStorage` (favorites & shopping list) + in-memory / `sessionStorage` API cache
- **Linting:** [Oxlint](https://oxc.rs/docs/guide/usage/linter.html)
- **Deployment:** [Vercel](https://vercel.com/)

---

## 🔌 API Integration

**mise.** uses the free public developer test key (`1`) for [TheMealDB API](https://www.themealdb.com/api.php):

```text
Base URL: https://www.themealdb.com/api/json/v1/1/
```

| Endpoint | Purpose in mise. |
| --- | --- |
| `search.php?s=` | Search recipes by name and hydrate editorial sections |
| `search.php?f=` | A–Z recipe index browsing on the Discover page |
| `filter.php?i=` | Candidate lookup for ingredient search |
| `filter.php?c=` | Filter recipes by category and related dishes |
| `filter.php?a=` | Filter recipes by cuisine / area |
| `lookup.php?i=` | Full recipe details and ingredient list hydration |
| `random.php` | Live Recipe Roulette and Surprise Me modal |
| `categories.php` | Category directory and filter options |
| `list.php?a=list` | Full global cuisine list |
| `list.php?i=list` | Ingredient autocomplete dictionary |

### Important Implementation Notes
- **Multi-ingredient matching:** The free TheMealDB endpoint filters by one ingredient per request. When users select multiple ingredients, `searchByMultipleIngredients` in `src/services/recipeApi.js` fetches candidates per ingredient, hydrates top overlapping meals via `lookup.php?i=`, compares full ingredient lists client-side, ranks exact matches ahead of partial matches, and shows matched vs. missing ingredients.
- **Mediterranean cuisine:** TheMealDB does not include a literal `Mediterranean` area, so the Mediterranean tile and filter combine `Greek`, `Spanish`, `Turkish`, `Lebanese`, and `Moroccan` recipes.
- **Cooking times:** TheMealDB does not provide explicit prep/cook duration fields, so `estimateCookTime` extracts time cues from instruction text (or estimates from step/ingredient counts) and marks them clearly with `~`.

---

## 🚀 Getting Started

### Prerequisites
- Node.js `18+` (developed on `v24`)
- npm `9+`

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/devikasingh098/mise-recipe-finder.git
cd mise-recipe-finder

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Build & Lint

```bash
# Create production bundle in dist/
npm run build

# Preview the production build locally
npm run preview

# Run Oxlint
npm run lint
```

### Environment Variables

No environment variables or secret keys are required. The app communicates directly with TheMealDB's public free tier endpoint.

---

## 📁 Project Structure

```text
mise-recipe-finder/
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
├── vercel.json
└── vite.config.js
```

---

## 🌐 Deployment

This project is configured for zero-config deployment on **Vercel** via [`vercel.json`](./vercel.json):

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Rewrites:** All routes rewrite to `/index.html` so direct navigation and refreshes work cleanly on React Router routes.

---

## 🔮 Future Improvements

- Pantry staple persistence (remember ingredients commonly kept at home).
- Weekly meal planner with automatic combined shopping list generation.
- Custom user recipe notes and ratings saved locally or via optional cloud sync.
- Multi-language instruction view and unit conversion toggle (metric ↔ imperial).
- Step-by-step hands-free cooking timer mode inside Recipe Details.

---

## 📄 License

Distributed under the **MIT License**. Recipe data and dish photography are provided by [TheMealDB](https://www.themealdb.com/).
