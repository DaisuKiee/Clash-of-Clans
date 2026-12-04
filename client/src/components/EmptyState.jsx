/**
 * Empty State Component
 * Displays friendly empty states with optional actions
 */

import { Shield, Users, Trophy, Search, AlertCircle, Inbox } from 'lucide-react';

function EmptyState({ 
  icon: CustomIcon, 
  iconType = 'default',
  title = 'No data available', 
  message = 'There is nothing to display at the moment.',
  action,
  actionLabel = 'Take Action',
  className = ''
}) {
  // Icon mapping
  const iconMap = {
    default: Inbox,
    clans: Shield,
    players: Users,
    trophies: Trophy,
    search: Search,
    error: AlertCircle,
  };

  const Icon = CustomIcon || iconMap[iconType] || iconMap.default;

  return (
    <div className={`empty-state ${className}`}>
      <Icon className="empty-state-icon" />
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-message">{message}</p>
      {action && (
        <button
          onClick={action}
          className="mt-6 coc-btn bg-coc-gold hover:bg-coc-gold-dark text-coc-brown-dark font-semibold"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
