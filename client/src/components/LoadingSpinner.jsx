function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div
        className={`${sizeClasses[size]} border-4 border-coc-wood-light border-t-coc-gold rounded-full animate-spin`}
      ></div>
      {text && <p className="mt-4 text-coc-cream">{text}</p>}
    </div>
  );
}

export default LoadingSpinner;
