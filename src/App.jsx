import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SearchOverlay } from './components/SearchOverlay';
import { SurpriseModal } from './components/SurpriseModal';
import { Toast } from './components/Toast';
import { Home } from './pages/Home';
import { Discover } from './pages/Discover';
import { Categories } from './pages/Categories';
import { Collections } from './pages/Collections';
import { RecipeDetails } from './pages/RecipeDetails';
import { Favorites } from './pages/Favorites';
import { ShoppingList } from './pages/ShoppingList';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <div className="container" style={{ padding: '6rem 0' }}>
      <div className="empty-state">
        <span className="sticker sticker--tomato">404</span>
        <h1 className="empty-state__title">That dish isn&rsquo;t on the menu!</h1>
        <p className="empty-state__desc">Let&rsquo;s get you back to something delicious.</p>
        <Link to="/" className="btn btn--butter">
          Back Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTop />
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/collections/:slug" element={<Collections />} />
            <Route path="/recipe/:id" element={<RecipeDetails />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/shopping-list" element={<ShoppingList />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <SearchOverlay />
        <SurpriseModal />
        <Toast />
      </AppProvider>
    </BrowserRouter>
  );
}
