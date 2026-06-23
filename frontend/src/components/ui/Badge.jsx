export default function Badge({ children, variant = 'primary' }) {
  const variants = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    gray: 'badge bg-gray-100 text-gray-700',
  };
  return <span className={variants[variant] || variants.primary}>{children}</span>;
}
