export default function Button({
  variant = 'primary',
  size,
  full,
  children,
  ...rest
}) {
  const cls = [
    'btn',
    `btn--${variant}`,
    size && `btn--${size}`,
    full && 'btn--full',
  ].filter(Boolean).join(' ');

  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
