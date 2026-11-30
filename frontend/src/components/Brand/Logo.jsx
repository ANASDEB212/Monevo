// Monevo logo: icon (PNG from the brand logo) + live text so it works in light & dark mode
const Logo = ({ size = 'md', stacked = false, light = false, className = '' }) => {
  const sizes = {
    sm: { icon: 'h-7', title: 'text-lg', tag: 'text-[10px]' },
    md: { icon: 'h-9', title: 'text-xl', tag: 'text-[11px]' },
    lg: { icon: 'h-14', title: 'text-3xl', tag: 'text-xs' },
  }[size];

  return (
    <div className={`flex ${stacked ? 'flex-col items-center text-center' : 'items-center'} gap-2.5 ${className}`}>
      <img src="/logo-icon.png" alt="Monevo" className={`${sizes.icon} w-auto select-none`} draggable={false} />
      <div className="leading-tight">
        <p className={`${sizes.title} font-extrabold tracking-tight ${light ? 'text-white' : 'text-brand-950 dark:text-white'}`}>
          Monevo
        </p>
        <p className={`${sizes.tag} font-medium ${light ? 'text-brand-200' : 'text-brand-600 dark:text-brand-300'}`}>
          Make money move.
        </p>
      </div>
    </div>
  );
};

export default Logo;
