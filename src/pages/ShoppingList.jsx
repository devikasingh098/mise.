import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AISLE_CATEGORIES, categorizeIngredient } from '../utils/recipeUtils';

export function ShoppingList() {
  const { shoppingList } = useApp();
  const { items, addItem, togglePurchased, removeItem, clearCompleted, clearAll } = shoppingList;

  const [name, setName] = useState('');
  const [measure, setMeasure] = useState('');
  const [category, setCategory] = useState('auto');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const purchasedCount = items.filter((i) => i.purchased).length;
  const remainingCount = items.length - purchasedCount;
  const progress = items.length > 0 ? Math.round((purchasedCount / items.length) * 100) : 0;

  const grouped = useMemo(() => {
    const map = new Map();
    for (const cat of AISLE_CATEGORIES) map.set(cat, []);
    for (const item of items) {
      const key = map.has(item.category) ? item.category : 'Other';
      map.get(key).push(item);
    }
    return [...map.entries()].filter(([, list]) => list.length > 0);
  }, [items]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addItem({
      name: name.trim(),
      measure: measure.trim(),
      category: category === 'auto' ? categorizeIngredient(name) : category,
      recipeTitle: 'Custom',
    });
    setName('');
    setMeasure('');
    setCategory('auto');
  };

  return (
    <div className="page-enter">
      <header className="page-hero block--mint">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div>
            <span className="sticker sticker--butter">
              {remainingCount} left to grab
            </span>
            <h1 className="page-hero__title">Shopping list</h1>
            <p className="page-hero__desc">
              Auto-sorted by aisle and saved in your browser so nothing gets left behind at the
              market.
            </p>
          </div>

          {items.length > 0 && (
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {purchasedCount > 0 && (
                <button
                  type="button"
                  className="btn btn--sm btn--butter"
                  onClick={clearCompleted}
                >
                  Clear completed ({purchasedCount})
                </button>
              )}

              {confirmClearAll ? (
                <>
                  <button
                    type="button"
                    className="btn btn--sm btn--tomato"
                    onClick={() => {
                      clearAll();
                      setConfirmClearAll(false);
                    }}
                  >
                    Confirm clear
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm btn--paper"
                    onClick={() => setConfirmClearAll(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn--sm btn--paper"
                  onClick={() => setConfirmClearAll(true)}
                >
                  Clear list
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="container">
        <div className="shopping-layout">
          <aside className="shopping-add-box">
            <span className="sticker sticker--paper">Add Custom Item</span>
            <h2 className="display" style={{ fontSize: '1.75rem', margin: '0.75rem 0 1.25rem' }}>
              Toss it in the list.
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="item-name">Ingredient</label>
                <input
                  id="item-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fresh basil, feta, crusty bread"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="item-measure">Quantity (optional)</label>
                <input
                  id="item-measure"
                  type="text"
                  value={measure}
                  onChange={(e) => setMeasure(e.target.value)}
                  placeholder="e.g. 1 bunch, 400g"
                />
              </div>

              <div className="form-field">
                <label htmlFor="item-category">Aisle</label>
                <select
                  id="item-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="auto">Auto-categorize</option>
                  {AISLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn--ink" style={{ width: '100%' }}>
                <Plus size={16} strokeWidth={2.6} />
                <span>Add to basket</span>
              </button>
            </form>
          </aside>

          <div>
            {items.length === 0 ? (
              <div className="empty-state">
                <ShoppingBag
                  size={34}
                  strokeWidth={2}
                  style={{ color: 'var(--tomato)', margin: '0 auto' }}
                />
                <h2 className="empty-state__title">Your basket is empty!</h2>
                <p className="empty-state__desc">
                  Add custom groceries on the left, or open any recipe to send its ingredients right
                  here.
                </p>
                <Link to="/discover" className="btn btn--tomato">
                  Browse recipes
                </Link>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 13.5 }}>
                  <span>
                    {purchasedCount} of {items.length} purchased ({remainingCount} remaining)
                  </span>
                  <span>{progress}%</span>
                </div>
                <div
                  className="shopping-progress"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="shopping-progress__fill" style={{ width: `${progress}%` }} />
                </div>

                {grouped.map(([aisle, list]) => (
                  <section key={aisle} className="shopping-aisle">
                    <h3 className="shopping-aisle__title">
                      <span>{aisle}</span>
                      <span className="sticker sticker--butter">{list.length}</span>
                    </h3>

                    <ul className="ingredient-checklist">
                      {list.map((item) => (
                        <li
                          key={item.id}
                          className={`shopping-item ${item.purchased ? 'is-checked' : ''}`}
                        >
                          <label className="ingredient-item__label">
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={item.purchased}
                              onChange={() => togglePurchased(item.id)}
                            />
                            <span className="ingredient-item__check" aria-hidden="true">
                              {item.purchased && <Check size={13} strokeWidth={3} />}
                            </span>
                            <div>
                              <div className="ingredient-item__text">
                                {item.measure && (
                                  <span className="ingredient-item__measure">{item.measure}</span>
                                )}
                                <span>{item.name}</span>
                              </div>
                              {item.recipeTitle && item.recipeTitle !== 'Custom' && (
                                <div className="shopping-item__meta">
                                  For:{' '}
                                  {item.recipeId ? (
                                    <Link
                                      to={`/recipe/${item.recipeId}`}
                                      style={{ textDecoration: 'underline', fontWeight: 600 }}
                                    >
                                      {item.recipeTitle}
                                    </Link>
                                  ) : (
                                    item.recipeTitle
                                  )}
                                </div>
                              )}
                            </div>
                          </label>

                          <button
                            type="button"
                            className="ingredient-item__add"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            title="Remove item"
                          >
                            <Trash2 size={14} strokeWidth={2.4} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
