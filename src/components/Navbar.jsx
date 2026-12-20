import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bookmark, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Navbar() {
  const { favorites, shoppingList, openSearch } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const pendingGroceries = shoppingList.items.filter((i) => !i.purchased).length;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header className={`navbar ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="container navbar__inner">
          <Link to="/" className="navbar__brand" aria-label="mise. Home">
            mise<span className="navbar__brand-dot">.</span>
          </Link>

          <nav className="navbar__links" aria-label="Primary navigation">
            <NavLink
              to="/discover"
              className={() =>
                `navbar__link ${
                  location.pathname === '/discover' && !location.search.includes('tab=ingredients')
                    ? 'active'
                    : ''
                }`
              }
            >
              Discover
            </NavLink>
            <NavLink
              to="/discover?tab=ingredients"
              className={() =>
                `navbar__link ${
                  location.pathname === '/discover' && location.search.includes('tab=ingredients')
                    ? 'active'
                    : ''
                }`
              }
            >
              Ingredients
            </NavLink>
            <NavLink to="/categories" className="navbar__link">
              Categories
            </NavLink>
            <NavLink to="/collections" className="navbar__link">
              Collections
            </NavLink>
          </nav>

          <div className="navbar__actions">
            <button
              type="button"
              className="icon-btn"
              onClick={openSearch}
              aria-label="Search recipes"
              title="Search recipes"
            >
              <Search size={18} strokeWidth={2.3} />
            </button>

            <Link
              to="/favorites"
              className="icon-btn"
              aria-label={`Saved recipes (${favorites.length})`}
              title="Saved recipes"
            >
              <Bookmark
                size={18}
                strokeWidth={2.3}
                fill={favorites.length > 0 ? 'currentColor' : 'none'}
              />
              {favorites.length > 0 && (
                <span className="icon-btn__badge">{favorites.length}</span>
              )}
            </Link>

            <Link
              to="/shopping-list"
              className="icon-btn"
              aria-label={`Shopping list (${pendingGroceries} items)`}
              title="Shopping list"
            >
              <ShoppingBag size={18} strokeWidth={2.3} />
              {pendingGroceries > 0 && (
                <span className="icon-btn__badge">{pendingGroceries}</span>
              )}
            </Link>

            <button
              type="button"
              className="icon-btn navbar__menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} strokeWidth={2.4} /> : <Menu size={20} strokeWidth={2.4} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-menu" role="dialog" aria-label="Mobile navigation">
          <nav className="mobile-menu__links">
            <NavLink to="/" end className="mobile-menu__link">
              <span>Home</span>
            </NavLink>
            <NavLink to="/discover" className="mobile-menu__link">
              <span>Discover</span>
            </NavLink>
            <NavLink to="/discover?tab=ingredients" className="mobile-menu__link">
              <span>Ingredients</span>
            </NavLink>
            <NavLink to="/categories" className="mobile-menu__link">
              <span>Categories</span>
            </NavLink>
            <NavLink to="/collections" className="mobile-menu__link">
              <span>Collections</span>
            </NavLink>
            <NavLink to="/favorites" className="mobile-menu__link">
              <span>Saved</span>
              <span className="sticker sticker--tomato">{favorites.length}</span>
            </NavLink>
            <NavLink to="/shopping-list" className="mobile-menu__link">
              <span>Shopping List</span>
              <span className="sticker sticker--mint">{pendingGroceries}</span>
            </NavLink>
          </nav>

          <button
            type="button"
            className="btn btn--ink"
            style={{ width: '100%', marginTop: '1.5rem' }}
            onClick={() => {
              setMobileOpen(false);
              openSearch();
            }}
          >
            <Search size={16} strokeWidth={2.5} />
            Search recipes
          </button>
        </div>
      )}
    </>
  );
}
