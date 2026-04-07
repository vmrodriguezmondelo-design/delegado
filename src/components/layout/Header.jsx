import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, LogOut, Settings } from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';
import { logOut } from '../../services/auth';

export function Header({ title, onSettings }) {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useContext(ThemeContext);

  const handleLogout = async () => {
    await logOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 bg-slate-900 border-b border-slate-700 backdrop-blur-md z-40">
      <div className="flex justify-between items-center p-4 max-w-7xl mx-auto">
        <h1 className="text-xl font-bold text-white uppercase tracking-tight">
          {title || 'DELEGADO'}
        </h1>
        <div className="flex gap-2">
          {onSettings && (
            <button
              onClick={onSettings}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
              title="Ajustes"
            >
              <Settings size={18} />
            </button>
          )}
          <button
            onClick={toggleTheme}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
            title="Tema"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
            title="Salir"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
