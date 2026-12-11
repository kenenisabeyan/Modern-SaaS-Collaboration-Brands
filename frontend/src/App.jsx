import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import Dashboard from './components/Dashboard';
import { roomIdFromPathname, viewFromPathname, pathForView } from './routeUtils.js';
import { syncDocumentSeo } from './utils/seo.js';
import { AnimatePresence } from 'framer-motion';
import PageTransition from './components/ui/PageTransition';
import ParticleBackground from './components/ui/ParticleBackground';
import Header from './components/ui/Header';
import Footer from './components/ui/Footer';
import ScrollEnhancer from './components/ui/ScrollEnhancer';

const About = lazy(() => import('./components/About'));
const Auth = lazy(() => import('./components/Auth'));
const MeetingRoom = lazy(() => import('./components/MeetingRoom'));
const Features = lazy(() => import('./components/Features'));
const Pricing = lazy(() => import('./components/Pricing'));
const UserDashboard = lazy(() => import('./components/UserDashboard'));
const UserProfile = lazy(() => import('./components/UserProfile'));
const UserSettings = lazy(() => import('./components/UserSettings'));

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
      currentView: 'meeting',
    };
  }

  const parsedView = viewFromPathname(window.location.pathname);
  if (['user-dashboard', 'profile', 'settings'].includes(parsedView) && !authed) {
    return {
      currentRoomId: '',
      currentView: 'auth',
    };
  }

  return {
    currentRoomId: '',
    currentView: parsedView,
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
    syncDocumentSeo({ currentView, currentRoomId });
  }, [currentView, currentRoomId]);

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

  const setCurrentView = (nextView) => {
    const authed = Boolean(localStorage.getItem('token'));
    const resolvedView =
      ['user-dashboard', 'profile', 'settings'].includes(nextView) && !authed ? 'auth' : nextView;
    setRouteState((prev) => ({
      currentRoomId: resolvedView === 'auth' ? prev.currentRoomId : '',
      currentView: resolvedView,
    }));
    if (typeof window !== 'undefined') {
      const targetPath = pathForView(resolvedView);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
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
    const authed = Boolean(localStorage.getItem('token'));
    setRouteState({ currentRoomId: '', currentView: authed ? 'user-dashboard' : 'dashboard' });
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
      if (typeof window !== 'undefined') {
        const targetPath = pathForView(nextView);
        if (window.location.pathname !== targetPath) {
          window.history.pushState({}, '', targetPath);
        }
      }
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
      {showHeaderFooter && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#1E2761] focus:text-white focus:font-bold focus:text-xs focus:shadow-lg"
        >
          Skip to main content
        </a>
      )}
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
          <Suspense
            fallback={
              <div className={`min-h-screen flex items-center justify-center ${isDashboardMode ? 'bg-[#F5F7FA]' : 'bg-[#FEFEFE]'} text-[#1E2761]`}>
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-9 h-9 rounded-full border-2 border-[#1E2761]/20 border-t-[#FF5A36] animate-spin" />
                  <span className="text-xs font-bold tracking-wider uppercase text-slate-500">Loading workspace...</span>
                </div>
              </div>
            }
          >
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
            {currentView === 'meeting' && (
              <MeetingRoom onLeave={leaveRoom} onNavigate={setCurrentView} roomId={currentRoomId} notify={notify} />
            )}
          </Suspense>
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
