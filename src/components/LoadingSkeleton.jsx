export function RecipeCardSkeleton() {
  return (
    <div>
      <div className="skeleton" style={{ aspectRatio: '4 / 3', width: '100%' }} />
      <div className="skeleton skeleton-line skeleton-line--short" />
      <div className="skeleton skeleton-line skeleton-line--title" />
      <div className="skeleton skeleton-line" />
    </div>
  );
}

export function RecipeGridSkeleton({ count = 6, columns = 3 }) {
  const colClass =
    columns === 4 ? 'recipe-grid--4' : columns === 2 ? 'recipe-grid--2' : '';
  return (
    <div className={`recipe-grid ${colClass}`.trim()} aria-busy="true" aria-label="Loading recipes">
      {Array.from({ length: count }).map((_, idx) => (
        <RecipeCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="hero__grid" aria-busy="true" aria-label="Loading featured recipe">
      <div className="skeleton" style={{ aspectRatio: '4 / 3', width: '100%', minHeight: 360 }} />
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1rem', padding: '2rem 0' }}>
        <div className="skeleton" style={{ width: '32%', height: 14 }} />
        <div className="skeleton" style={{ width: '90%', height: 54 }} />
        <div className="skeleton" style={{ width: '75%', height: 54 }} />
        <div className="skeleton" style={{ width: '80%', height: 18, marginTop: 12 }} />
        <div className="skeleton" style={{ width: '55%', height: 18 }} />
        <div className="skeleton" style={{ width: '38%', height: 42, marginTop: 20 }} />
      </div>
    </div>
  );
}
