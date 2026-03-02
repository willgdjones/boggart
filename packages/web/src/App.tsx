import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './hooks/useAuth';
import { api } from './api/client';
import { ShaderBackground } from './components/ShaderBackground';
import { LoginPage } from './pages/LoginPage';
import { IngestPage } from './pages/IngestPage';
import { ProfilePage } from './pages/ProfilePage';
import { GeneratePage } from './pages/GeneratePage';
import { ResultsPage } from './pages/ResultsPage';

type Page = 'ingest' | 'profile' | 'generate' | 'results';

function getPageFromPath(): Page {
  const path = window.location.pathname;
  if (path === '/profile') return 'profile';
  if (path === '/generate') return 'generate';
  if (path === '/results') return 'results';
  return 'ingest';
}

function usePageRouter() {
  const [page, setPageState] = useState<Page>(getPageFromPath);

  useEffect(() => {
    const handlePop = () => setPageState(getPageFromPath());
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = useCallback((p: Page) => {
    const path = p === 'ingest' ? '/' : `/${p}`;
    window.history.pushState(null, '', path);
    setPageState(p);
  }, []);

  return { page, navigate };
}

export default function App() {
  const { user, loading, login, logout } = useAuth();
  const { page, navigate } = usePageRouter();

  // On mount, check if profile exists — route intelligently
  useEffect(() => {
    if (!user) return;
    const currentPage = getPageFromPath();

    // If on results page, stay there (show cached content)
    if (currentPage === 'results') return;

    // If on generate page, check for existing content first
    if (currentPage === 'generate') {
      api.generate.content()
        .then((res) => {
          if (res?.content?.length > 0) {
            // Already have content, go to results instead of regenerating
            navigate('results');
          }
          // Otherwise stay on generate page and let it run
        })
        .catch(() => {});
      return;
    }

    // If on ingest, check for existing profile
    if (currentPage === 'ingest') {
      api.profile.get()
        .then((res) => {
          if (res?.profile?.identity) {
            // Check if content exists too
            api.generate.content()
              .then((contentRes) => {
                if (contentRes?.content?.length > 0) {
                  navigate('results');
                } else {
                  navigate('profile');
                }
              })
              .catch(() => navigate('profile'));
          }
        })
        .catch(() => {});
    }
  }, [user, navigate]);

  if (loading) {
    return (
      <>
        <ShaderBackground />
        <div className="overlay">
          <div className="view view-active view-loading">
            <div className="loading-container">
              <img src="/boggart-logo.png" alt="" className="loading-ghost" />
              <p style={{ color: 'rgba(255,255,255,0.5)', fontWeight: 300, letterSpacing: '0.04em' }}>
                Loading...
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <ShaderBackground />
        <div className="overlay">
          <LoginPage onLogin={login} />
        </div>
      </>
    );
  }

  return (
    <>
      <ShaderBackground />
      <div className="overlay">
        {/* Nav bar */}
        <nav className="nav-bar">
          <div className="logo">
            <img src="/boggart-logo.png" alt="Boggart" className="logo-icon-sm" />
            <span className="logo-text-sm">Boggart</span>
          </div>

          <div style={{ flex: 1 }} />

          <div className="nav-user">
            {user.picture && (
              <img src={user.picture} alt="" className="nav-user-avatar" />
            )}
            <span className="nav-user-name">{user.name}</span>
            <button onClick={async () => { await api.auth.deleteData(); window.location.reload(); }} className="nav-logout" style={{ color: 'rgba(244,67,54,0.8)' }}>
              Delete my data
            </button>
            <button onClick={logout} className="nav-logout">
              Logout
            </button>
          </div>
        </nav>

        {/* Page content */}
        <div className="view-active">
          {page === 'ingest' && <IngestPage onComplete={() => navigate('profile')} />}
          {page === 'profile' && <ProfilePage onContinue={() => navigate('generate')} />}
          {page === 'generate' && <GeneratePage onComplete={() => navigate('results')} />}
          {page === 'results' && <ResultsPage onRegenerate={() => navigate('generate')} />}
        </div>
      </div>
    </>
  );
}
