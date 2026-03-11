export default function Card({ accent, hover, dark, className = '', style, children }) {
  const cls = [
    'card',
    accent && 'card--accent',
    hover && 'card--hover',
    dark && 'card--dark',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={cls} style={style}>
      {children}
    </div>
  );
}
