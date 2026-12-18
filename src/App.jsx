import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';

import { Link as LinkIcon } from 'lucide-react';

import { LanguageProvider, useLanguage } from './LanguageContext';

// Loading Spinner shown while Firebase resolves auth state
function LoadingScreen() {
  const { t } = useLanguage();
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '1.5rem',
      background: '#060611',
      color: '#a855f7',
    }}>
      <div className="pulse" style={{ color: '#a855f7' }}>
        <LinkIcon size={64} />
      </div>
      <div style={{
        background: 'linear-gradient(135deg, #a855f7, #38bdf8)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        fontSize: '1.5rem',
        fontWeight: 800,
      }}>
        {t.siteName}
      </div>
      <div>
        <span className="neon-dot" />
        <span className="neon-dot" />
        <span className="neon-dot" />
      </div>
    </div>
  );
}

function MainContent() {
  const [user, setUser] = useState(undefined); // undefined = loading

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u ?? null));
    return () => unsub();
  }, []);

  if (user === undefined) return <LoadingScreen />;
  if (!user) return <LoginPage />;
  return <Dashboard user={user} />;
}

export default function App() {
  return <MainContent />;
}
