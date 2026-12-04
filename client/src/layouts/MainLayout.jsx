import { Outlet } from 'react-router-dom';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';

function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-coc-brown-dark">
      {/* Skip to main content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      <Navigation />
      
      <main id="main-content" className="flex-grow" role="main">
        <Outlet />
      </main>
      
      <Footer />
    </div>
  );
}

export default MainLayout;
