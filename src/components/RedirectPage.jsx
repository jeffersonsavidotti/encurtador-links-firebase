import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  collection, query, where, getDocs,
  updateDoc, doc, increment
} from 'firebase/firestore';
import { 
  Link as LinkIcon, 
  ShieldAlert, 
  Home 
} from 'lucide-react';
import { db } from '../firebase';
import FloatingLinks from './FloatingLinks';
import { useLanguage, LanguageSwitcher } from '../LanguageContext';

export default function RedirectPage() {
  const { shortCode } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // 'loading' | 'notfound'
  const { t } = useLanguage();

  useEffect(() => {
    const resolve = async () => {
      try {
        const q = query(
          collection(db, 'links'),
          where('shortCode', '==', shortCode)
        );
        const snap = await getDocs(q);

        if (snap.empty) {
          setStatus('notfound');
          return;
        }

        const linkDoc = snap.docs[0];
        const { originalUrl } = linkDoc.data();

        // Increment click counter (non-blocking)
        updateDoc(doc(db, 'links', linkDoc.id), {
          clicks: increment(1),
        }).catch(console.error);

        // Redirect
        window.location.href = originalUrl;
      } catch (err) {
        console.error(err);
        setStatus('notfound');
      }
    };

    resolve();
  }, [shortCode]);

  return (
    <>
      <FloatingLinks />
      <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 1000 }}>
        <LanguageSwitcher />
      </div>
      <div className="redirect-page">
        <div className="redirect-card">
          <div className="redirect-logo">
            <LinkIcon size={48} style={{ color: '#a855f7' }} />
          </div>
          <div className="redirect-title">{t.siteName}</div>

          {status === 'loading' ? (
            <>
              <div style={{ margin: '1.5rem 0' }}>
                <span className="neon-dot" />
                <span className="neon-dot" />
                <span className="neon-dot" />
              </div>
              <p className="redirect-sub">{t.redirecting}</p>
            </>
          ) : (
            <>
              <div style={{ margin: '1rem 0', color: '#f87171' }}>
                <ShieldAlert size={48} />
              </div>
              <p className="redirect-sub">{t.linkNotFound}</p>
              <button
                className="btn-primary"
                style={{ marginTop: '1.5rem', gap: '8px' }}
                onClick={() => navigate('/')}
              >
                <Home size={18} />
                {t.backToHome}
              </button>
            </>
          )}
        </div>
      </div>
      <footer className="dashboard-footer" style={{ borderTop: 'none', background: 'transparent' }}>
        <div>&copy; {new Date().getFullYear()} Systotti. {t.allRightsReserved}</div>
        <div className="footer-credits">{t.developedBy} Jefferson Savidotti</div>
      </footer>
    </>
  );
}
