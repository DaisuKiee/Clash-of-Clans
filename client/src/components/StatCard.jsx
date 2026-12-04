import { formatNumber, formatCompactNumber } from '../utils/formatters';

function StatCard({ title, value, icon: Icon, iconColor = 'text-coc-gold', compact = false }) {
  const displayValue = typeof value === 'number' 
    ? (compact ? formatCompactNumber(value) : formatNumber(value))
    : value;

  return (
    <div className="coc-panel bg-coc-brown-dark">
      <div className="flex items-center space-x-3">
        {Icon && (
          <div className={`${iconColor} flex-shrink-0`}>
            {typeof Icon === 'string' ? (
              <span className="text-3xl" role="img" aria-label={title}>{Icon}</span>
            ) : (
              <Icon className="w-8 h-8" />
            )}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
            {title}
          </p>
          <p className="text-2xl font-bold text-coc-gold truncate">
            {displayValue}
          </p>
        </div>
      </div>
    </div>
  );
}

export default StatCard;
