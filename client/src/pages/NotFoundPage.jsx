import { Link } from 'react-router-dom';
import { Shield, Home, Search } from 'lucide-react';

function NotFoundPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background:
          "linear-gradient(180deg, rgba(43,29,12,.82), rgba(18,12,6,.9)), url('/assets/backgrounds/notfoundpage.jpg') center / cover fixed no-repeat",
      }}
    >
      <div className="max-w-2xl w-full text-center">
        {/* 404 Icon */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <Shield className="w-32 h-32 text-coc-gold opacity-20" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl font-bold text-coc-gold">404</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        <div className="bg-coc-wood border-4 border-coc-gold rounded-lg p-8 mb-8">
          <h1 className="text-4xl font-bold text-coc-gold mb-4">
            Page Not Found
          </h1>
          <p className="text-xl text-coc-cream mb-6">
            The page you're looking for has been raided by goblins! 
            It seems to have disappeared from our village.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/" 
              className="coc-btn bg-coc-gold hover:bg-coc-gold-dark text-coc-brown-dark font-semibold flex items-center justify-center space-x-2"
            >
              <Home size={20} />
              <span>Return Home</span>
            </Link>
            <Link 
              to="/clans" 
              className="coc-btn bg-coc-stone hover:bg-coc-stone-light text-coc-cream font-semibold flex items-center justify-center space-x-2"
            >
              <Search size={20} />
              <span>Browse Clans</span>
            </Link>
          </div>
        </div>

        {/* Quick Links */}
        <div className="text-coc-cream">
          <p className="mb-4">Or try these popular pages:</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/" className="text-coc-gold hover:text-coc-gold-light transition-colors">
              Home
            </Link>
            <span className="text-coc-wood-light">•</span>
            <Link to="/clans" className="text-coc-gold hover:text-coc-gold-light transition-colors">
              Clans
            </Link>
            <span className="text-coc-wood-light">•</span>
            <Link to="/leaderboards" className="text-coc-gold hover:text-coc-gold-light transition-colors">
              Leaderboards
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
