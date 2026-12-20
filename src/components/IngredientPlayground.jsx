import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Plus, Search, Trash2, X } from 'lucide-react';
import { getIngredientsList } from '../services/recipeApi';
import { POPULAR_INGREDIENTS, STICKER_COLORS } from '../data/editorial';

const TILTS = ['-2deg', '1.6deg', '-1.2deg', '2.1deg', '-0.8deg', '1.1deg'];

export function IngredientPlayground({
  selected,
  onChange,
  onSearch,
  isSearching = false,
  buttonLabel = 'FIND MY RECIPES',
  placeholder = 'Type an ingredient (eggs, cheese, mushrooms…)',
  showSuggested = true,
}) {
  const [query, setQuery] = useState('');
  const [allIngredients, setAllIngredients] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const wrapperRef = useRef(null);

  useEffect(() => {
    let active = true;
    getIngredientsList()
      .then((list) => {
        if (active) setAllIngredients(list);
      })
      .catch(() => {
        if (active) setAllIngredients(POPULAR_INGREDIENTS);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const selectedSet = new Set(selected.map((s) => s.toLowerCase()));
    const pool = allIngredients.length > 0 ? allIngredients : POPULAR_INGREDIENTS;
    return pool
      .filter((item) => item.toLowerCase().includes(q) && !selectedSet.has(item.toLowerCase()))
      .sort((a, b) => {
        const aStarts = a.toLowerCase().startsWith(q);
        const bStarts = b.toLowerCase().startsWith(q);
        if (aStarts !== bStarts) return aStarts ? -1 : 1;
        return a.length - b.length;
      })
      .slice(0, 8);
  }, [query, allIngredients, selected]);

  const addIngredient = (raw) => {
    const clean = (raw || '').trim();
    if (!clean) return;
    const exists = selected.some((s) => s.toLowerCase() === clean.toLowerCase());
    if (!exists) {
      const formatted = clean.charAt(0).toUpperCase() + clean.slice(1);
      onChange([...selected, formatted]);
    }
    setQuery('');
    setFocusedIndex(-1);
    setIsOpen(false);
  };

  const removeIngredient = (target) => {
    onChange(selected.filter((item) => item.toLowerCase() !== target.toLowerCase()));
  };

  const toggleSuggested = (ing) => {
    const exists = selected.some((s) => s.toLowerCase() === ing.toLowerCase());
    if (exists) removeIngredient(ing);
    else addIngredient(ing);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setFocusedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (isOpen && focusedIndex >= 0 && suggestions[focusedIndex]) {
        addIngredient(suggestions[focusedIndex]);
      } else if (query.trim()) {
        addIngredient(query);
      } else if (selected.length > 0 && onSearch) {
        onSearch(selected);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef}>
      <div className="ingredient-search__bar">
        <Search size={19} strokeWidth={2.4} style={{ flexShrink: 0 }} />
        <input
          type="text"
          className="ingredient-search__input"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setFocusedIndex(-1);
          }}
          onFocus={() => {
            if (query.trim()) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search and add ingredients"
          aria-autocomplete="list"
          aria-expanded={isOpen && suggestions.length > 0}
        />
        {query.trim() && (
          <button
            type="button"
            className="btn btn--ink btn--sm"
            onClick={() => addIngredient(query)}
          >
            <Plus size={14} strokeWidth={2.6} />
            Add
          </button>
        )}

        {isOpen && suggestions.length > 0 && (
          <div className="ingredient-dropdown" role="listbox">
            {suggestions.map((item, idx) => (
              <button
                key={item}
                type="button"
                role="option"
                aria-selected={idx === focusedIndex}
                className={`ingredient-dropdown__item ${
                  idx === focusedIndex ? 'is-focused' : ''
                }`}
                onClick={() => addIngredient(item)}
              >
                <span>{item}</span>
                <Plus size={15} strokeWidth={2.4} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected ingredient stickers */}
      {selected.length > 0 && (
        <div className="sticker-tray" aria-label="Selected ingredients">
          <span className="hand" style={{ fontSize: '1.35rem', marginRight: '0.25rem' }}>
            In your basket:
          </span>
          {selected.map((ing, idx) => {
            const palette = STICKER_COLORS[idx % STICKER_COLORS.length];
            const tilt = TILTS[idx % TILTS.length];
            return (
              <span
                key={ing}
                className="ing-chip ing-chip--selected"
                style={{
                  background: palette.bg,
                  color: palette.fg,
                  '--chip-rot': tilt,
                }}
              >
                <span>{ing}</span>
                <button
                  type="button"
                  onClick={() => removeIngredient(ing)}
                  aria-label={`Remove ${ing}`}
                >
                  <X size={12} strokeWidth={3} />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Suggested popular ingredients */}
      {showSuggested && (
        <div className="sticker-tray" aria-label="Suggested ingredients">
          <span className="eyebrow" style={{ marginRight: '0.25rem' }}>
            Quick pick:
          </span>
          {POPULAR_INGREDIENTS.map((ing, idx) => {
            const added = selected.some((s) => s.toLowerCase() === ing.toLowerCase());
            const tilt = TILTS[(idx + 2) % TILTS.length];
            return (
              <button
                key={ing}
                type="button"
                className={`ing-chip ing-chip--suggested ${added ? 'is-added' : ''}`}
                style={{ '--chip-rot': added ? '0deg' : tilt }}
                onClick={() => toggleSuggested(ing)}
              >
                {added ? <X size={13} strokeWidth={2.6} /> : <Plus size={13} strokeWidth={2.6} />}
                <span>{ing}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="fridge-actions">
        <button
          type="button"
          className="btn btn--tomato"
          disabled={selected.length === 0 || isSearching}
          onClick={() => onSearch?.(selected)}
        >
          <span>{isSearching ? 'DIGGING IN THE FRIDGE…' : buttonLabel}</span>
          <ArrowRight size={16} strokeWidth={2.6} />
        </button>

        {selected.length > 0 && (
          <button
            type="button"
            className="btn btn--paper btn--sm"
            onClick={() => onChange([])}
          >
            <Trash2 size={14} strokeWidth={2.2} />
            <span>Clear all ({selected.length})</span>
          </button>
        )}
      </div>
    </div>
  );
}
