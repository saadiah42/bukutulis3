import React, { useState } from 'react';
import { School, LogIn, User, Lock, UserPlus } from 'lucide-react';
import { UserRole, UserProfile } from '../types';
import { dataService } from '../services/dataService';

interface LoginViewProps {
  onLoginSuccess: (user: UserProfile) => void;
  onRegisterClick: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess, onRegisterClick }) => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate network delay
    setTimeout(() => {
      const authUser = dataService.authenticate(userId.trim(), password.trim());

      if (authUser) {
        onLoginSuccess(authUser);
      } else {
        setError('ID Pengguna atau Kata Laluan tidak sah.');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center animate-fade-in">
        <div className="bg-blue-600 p-4 rounded-2xl text-white inline-block mb-4 shadow-lg shadow-blue-200">
          <School size={48} />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">e-Hantar</h1>
        <p className="text-gray-500 mt-2">Sistem Sekolah Pintar</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 w-full max-w-md animate-fade-in delay-100">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">Log Masuk</h2>
          <p className="text-sm text-gray-500">Sila masukkan ID dan kata laluan anda.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">ID Pengguna</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white"
                placeholder="Masukkan ID..."
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Kata Laluan</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white"
                placeholder="••••"
                required
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold shadow-md transition-all
                ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98] hover:shadow-lg'}
              `}
            >
              {loading ? 'Memproses...' : (
                <>
                  <LogIn size={20} /> Masuk Sistem
                </>
              )}
            </button>
          </div>
        </form>
        
        <div className="mt-6 pt-4 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-600 mb-3">Belum mempunyai akaun?</p>
            <button
                onClick={onRegisterClick}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-green-500 text-green-600 font-bold hover:bg-green-50 transition-colors flex items-center justify-center gap-2"
            >
                <UserPlus size={18} /> Daftar Akaun Baru
            </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-2">Login Demo</p>
          <div className="flex justify-center gap-2 text-xs text-gray-500">
            <span>Guru: cikgu / 1234</span>
            <span>|</span>
            <span>Ibu Bapa: ibu / 1234</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;