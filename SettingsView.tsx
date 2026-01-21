import React, { useState, useEffect } from 'react';
import { Save, UserCog, Lock, User } from 'lucide-react';
import { dataService } from '../services/dataService';
import { UserRole } from '../types';

interface SettingsViewProps {
  userRole: UserRole;
}

const SettingsView: React.FC<SettingsViewProps> = ({ userRole }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const profile = dataService.getProfile(userRole);
    setUsername(profile.username);
    setPassword(profile.password);
    setConfirmPassword(profile.password);
  }, [userRole]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!username.trim() || !password.trim()) {
      setMessage({ type: 'error', text: 'Sila isi semua ruangan.' });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Kata laluan tidak sepadan.' });
      return;
    }

    try {
      dataService.updateProfile(userRole, username.trim(), password.trim());
      setMessage({ type: 'success', text: 'Tetapan berjaya disimpan! Sila gunakan ID baru untuk log masuk seterusnya.' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Ralat menyimpan tetapan.' });
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-purple-100 p-2 rounded-lg text-purple-700">
            <UserCog size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Tetapan Akaun</h2>
            <p className="text-sm text-gray-500">Kemas kini maklumat log masuk anda</p>
          </div>
        </div>

        {message.text && (
          <div className={`p-4 mb-6 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">ID Pengguna Baru</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-all"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">ID ini akan digunakan untuk log masuk.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Kata Laluan Baru</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Sahkan Kata Laluan</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl shadow-md active:scale-[0.98] transition-all flex justify-center items-center gap-2"
            >
              <Save size={18} /> Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
      
      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-800">
        <strong>Nota Keselamatan:</strong> Sila pastikan anda mengingati ID dan Kata Laluan baharu anda. Jika anda terlupa, data aplikasi perlu diset semula (Clear Cache).
      </div>
    </div>
  );
};

export default SettingsView;