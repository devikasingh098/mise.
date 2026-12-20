import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function Footer() {
  const { openSurprise } = useApp();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <p className="footer__brand">
              mise<span style={{ color: 'var(--tomato)' }}>.</span>
            </p>
            <p className="footer__tagline">Cook something unexpected.</p>
            <p style={{ fontSize: 14, maxWidth: '34ch', margin: 0, fontWeight: 500 }}>
              A playful food discovery playground built for curious cooks, full fridges, and real
              weeknight appetites.
            </p>
          </div>

          <div>
            <h3 className="footer__col-title">Explore</h3>
            <ul className="footer__links">
              <li>
                <Link to="/discover">Discover Recipes</Link>
              </li>
              <li>
                <Link to="/discover?tab=ingredients">What&rsquo;s in Your Fridge?</Link>
              </li>
              <li>
                <Link to="/categories">Categories &amp; Cuisines</Link>
              </li>
              <li>
                <Link to="/collections">The mise Collections</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__col-title">Your Kitchen</h3>
            <ul className="footer__links">
              <li>
                <Link to="/favorites">Saved Recipes</Link>
              </li>
              <li>
                <Link to="/shopping-list">Shopping List</Link>
              </li>
              <li>
                <button type="button" onClick={openSurprise}>
                  Spin Recipe Roulette
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__col-title">About &amp; Social</h3>
            <ul className="footer__links">
              <li>
                <a href="https://www.themealdb.com/api.php" target="_blank" rel="noreferrer">
                  Powered by TheMealDB
                </a>
              </li>
              <li>
                <a href="https://instagram.com" target="_blank" rel="noreferrer">
                  Instagram
                </a>
              </li>
              <li>
                <a href="https://tiktok.com" target="_blank" rel="noreferrer">
                  TikTok
                </a>
              </li>
              <li>
                <a href="https://pinterest.com" target="_blank" rel="noreferrer">
                  Pinterest
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 mise. — Cook something unexpected.</span>
          <span className="sticker sticker--ink">Real recipes via TheMealDB API</span>
        </div>
      </div>
    </footer>
  );
}
