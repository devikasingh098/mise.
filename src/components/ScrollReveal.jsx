import { useScrollReveal } from '../hooks/useScrollReveal';

export function ScrollReveal({ children, className = '', as: Tag = 'div', delay = 0 }) {
  const [ref, isVisible] = useScrollReveal();
  return (
    <Tag
      ref={ref}
      className={`reveal ${isVisible ? 'is-visible' : ''} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
