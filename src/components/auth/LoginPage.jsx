import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { signInAnon, signInWithEmail } from '../../services/auth';
import { Button } from '../common/Button';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('anon'); // 'anon' o 'email'

  const handleAnonLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await signInAnon();
      navigate('/tracker');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email y contraseña requeridos');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await signInWithEmail(email, password);
      navigate('/tracker');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="bg-blue-600 p-4 rounded-2xl">
            <Activity size={40} className="text-white" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl font-black text-white text-center mb-2 uppercase tracking-tight">
          DELEGADO
        </h1>
        <p className="text-slate-400 text-center mb-8">
          Gestor de partidos de fútbol sala
        </p>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/40 text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Mode selector */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setMode('anon')}
            className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-colors ${
              mode === 'anon'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Anónimo
          </button>
          <button
            onClick={() => setMode('email')}
            className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-colors ${
              mode === 'email'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Email
          </button>
        </div>

        {/* Forms */}
        {mode === 'anon' ? (
          <Button
            onClick={handleAnonLogin}
            disabled={loading}
            variant="primary"
            size="lg"
            className="w-full"
          >
            {loading ? 'Entrando...' : 'Entrar como anónimo'}
          </Button>
        ) : (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
            <Button
              type="submit"
              disabled={loading}
              variant="primary"
              size="lg"
              className="w-full"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        )}

        <p className="text-center text-slate-400 text-sm mt-6">
          v0.1.0 - Crea tu club y gestiona tus partidos
        </p>
      </div>
    </div>
  );
}
