import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function CategoryTile({
  to,
  image,
  title,
  subtitle,
  bg = '#F8F5ED',
  fg = '#171717',
  tilt = '0deg',
  variant = 'mood',
}) {
  if (variant === 'cuisine') {
    return (
      <Link
        to={to}
        className="cuisine-tile"
        style={{ background: bg, color: fg }}
      >
        <div className="cuisine-tile__media">
          {image ? (
            <img src={image} alt={title} className="cuisine-tile__img" loading="lazy" />
          ) : (
            <div className="skeleton" style={{ width: '100%', height: '100%' }} />
          )}
        </div>
        <h3 className="cuisine-tile__name">
          <span>{title}</span>
          <ArrowRight size={17} strokeWidth={2.6} />
        </h3>
        {subtitle && <p className="cuisine-tile__note">{subtitle}</p>}
      </Link>
    );
  }

  return (
    <Link
      to={to}
      className="mood-tile"
      style={{ background: bg, color: fg, '--tilt': tilt }}
    >
      <div className="mood-tile__media">
        {image ? (
          <img src={image} alt={title} className="mood-tile__img" loading="lazy" />
        ) : (
          <div className="skeleton" style={{ width: '100%', height: '100%' }} />
        )}
      </div>
      <div>
        <h3 className="mood-tile__title">{title}</h3>
        {subtitle && <p className="mood-tile__note">{subtitle}</p>}
      </div>
    </Link>
  );
}
