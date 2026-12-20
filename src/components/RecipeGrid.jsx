import { RecipeCard } from './RecipeCard';

export function RecipeGrid({ meals, columns = 3, showDescription = true }) {
  const colClass =
    columns === 4 ? 'recipe-grid--4' : columns === 2 ? 'recipe-grid--2' : '';

  return (
    <div className={`recipe-grid ${colClass}`.trim()}>
      {meals.map((meal) => (
        <RecipeCard
          key={meal.idMeal}
          meal={meal}
          showDescription={showDescription}
        />
      ))}
    </div>
  );
}
