import { useState, useEffect, useRef } from 'react';
import { signOut } from 'firebase/auth';
import {
  collection, addDoc, deleteDoc, doc, onSnapshot,
  query, where, orderBy, serverTimestamp
} from 'firebase/firestore';
import { 
  Link as LinkIcon, 
  Scissors, 
  MousePointer2, 
  Calendar, 
  Globe, 
  Copy, 
  Trash2, 
  User, 
  LogOut, 
  Paperclip, 
  Sparkles, 
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { auth, db } from '../firebase';
import FloatingLinks from './FloatingLinks';

// ─── Helpers ───
const generateCode = () => Math.random().toString(36).slice(2, 8);

const formatDate = (ts) => {
  if (!ts) return '—';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
};

// ─── AdSense Component ───
function AdSlot() {
  useEffect(() => {
    try {
      if (!document.getElementById('adsense-script')) {
        const script = document.createElement('script');
        script.id = 'adsense-script';
        script.async = true;
        script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2079085615513285";
        script.crossOrigin = "anonymous";
        document.head.appendChild(script);
      }
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error("AdSense error:", e);
    }
  }, []);

  return (
    <div className="ad-container-pro">
      <div className="ad-header">
        <Sparkles size={14} className="ad-indicator" />
        <span className="ad-label">Espaço Patrocinado</span>
      </div>
      <div className="ad-content-wrapper">
        <ins className="adsbygoogle"
             style={{ display: 'block' }}
             data-ad-client="ca-pub-2079085615513285"
             data-ad-slot="auto"
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
      </div>
    </div>
  );
}

// ─── Toast Component ───
function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className="toast"><RefreshCw size={16} className="spin" /> {message}</div>;
}

// ─── Link Card Component ───
function LinkCard({ link, onDelete, onCopy, baseUrl }) {
  const shortUrl = `${baseUrl}/r/${link.shortCode}`;

  return (
    <div className="link-card" id={`link-card-${link.id}`}>
      <div className="link-card-info">
        <div className="link-original" title={link.originalUrl}>
          <Globe size={14} style={{ marginRight: '6px', opacity: 0.7 }} />
          {link.originalUrl}
        </div>
        <div className="link-short">
          <LinkIcon size={16} style={{ marginRight: '8px' }} />
          <a href={shortUrl} target="_blank" rel="noreferrer">{shortUrl}</a>
        </div>
        <div className="link-meta">
          <span className="link-stat">
            <MousePointer2 size={14} /> 
            <span className="click-count">{link.clicks ?? 0}</span>&nbsp;clique{(link.clicks ?? 0) !== 1 ? 's' : ''}
          </span>
          <span className="link-stat">
            <Calendar size={14} /> {formatDate(link.createdAt)}
          </span>
        </div>
      </div>
      <div className="link-card-actions">
        <button
          className="btn-icon"
          title="Copiar link curto"
          id={`btn-copy-${link.id}`}
          onClick={() => onCopy(shortUrl)}
        >
          <Copy size={18} />
        </button>
        <button
          className="btn-icon delete"
          title="Excluir link"
          id={`btn-delete-${link.id}`}
          onClick={() => onDelete(link.id)}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───
export default function Dashboard({ user }) {
  const [urlInput, setUrlInput] = useState('');
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const inputRef = useRef(null);

  const baseUrl = window.location.origin;
  const totalClicks = links.reduce((sum, l) => sum + (l.clicks ?? 0), 0);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'links'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setLinks(data);
    });
    return () => unsub();
  }, [user]);

  const handleShorten = async (e) => {
    e.preventDefault();
    setError('');
    let url = urlInput.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    try { new URL(url); } catch {
      setError('URL inválida. Verifique e tente novamente.');
      return;
    }

    setLoading(true);
    try {
      const shortCode = generateCode();
      await addDoc(collection(db, 'links'), {
        originalUrl: url,
        shortCode,
        userId: user.uid,
        clicks: 0,
        createdAt: serverTimestamp(),
      });
      setUrlInput('');
      setToast('Link encurtado com sucesso!');
      inputRef.current?.focus();
    } catch (err) {
      setError('Erro ao encurtar. Tente novamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir este link permanentemente?')) return;
    try {
      await deleteDoc(doc(db, 'links', id));
      setToast('Link excluído.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url).then(() => setToast('Link copiado!'));
  };

  const handleLogout = () => signOut(auth);

  return (
    <>
      <FloatingLinks />
      <div className="dashboard">
        <header className="dashboard-header">
          <div className="header-brand">
            <LinkIcon size={32} className="header-logo" style={{ color: '#a855f7' }} />
            <div>
              <div className="header-title">Encurta.link</div>
              <div className="header-subtitle">SENAI Sumaré</div>
            </div>
          </div>

          <div className="header-right">
            <div className="stats-badge" id="stats-total-clicks">
              <MousePointer2 size={14} /> {totalClicks} {totalClicks === 1 ? 'clique' : 'cliques'} no total
            </div>
            <span className="user-email" title={user.email}>
              <User size={14} style={{ marginRight: '6px' }} /> {user.email}
            </span>
            <button
              id="btn-logout"
              className="btn-logout"
              onClick={handleLogout}
            >
              <LogOut size={16} /> Sair
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="shortener-box">
            <div className="shortener-title">
              <Scissors size={18} /> Cole sua URL longa aqui
            </div>
            <form onSubmit={handleShorten} className="shortener-row">
              <input
                id="url-input"
                ref={inputRef}
                className="url-input"
                type="text"
                placeholder="https://exemplo.com/link-muito-longo-que-precisa-ser-encurtado..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
                autoFocus
              />
              <button
                id="btn-shorten"
                className="btn-shorten"
                type="submit"
                disabled={loading || !urlInput.trim()}
              >
                {loading ? <RefreshCw size={18} className="spin" /> : <LinkIcon size={18} />}
                {loading ? 'Encurtando...' : 'Encurtar'}
              </button>
            </form>
            {error && <div className="error-msg" style={{ marginTop: '1rem', marginBottom: 0 }}>
              <AlertCircle size={16} style={{ marginRight: '8px' }} /> {error}
            </div>}
          </div>

          <div className="ad-wrapper-clean">
            <AdSlot />
          </div>

          <div className="links-section-title">
            <Paperclip size={18} /> Seus Links
            <span className="links-count-badge">{links.length}</span>
          </div>

          {links.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><LinkIcon size={48} /></div>
              <div className="empty-title">Nenhum link ainda</div>
              <div>Cole uma URL acima e clique em <strong>Encurtar</strong></div>
            </div>
          ) : (
            <div className="links-grid">
              {links.map(link => (
                <LinkCard
                  key={link.id}
                  link={link}
                  onDelete={handleDelete}
                  onCopy={handleCopy}
                  baseUrl={baseUrl}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </>
  );
}
