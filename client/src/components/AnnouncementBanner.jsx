import { Info, AlertTriangle, CheckCircle, XCircle, Calendar } from 'lucide-react';
import { formatDate } from '../utils/formatters';

function AnnouncementBanner({ announcement, onClose }) {
  const { title, description, type, publishedAt, metadata } = announcement;

  const getTypeConfig = () => {
    const configs = {
      info: {
        icon: Info,
        bgColor: 'bg-blue-900 bg-opacity-30',
        borderColor: 'border-blue-500',
        iconColor: 'text-blue-400',
      },
      warning: {
        icon: AlertTriangle,
        bgColor: 'bg-yellow-900 bg-opacity-30',
        borderColor: 'border-yellow-500',
        iconColor: 'text-yellow-400',
      },
      success: {
        icon: CheckCircle,
        bgColor: 'bg-green-900 bg-opacity-30',
        borderColor: 'border-green-500',
        iconColor: 'text-green-400',
      },
      error: {
        icon: XCircle,
        bgColor: 'bg-red-900 bg-opacity-30',
        borderColor: 'border-red-500',
        iconColor: 'text-red-400',
      },
      event: {
        icon: Calendar,
        bgColor: 'bg-purple-900 bg-opacity-30',
        borderColor: 'border-purple-500',
        iconColor: 'text-purple-400',
      },
    };
    return configs[type] || configs.info;
  };

  const config = getTypeConfig();
  const Icon = config.icon;

  return (
    <div className={`${config.bgColor} border-l-4 ${config.borderColor} p-4 rounded-lg shadow-coc mb-4`}>
      <div className="flex items-start space-x-3">
        <Icon className={`w-6 h-6 ${config.iconColor} flex-shrink-0 mt-1`} />
        
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-coc-gold mb-1">{title}</h3>
              <p className="text-coc-cream text-sm mb-2">{description}</p>
              {publishedAt && (
                <p className="text-xs text-gray-400">
                  {formatDate(publishedAt)}
                </p>
              )}
            </div>
            
            {onClose && (
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-coc-cream ml-4"
              >
                ×
              </button>
            )}
          </div>
          
          {metadata?.link && (
            <a
              href={metadata.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-coc-gold hover:underline text-sm mt-2 inline-block"
            >
              {metadata.linkText || 'Learn more →'}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnnouncementBanner;
