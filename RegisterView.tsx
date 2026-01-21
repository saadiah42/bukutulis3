import React, { useState } from 'react';
import { School, UserPlus, User, Lock, CheckCircle, ArrowLeft } from 'lucide-react';
import { UserRole } from '../types';
import { dataService } from '../services/dataService';

interface RegisterViewProps {
  onBackToLogin: () => void;
}

const RegisterView: React.FC<RegisterViewProps> = ({ onBackToLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: '',
    role: UserRole.TEACHER
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic Validation
    if (!formData.name || !formData.username || !formData.password) {
      setError('Sila isi semua maklumat.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Kata laluan tidak sepadan.');
      return;
    }

    if (formData.password.length < 4) {
      setError('Kata laluan mestilah sekurang-kurangnya 4 aksara.');
      return;
    }

    setLoading(true);

    // Simulate Network
    setTimeout(() => {
      const result = dataService.registerUser({
        name: formData.name,
        username: formData.username.trim(),
        password: formData.password,
        role: formData.role
      });

      setLoading(false);

      if (result.success) {
        setSuccess('Akaun berjaya didaftarkan! Mengalih ke halaman log masuk...');
        setTimeout(() => {
          onBackToLogin();
        }, 1500);
      } else {
        setError(result.message);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="mb-6 text-center animate-fade-in">
        <div className="bg-green-600 p-4 rounded-2xl text-white inline-block mb-4 shadow-lg shadow-green-200">
          <UserPlus size={40} />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900">Daftar Akaun Baru</h1>
        <p className="text-gray-500 mt-1">Sertai sistem e-Hantar Buku</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 w-full max-w-md animate-fade-in delay-75">
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-100 text-green-700 text-sm rounded-lg flex items-center gap-2">
            <CheckCircle size={16} /> {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Role Selection */}
          <div className="flex bg-gray-100 p-1 rounded-lg mb-4">
            <button
              type="button"
              onClick={() => setFormData({...formData, role: UserRole.TEACHER})}
              className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${
                formData.role === UserRole.TEACHER ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Guru
            </button>
            <button
              type="button"
              onClick={() => setFormData({...formData, role: UserRole.PARENT})}
              className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${
                formData.role === UserRole.PARENT ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Ibu Bapa
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Penuh</label>
            <input
              type="text"
              required
              className="w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-gray-50 focus:bg-white"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              placeholder="cth: Cikgu Ali"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ID Pengguna (Username)</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                required
                className="w-full pl-10 p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-gray-50 focus:bg-white"
                value={formData.username}
                onChange={e => setFormData({...formData, username: e.target.value})}
                placeholder="cth: cikguali"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kata Laluan</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="password"
                required
                className="w-full pl-10 p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-gray-50 focus:bg-white"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                placeholder="••••"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sahkan Kata Laluan</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="password"
                required
                className="w-full pl-10 p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-gray-50 focus:bg-white"
                value={formData.confirmPassword}
                onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                placeholder="••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-white font-bold shadow-md transition-all mt-4
              ${loading ? 'bg-green-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 active:scale-95'}
            `}
          >
            {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={onBackToLogin}
            className="text-sm text-gray-500 hover:text-gray-800 font-medium flex items-center justify-center gap-1 mx-auto"
          >
            <ArrowLeft size={14} /> Kembali ke Log Masuk
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterView;