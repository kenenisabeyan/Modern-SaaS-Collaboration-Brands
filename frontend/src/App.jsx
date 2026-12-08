import { useState, useEffect, useCallback, useRef } from 'react';
import About from './components/About';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import MeetingRoom from './components/MeetingRoom';
import Features from './components/Features';
import Pricing from './components/Pricing';
import { roomIdFromPathname } from './routeUtils.js';
import { AnimatePresence } from 'framer-motion';
import PageTransition from './components/ui/PageTransition';
import ParticleBackground from './components/ui/ParticleBackground';
import Header from './components/ui/Header';
import Footer from './components/ui/Footer';
import UserDashboard from './components/UserDashboard';
import UserProfile from './components/UserProfile';
import UserSettings from './components/UserSettings';
import ScrollEnhancer from './components/ui/ScrollEnhancer';

function readRouteSnapshot() {
  if (typeof window !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('token');
    const urlUsername = urlParams.get('username');
    if (urlToken) {
      localStorage.setItem('token', urlToken);
      if (urlUsername) {
        localStorage.setItem('username', urlUsername);
      }
      window.history.replaceState({}, document.title, window.location.pathname);

      const roomId = roomIdFromPathname(window.location.pathname);
      if (roomId) {
        return {
          currentRoomId: roomId,
          currentView: 'meeting',
        };
      }
      return {
        currentRoomId: '',
        currentView: 'user-dashboard',
      };
    }
  }

  const roomId = roomIdFromPathname(window.location.pathname);
  const token = localStorage.getItem('token');
  const username = localStorage.getItem('username');
  const authed = Boolean(token && username);

  if (roomId) {
    return {
      currentRoomId: roomId,
      currentView: authed ? 'meeting' : 'auth',
    };
  }

  return {
    currentRoomId: '',
    currentView: 'dashboard', // Always show dashboard as landing page
  };
}

function App() {
  const [routeState, setRouteState] = useState(readRouteSnapshot);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const { currentView, currentRoomId } = routeState;
  
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(localStorage.getItem('token')));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView]);

  useEffect(() => {
    const syncAuth = () => setIsAuthenticated(Boolean(localStorage.getItem('token')));
    window.addEventListener('storage', syncAuth);
    return () => window.removeEventListener('storage', syncAuth);
  }, []);

  const handleAuthAction = () => {
    if (isAuthenticated) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      setIsAuthenticated(false);
      window.dispatchEvent(new CustomEvent('covideo-user-updated', { detail: { username: null } }));
      notify('success', 'Logged out successfully');
      setCurrentView('dashboard');
    } else {
      setCurrentView('auth');
    }
  };

  const setCurrentView = (currentView) => {
    setRouteState((prev) => ({ ...prev, currentView }));
    window.scrollTo(0, 0);
  };

  const syncRouteFromLocation = useCallback(() => {
    setRouteState(readRouteSnapshot());
  }, []);

  useEffect(() => {
    const onPop = () => syncRouteFromLocation();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [syncRouteFromLocation]);

  const navigateToRoom = (roomId) => {
    setRouteState({ currentRoomId: roomId, currentView: 'meeting' });
    window.history.pushState({}, '', `/meeting/${roomId}`);
  };

  const leaveRoom = () => {
    setRouteState({ currentRoomId: '', currentView: 'dashboard' });
    window.history.pushState({}, '', '/');
  };

  const handleAuthSuccess = (targetView) => {
    setIsAuthenticated(true);
    window.dispatchEvent(
      new CustomEvent('covideo-user-updated', { detail: { username: localStorage.getItem('username') } })
    );
    const roomId = roomIdFromPathname(window.location.pathname) || currentRoomId;
    if (roomId) {
      setRouteState({ currentRoomId: roomId, currentView: 'meeting' });
      window.history.pushState({}, '', `/meeting/${roomId}`);
    } else {
      const nextView = typeof targetView === 'string' && targetView && targetView !== 'dashboard' 
        ? targetView 
        : 'user-dashboard';
      setRouteState({ currentRoomId: '', currentView: nextView });
    }
  };

  const notify = useCallback((type, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const isDashboardMode = isAuthenticated && ['user-dashboard', 'profile', 'settings'].includes(currentView);
  const showHeaderFooter = currentView !== 'meeting';
  const showFooter = showHeaderFooter && !isDashboardMode;

  return (
    <div className={`min-h-screen flex flex-col font-sans relative overflow-x-hidden ${isDashboardMode ? 'bg-[#F5F7FA]' : 'bg-[#1E2761]'} text-[#1E2761]`}>
      <ParticleBackground />
      {showHeaderFooter && <ScrollEnhancer />}
      
      {showHeaderFooter && (
        <Header 
          currentView={currentView} 
          onNavigate={setCurrentView} 
          isAuthenticated={isAuthenticated} 
          handleAuthAction={handleAuthAction} 
        />
      )}

      <AnimatePresence mode="wait">
        <PageTransition key={currentView} currentKey={currentView}>
          {currentView === 'auth' && <Auth onNavigate={handleAuthSuccess} />}
          
          {currentView === 'dashboard' && (
            <Dashboard onNavigate={setCurrentView} onJoinRoom={navigateToRoom} notify={notify} />
          )}

          {currentView === 'user-dashboard' && (
            isAuthenticated ? (
              <UserDashboard onNavigate={setCurrentView} onJoinRoom={navigateToRoom} notify={notify} />
            ) : (
              <Auth onNavigate={handleAuthSuccess} />
            )
          )}

          {currentView === 'profile' && isAuthenticated && (
            <UserProfile onNavigate={setCurrentView} notify={notify} />
          )}

          {currentView === 'settings' && isAuthenticated && (
            <UserSettings onNavigate={setCurrentView} notify={notify} />
          )}
          
          {currentView === 'about' && <About onNavigate={setCurrentView} />}
          {currentView === 'features' && <Features onNavigate={setCurrentView} />}
          {currentView === 'how-it-works' && <Features onNavigate={setCurrentView} initialSection="how-it-works" />}
          {currentView === 'pricing' && <Pricing onNavigate={setCurrentView} notify={notify} />}
          {currentView === 'faq' && <Pricing onNavigate={setCurrentView} initialSection="faq" />}
          {currentView === 'contact' && <Pricing onNavigate={setCurrentView} initialSection="contact-solutions" />}
          {currentView === 'meeting' && <MeetingRoom onLeave={leaveRoom} roomId={currentRoomId} notify={notify} />}
        </PageTransition>
      </AnimatePresence>

      {showFooter && <Footer onNavigate={setCurrentView} />}

      {toast && (
        <div className="fixed top-4 left-1/2 z-[100] w-[min(calc(100vw-1.5rem),28rem)] -translate-x-1/2 px-2 sm:px-0">
          <div
            className={`rounded-2xl sm:rounded-full border px-4 py-3 text-xs sm:text-sm font-semibold shadow-xl backdrop-blur-md text-center break-words ${
              toast.type === 'error'
                ? 'border-[#FF5A36] bg-[#FF5A36] text-white shadow-[#FF5A36]/30'
                : 'border-[#1E2761] bg-[#1E2761] text-white shadow-[#1E2761]/25'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
