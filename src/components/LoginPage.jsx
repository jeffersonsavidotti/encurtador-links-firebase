import { useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
} from 'firebase/auth';
import { 
  Link as LinkIcon, 
  Rocket, 
  Sparkles, 
  RefreshCw, 
  AlertCircle 
} from 'lucide-react';
import { auth } from '../firebase';
import FloatingLinks from './FloatingLinks';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.65 32.16 29.19 35 24 35c-6.07 0-11-4.93-11-11s4.93-11 11-11c2.8 0 5.35 1.06 7.28 2.78l5.66-5.66C33.01 6.45 28.73 4 24 4 12.95 4 4 12.95 4 24s8.95 20 20 20 20-8.95 20-20c0-1.34-.14-2.65-.4-3.9z"/>
    <path fill="#FF3D00" d="m6.31 14.69 6.57 4.82C14.46 15.11 18.93 12 24 12c2.8 0 5.35 1.06 7.28 2.78l5.66-5.66C33.01 6.45 28.73 4 24 4 16.32 4 9.66 8.34 6.31 14.69z"/>
    <path fill="#4CAF50" d="M24 44c4.62 0 8.84-1.58 12.12-4.18l-5.6-4.73A11.86 11.86 0 0 1 24 36c-5.18 0-9.63-2.83-11.29-6.93l-6.52 5.02C9.52 39.56 16.23 44 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12.04 12.04 0 0 1-4.08 5.09l5.6 4.73C36.42 39.42 44 34 44 24c0-1.34-.14-2.65-.4-3.9z"/>
  </svg>
);

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const translateError = (code) => {
    const map = {
      'auth/invalid-email': 'E-mail inválido.',
      'auth/user-not-found': 'Usuário não encontrado.',
      'auth/wrong-password': 'Senha incorreta.',
      'auth/email-already-in-use': 'Este e-mail já está em uso.',
      'auth/weak-password': 'A senha deve ter no mínimo 6 caracteres.',
      'auth/invalid-credential': 'E-mail ou senha inválidos.',
      'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde.',
      'auth/popup-closed-by-user': 'Login com Google cancelado.',
    };
    return map[code] || 'Ocorreu um erro. Tente novamente.';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(translateError(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError(translateError(err.code));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <FloatingLinks />
      <div className="page-center">
        <div className="login-card">
          <div className="login-logo">
            <LinkIcon size={40} style={{ color: '#a855f7' }} />
          </div>

          <h1 className="login-title">Encurta.link</h1>
          <p className="login-subtitle">
            {mode === 'login'
              ? 'Entre para gerenciar seus links curtos'
              : 'Crie sua conta e comece a encurtar'}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">E-mail</label>
              <input
                id="auth-email"
                className="form-input"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Senha</label>
              <input
                id="auth-password"
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            {error && <div className="error-msg">
              <AlertCircle size={16} style={{ marginRight: '8px' }} /> {error}
            </div>}

            <button
              id="btn-auth-submit"
              className="btn-primary"
              type="submit"
              disabled={loading}
              style={{ marginTop: '0.25rem' }}
            >
              {loading ? <RefreshCw size={20} className="spin" /> : (mode === 'login' ? <Rocket size={20} /> : <Sparkles size={20} />)}
              {loading ? 'Aguarde...' : (mode === 'login' ? 'Entrar' : 'Criar Conta')}
            </button>
          </form>

          <div className="divider">ou</div>

          <button
            id="btn-google-login"
            className="btn-google"
            onClick={handleGoogle}
            disabled={googleLoading}
            type="button"
          >
            {googleLoading ? <RefreshCw size={20} className="spin" /> : <GoogleIcon />}
            {googleLoading ? 'Aguarde...' : 'Continuar com Google'}
          </button>

          <div className="auth-toggle">
            {mode === 'login' ? 'Não tem uma conta?' : 'Já tem uma conta?'}
            <button
              id="btn-toggle-mode"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              type="button"
            >
              {mode === 'login' ? 'Cadastre-se' : 'Fazer login'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
