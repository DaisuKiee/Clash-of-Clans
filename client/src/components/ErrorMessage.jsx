import { AlertCircle } from 'lucide-react';

function ErrorMessage({ message, onRetry }) {
  return (
    <div className="coc-panel bg-coc-red-danger bg-opacity-20 border-coc-red-danger">
      <div className="flex items-start space-x-3">
        <AlertCircle className="w-6 h-6 text-coc-red-danger flex-shrink-0 mt-1" />
        <div className="flex-1">
          <h3 className="font-bold text-coc-red-danger mb-1">Error</h3>
          <p className="text-coc-cream">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 coc-btn-secondary text-sm"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ErrorMessage;
