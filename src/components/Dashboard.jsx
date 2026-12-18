import { useState, useEffect, useRef } from 'react';
import { signOut } from 'firebase/auth';
import {
  collection, addDoc, deleteDoc, doc, updateDoc, onSnapshot,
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
  AlertCircle,
  FolderPlus,
  Folder,
  Edit2,
  X
} from 'lucide-react';
import { auth, db } from '../firebase';
import FloatingLinks from './FloatingLinks';
import { useLanguage, LanguageSwitcher } from '../LanguageContext';
import InstallPWA from './InstallPWA';

// ─── Helpers ───
const generateCode = () => Math.random().toString(36).slice(2, 8);

const formatDate = (ts) => {
  if (!ts) return '—';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
};

// ─── AdSense Component ───
function AdSlot() {
  const { t } = useLanguage();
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
        <span className="ad-label">{t.sponsoredSpace}</span>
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
function LinkCard({ link, onDelete, onCopy, onEdit, baseUrl, collectionsData }) {
  const { t } = useLanguage();
  const shortUrl = `${baseUrl}/r/${link.shortCode}`;
  const coll = collectionsData.find(c => c.id === link.collectionId);

  return (
    <div className="link-card" id={`link-card-${link.id}`}>
      <div className="link-card-info">
        {link.name && <div className="link-name">{link.name}</div>}
        <div className="link-original" title={link.originalUrl}>
          <Globe size={14} style={{ marginRight: '6px', opacity: 0.7 }} />
          {link.originalUrl}
        </div>
        <div className="link-short">
          <LinkIcon size={16} style={{ marginRight: '8px' }} />
          <a href={shortUrl} target="_blank" rel="noreferrer">{shortUrl}</a>
          {coll && (
            <span className="collection-badge">
              <Folder size={12} style={{ marginRight: '4px' }} />
              {coll.name}
            </span>
          )}
        </div>
        <div className="link-meta">
          <span className="link-stat">
            <MousePointer2 size={14} /> 
            <span className="click-count">{link.clicks ?? 0}</span>&nbsp;
            {(link.clicks ?? 0) === 1 ? t.click : t.clicks}
          </span>
          <span className="link-stat">
            <Calendar size={14} /> {formatDate(link.createdAt)}
          </span>
        </div>
      </div>
      <div className="link-card-actions">
        <button
          className="btn-icon"
          title={t.editLink}
          onClick={() => onEdit(link)}
        >
          <Edit2 size={18} />
        </button>
        <button
          className="btn-icon"
          title={t.copyTooltip}
          id={`btn-copy-${link.id}`}
          onClick={() => onCopy(shortUrl)}
        >
          <Copy size={18} />
        </button>
        <button
          className="btn-icon delete"
          title={t.deleteTooltip}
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
  const { t } = useLanguage();
  
  // Data state
  const [links, setLinks] = useState([]);
  const [collectionsData, setCollectionsData] = useState([]);
  
  // Link creation state
  const [urlInput, setUrlInput] = useState('');
  const [linkNameInput, setLinkNameInput] = useState('');
  const [selectedCollectionInput, setSelectedCollectionInput] = useState('');
  
  // Filter state
  const [selectedCollectionFilter, setSelectedCollectionFilter] = useState(null);
  
  // Edit link state
  const [editingLink, setEditingLink] = useState(null);

  // Create collection state
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [collectionError, setCollectionError] = useState('');
  const [toast, setToast] = useState('');
  const inputRef = useRef(null);

  const baseUrl = window.location.origin;
  const totalClicks = links.reduce((sum, l) => sum + (l.clicks ?? 0), 0);
  
  const displayedLinks = selectedCollectionFilter 
    ? links.filter(l => l.collectionId === selectedCollectionFilter)
    : links;

  useEffect(() => {
    if (!user) return;
    const qLinks = query(
      collection(db, 'links'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubLinks = onSnapshot(qLinks, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setLinks(data);
    });

    const qCollections = query(
      collection(db, 'collections'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubCollections = onSnapshot(qCollections, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCollectionsData(data);
    });

    return () => {
      unsubLinks();
      unsubCollections();
    };
  }, [user]);

  const handleShorten = async (e) => {
    e.preventDefault();
    setError('');
    let url = urlInput.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    try { new URL(url); } catch {
      setError(t.invalidUrl);
      return;
    }

    setLoading(true);
    try {
      const shortCode = generateCode();
      const newLinkData = {
        originalUrl: url,
        shortCode,
        userId: user.uid,
        clicks: 0,
        createdAt: serverTimestamp(),
      };
      if (linkNameInput.trim()) newLinkData.name = linkNameInput.trim();
      if (selectedCollectionInput) newLinkData.collectionId = selectedCollectionInput;

      await addDoc(collection(db, 'links'), newLinkData);
      
      setUrlInput('');
      setLinkNameInput('');
      setSelectedCollectionInput('');
      setToast(t.shortenSuccess);
      inputRef.current?.focus();
    } catch (err) {
      setError(t.shortenError);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCollection = async (e) => {
    e.preventDefault();
    const name = newCollectionName.trim();
    if (!name) return;
    
    if (collectionsData.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      setCollectionError(t.collectionExistsError);
      return;
    }
    
    setCollectionError('');
    try {
      await addDoc(collection(db, 'collections'), {
        name,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewCollectionName('');
      setShowCreateCollection(false);
      setToast(t.collectionCreated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCollection = async (id) => {
    if (!window.confirm(t.confirmDeleteCollection)) return;
    try {
      await deleteDoc(doc(db, 'collections', id));
      if (selectedCollectionFilter === id) setSelectedCollectionFilter(null);
      setToast(t.collectionDeleted);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.confirmDelete)) return;
    try {
      await deleteDoc(doc(db, 'links', id));
      setToast(t.linkDeleted);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url).then(() => setToast(t.linkCopied));
  };
  
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingLink) return;
    try {
      const linkRef = doc(db, 'links', editingLink.id);
      await updateDoc(linkRef, {
        name: editingLink.name || '',
        collectionId: editingLink.collectionId || ''
      });
      setEditingLink(null);
      setToast(t.linkUpdated);
    } catch (err) {
      console.error(err);
    }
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
              <div className="header-title">{t.siteName}</div>
            </div>
          </div>

          <div className="header-right">
            <InstallPWA />
            <LanguageSwitcher />
            <div className="stats-badge" id="stats-total-clicks">
              <MousePointer2 size={14} /> {totalClicks} {totalClicks === 1 ? t.totalClick : t.totalClicks}
            </div>
            <span className="user-email" title={user.email}>
              <User size={14} style={{ marginRight: '6px' }} /> {user.email}
            </span>
            <button
              id="btn-logout"
              className="btn-logout"
              onClick={handleLogout}
            >
              <LogOut size={16} /> {t.logout}
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="shortener-box">
            <div className="shortener-title">
              <Scissors size={18} /> {t.shortenPlaceholder}
            </div>
            <form onSubmit={handleShorten} className="shortener-form">
              <div className="shortener-inputs-row">
                <input
                  id="url-input"
                  ref={inputRef}
                  className="url-input"
                  type="text"
                  placeholder={t.urlPlaceholder}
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
                  {loading ? t.shortening : t.shortenBtn}
                </button>
              </div>
              <div className="shortener-options-row">
                <input
                  className="form-input short"
                  type="text"
                  placeholder={t.linkNameOptional}
                  value={linkNameInput}
                  onChange={(e) => setLinkNameInput(e.target.value)}
                />
                <select
                  className="form-input short select-input"
                  value={selectedCollectionInput}
                  onChange={(e) => setSelectedCollectionInput(e.target.value)}
                >
                  <option value="">{t.selectCollection}...</option>
                  {collectionsData.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </form>
            {error && <div className="error-msg" style={{ marginTop: '1rem', marginBottom: 0 }}>
              <AlertCircle size={16} style={{ marginRight: '8px' }} /> {error}
            </div>}
          </div>

          <div className="ad-wrapper-clean">
            <AdSlot />
          </div>

          <div className="collections-filter">
            <div className="collections-header">
              <div className="links-section-title" style={{ marginBottom: 0 }}>
                <Folder size={18} /> {t.collection}
              </div>
              <button 
                className="btn-text-small"
                onClick={() => setShowCreateCollection(!showCreateCollection)}
              >
                <FolderPlus size={14} /> {t.newCollection}
              </button>
            </div>
            
            {showCreateCollection && (
              <form onSubmit={handleCreateCollection} className="create-collection-form" style={{ flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="form-input short"
                  placeholder={t.collectionNamePlaceholder}
                  value={newCollectionName}
                  onChange={(e) => {
                    setNewCollectionName(e.target.value);
                    setCollectionError('');
                  }}
                  required
                  autoFocus
                />
                <button type="submit" className="btn-primary small">{t.createCollection}</button>
                <button type="button" className="btn-icon" onClick={() => {
                  setShowCreateCollection(false);
                  setCollectionError('');
                }}>
                  <X size={16} />
                </button>
                {collectionError && <div className="error-msg" style={{ width: '100%', marginTop: '0.5rem' }}>
                  <AlertCircle size={14} style={{ marginRight: '6px' }} /> {collectionError}
                </div>}
              </form>
            )}

            <div className="collection-pills">
              <button
                className={`collection-pill ${selectedCollectionFilter === null ? 'active' : ''}`}
                onClick={() => setSelectedCollectionFilter(null)}
              >
                {t.allLinks}
              </button>
              {collectionsData.map(c => (
                <button
                  key={c.id}
                  className={`collection-pill ${selectedCollectionFilter === c.id ? 'active' : ''}`}
                  onClick={() => setSelectedCollectionFilter(c.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <span>{c.name}</span>
                  <div
                    className="collection-delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCollection(c.id);
                    }}
                    title={t.deleteCollection}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <X size={14} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="links-section-title" style={{ marginTop: '2rem' }}>
            <Paperclip size={18} /> {t.yourLinks}
            <span className="links-count-badge">{displayedLinks.length}</span>
          </div>

          {displayedLinks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><LinkIcon size={48} /></div>
              <div className="empty-title">{t.noLinks}</div>
              <div>{t.emptyStateText}</div>
            </div>
          ) : (
            <div className="links-grid">
              {displayedLinks.map(link => (
                <LinkCard
                  key={link.id}
                  link={link}
                  collectionsData={collectionsData}
                  onDelete={handleDelete}
                  onCopy={handleCopy}
                  onEdit={(linkObj) => setEditingLink(linkObj)}
                  baseUrl={baseUrl}
                />
              ))}
            </div>
          )}
        </main>

        <footer className="dashboard-footer">
          <div>&copy; {new Date().getFullYear()} Systotti. {t.allRightsReserved}</div>
          <div className="footer-credits">{t.developedBy} Jefferson Savidotti</div>
        </footer>
      </div>

      {/* Edit Link Modal */}
      {editingLink && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 className="modal-title">{t.editLink}</h3>
            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">{t.linkNameOptional}</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingLink.name || ''}
                  onChange={e => setEditingLink({...editingLink, name: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t.collection}</label>
                <select
                  className="form-input select-input"
                  value={editingLink.collectionId || ''}
                  onChange={e => setEditingLink({...editingLink, collectionId: e.target.value})}
                >
                  <option value="">{t.none}</option>
                  {collectionsData.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-logout" onClick={() => setEditingLink(null)}>
                  {t.cancel}
                </button>
                <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </>
  );
}
