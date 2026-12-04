/**
 * Skeleton Loader Components
 * Provides loading placeholders with shimmer effect
 */

function SkeletonLoader({ type = 'card', count = 1, className = '' }) {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <div className={`bg-coc-wood border-2 border-coc-gold rounded p-6 ${className}`}>
            <div className="flex items-center space-x-4 mb-4">
              <div className="skeleton-avatar" />
              <div className="flex-1">
                <div className="skeleton-title w-3/4" />
                <div className="skeleton-text w-1/2" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="skeleton-text" />
              <div className="skeleton-text" />
              <div className="skeleton-text w-5/6" />
            </div>
          </div>
        );

      case 'list-item':
        return (
          <div className={`flex items-center space-x-4 p-4 bg-coc-wood-dark rounded ${className}`}>
            <div className="skeleton w-12 h-12 rounded" />
            <div className="flex-1">
              <div className="skeleton h-4 w-3/4 mb-2" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          </div>
        );

      case 'table-row':
        return (
          <tr className={className}>
            <td className="px-4 py-3">
              <div className="skeleton h-4 w-32" />
            </td>
            <td className="px-4 py-3">
              <div className="skeleton h-4 w-24" />
            </td>
            <td className="px-4 py-3">
              <div className="skeleton h-4 w-16" />
            </td>
            <td className="px-4 py-3">
              <div className="skeleton h-4 w-20" />
            </td>
          </tr>
        );

      case 'stat-card':
        return (
          <div className={`bg-coc-wood border-2 border-coc-gold rounded p-6 ${className}`}>
            <div className="skeleton h-6 w-16 mb-2" />
            <div className="skeleton h-8 w-24 mb-2" />
            <div className="skeleton h-4 w-32" />
          </div>
        );

      case 'hero':
        return (
          <div className={`bg-coc-wood border-2 border-coc-gold rounded p-4 ${className}`}>
            <div className="skeleton h-32 w-full mb-3" />
            <div className="skeleton h-5 w-3/4 mx-auto mb-2" />
            <div className="skeleton h-4 w-1/2 mx-auto" />
          </div>
        );

      case 'player-card':
        return (
          <div className={`bg-coc-wood border-2 border-coc-gold rounded p-4 ${className}`}>
            <div className="flex items-center space-x-3 mb-3">
              <div className="skeleton-avatar" />
              <div className="flex-1">
                <div className="skeleton h-5 w-32 mb-2" />
                <div className="skeleton h-3 w-24" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="skeleton h-10" />
              <div className="skeleton h-10" />
            </div>
          </div>
        );

      case 'text':
        return (
          <div className={`space-y-2 ${className}`}>
            <div className="skeleton-text" />
            <div className="skeleton-text" />
            <div className="skeleton-text w-5/6" />
          </div>
        );

      case 'title':
        return <div className={`skeleton-title ${className}`} />;

      case 'avatar':
        return <div className={`skeleton-avatar ${className}`} />;

      default:
        return <div className={`skeleton h-24 ${className}`} />;
    }
  };

  return (
    <>
      {skeletons.map((index) => (
        <div key={index} className="loading-shimmer">
          {renderSkeleton()}
        </div>
      ))}
    </>
  );
}

// Specific skeleton layouts for common use cases
export function ClanCardSkeleton({ count = 3 }) {
  return <SkeletonLoader type="card" count={count} />;
}

export function PlayerCardSkeleton({ count = 6 }) {
  return <SkeletonLoader type="player-card" count={count} />;
}

export function StatCardSkeleton({ count = 4 }) {
  return <SkeletonLoader type="stat-card" count={count} />;
}

export function TableRowSkeleton({ count = 5 }) {
  return <SkeletonLoader type="table-row" count={count} />;
}

export function HeroSkeleton({ count = 4 }) {
  return <SkeletonLoader type="hero" count={count} />;
}

export function PageHeaderSkeleton() {
  return (
    <div className="bg-coc-wood border-b-4 border-coc-gold p-6 loading-shimmer">
      <div className="flex items-center space-x-4">
        <div className="skeleton w-16 h-16 rounded-full" />
        <div className="flex-1">
          <div className="skeleton h-10 w-64 mb-3" />
          <div className="skeleton h-5 w-96" />
        </div>
      </div>
    </div>
  );
}

export default SkeletonLoader;
