import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ScanLine, 
  Users, 
  FileBarChart, 
  School,
  UserCircle,
  LogOut,
  Settings
} from 'lucide-react';

import ScannerView from './components/ScannerView';
import StudentManager from './components/StudentManager';
import Reports from './components/Reports';
import LoginView from './components/LoginView';
import RegisterView from './components/RegisterView';
import ChildSelectionView from './components/ClassSelectionView'; // Using the same file path but changed content
import SettingsView from './components/SettingsView';
import { UserRole, Student, Book, Submission, UserProfile } from './types';
import { dataService } from './services/dataService';

export function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'scan' | 'students' | 'reports' | 'settings'>('dashboard');
  
  // App State Data
  const [students, setStudents] = useState<Student[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [isChildSelectionComplete, setIsChildSelectionComplete] = useState(false);

  // Load Data
  const refreshData = () => {
    setStudents(dataService.getStudents());
    setBooks(dataService.getBooks());
    setRecentSubmissions(dataService.getSubmissions());
  };

  useEffect(() => {
    if (isLoggedIn) {
      refreshData();
    }
  }, [isLoggedIn]);
  
  // Re-implementing handleLogin to accept UserProfile
  const handleLoginSuccess = (user: UserProfile) => {
      setCurrentUser(user);
      setIsLoggedIn(true);
      setIsChildSelectionComplete(false); // Reset this to force check
      setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setIsChildSelectionComplete(false);
  };

  const navItems = [
    { id: 'dashboard', label: 'Utama', icon: LayoutDashboard, roles: [UserRole.TEACHER, UserRole.PARENT] },
    { id: 'scan', label: 'Imbas', icon: ScanLine, roles: [UserRole.TEACHER] },
    { id: 'students', label: 'Murid', icon: Users, roles: [UserRole.TEACHER] },
    { id: 'reports', label: 'Laporan', icon: FileBarChart, roles: [UserRole.TEACHER, UserRole.PARENT] },
    { id: 'settings', label: 'Tetapan', icon: Settings, roles: [UserRole.TEACHER, UserRole.PARENT] },
  ];

  // VIEW ROUTING LOGIC

  if (!isLoggedIn) {
    if (isRegistering) {
        return <RegisterView onBackToLogin={() => setIsRegistering(false)} />;
    }
    return <LoginView onLoginSuccess={handleLoginSuccess} onRegisterClick={() => setIsRegistering(true)} />;
  }

  // Check if Parent needs to select child
  if (currentUser?.role === UserRole.PARENT) {
      const hasChildren = currentUser.linkedStudentIds && currentUser.linkedStudentIds.length > 0;
      if (!hasChildren && !isChildSelectionComplete) {
          return (
            <ChildSelectionView 
                currentUser={currentUser} 
                onUpdateProfile={setCurrentUser}
                onComplete={() => setIsChildSelectionComplete(true)} 
            />
          );
      }
  }

  return (
    // Gunakan h-screen dan overflow-hidden untuk struktur seperti aplikasi natif
    <div className="h-screen w-full bg-gray-50 flex flex-col md:flex-row font-sans text-gray-900 overflow-hidden">
      
      {/* Sidebar (Desktop Only) */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-full z-10 shrink-0 print:hidden">
        <div className="p-6 border-b border-gray-100 flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <School size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">e-Hantar</h1>
            <p className="text-xs text-gray-500">Sistem Sekolah Pintar</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {currentUser && navItems.filter(item => item.roles.includes(currentUser.role)).map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
                ${currentView === item.id 
                  ? 'bg-blue-50 text-blue-700 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="bg-gray-50 p-3 rounded-lg mb-3">
            <div className="flex items-center gap-2 mb-2">
              <UserCircle size={16} className="text-gray-400" />
              <div>
                <p className="text-xs font-semibold text-gray-700">
                    {currentUser?.name}
                </p>
                <p className="text-[10px] text-gray-500 capitalize">{currentUser?.role === UserRole.TEACHER ? 'Guru' : 'Ibu Bapa'}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-xs text-red-600 bg-red-50 hover:bg-red-100 py-2 rounded-md transition-colors"
            >
              <LogOut size={14} /> Log Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area (Scrollable) */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* Mobile Header (Top Bar) */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center shrink-0 md:hidden z-20 shadow-sm sticky top-0 print:hidden">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded text-white">
              <School size={18} />
            </div>
            <h1 className="font-bold text-gray-800 text-lg">e-Hantar</h1>
          </div>
          
          <button 
            onClick={handleLogout}
            className="text-gray-500 hover:text-red-600 p-2"
          >
            <LogOut size={20} />
          </button>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 md:pb-8 no-scrollbar bg-gray-50 print:p-0 print:bg-white print:overflow-visible">
          
          {/* Page Title (Hidden on Mobile Dashboard to save space, visible elsewhere) */}
          <div className="mb-6 md:mb-8 print:hidden">
             <h2 className="text-xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
               {navItems.find(i => i.id === currentView)?.label}
             </h2>
             <p className="text-gray-500 text-sm mt-1">
               {currentView === 'dashboard' ? 'Ringkasan aktiviti.' : ''}
               {currentView === 'scan' ? 'Imbas kod QR pada buku.' : ''}
               {currentView === 'students' ? 'Senarai nama & cetakan QR.' : ''}
               {currentView === 'settings' ? 'Ubah kata laluan dan ID.' : ''}
             </p>
          </div>

          <div className="animate-fade-in max-w-4xl mx-auto w-full print:max-w-none">
            {currentView === 'dashboard' && (
              <div className="space-y-6">
                {/* Stats Cards - Grid optimized for mobile */}
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                    <p className="text-xs text-gray-500 font-semibold uppercase">
                        {currentUser?.role === UserRole.PARENT ? 'Anak' : 'Murid'}
                    </p>
                    <p className="text-3xl font-bold text-gray-800">
                        {currentUser?.role === UserRole.PARENT 
                            ? (currentUser.linkedStudentIds?.length || 0)
                            : students.length}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Buku</p>
                    <p className="text-3xl font-bold text-blue-600">{books.length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Hantar Hari Ini</p>
                    <p className="text-3xl font-bold text-green-600">
                      {recentSubmissions.filter(s => new Date(s.timestamp).toDateString() === new Date().toDateString()).length}
                    </p>
                  </div>
                   <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Kelas</p>
                    <p className="text-3xl font-bold text-purple-600">3</p>
                  </div>
                </div>

                {/* Mobile Call to Action */}
                {currentUser?.role === UserRole.TEACHER && (
                  <div className="bg-blue-600 rounded-xl p-5 text-white shadow-lg active:scale-[0.98] transition-transform">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-lg">Mula Imbas</h3>
                      <ScanLine className="opacity-80" />
                    </div>
                    <p className="text-blue-100 text-sm mb-4">Rekod penghantaran buku dengan pantas.</p>
                    <button 
                      onClick={() => setCurrentView('scan')}
                      className="w-full py-3 bg-white text-blue-700 rounded-lg font-bold text-sm shadow-sm"
                    >
                      Buka Kamera
                    </button>
                  </div>
                )}
                
                {currentUser && (
                    <Reports 
                        userRole={currentUser.role} 
                        linkedStudentIds={currentUser.linkedStudentIds} 
                    />
                )}
              </div>
            )}

            {currentView === 'scan' && currentUser && (
              <div className="h-full flex flex-col justify-center">
                <ScannerView userRole={currentUser.role} onScanSuccess={refreshData} />
              </div>
            )}

            {currentView === 'students' && (
              <StudentManager students={students} books={books} refreshData={refreshData} />
            )}

            {currentView === 'reports' && currentUser && (
              <Reports 
                userRole={currentUser.role} 
                linkedStudentIds={currentUser.linkedStudentIds} 
              />
            )}

            {currentView === 'settings' && currentUser && (
              <SettingsView userRole={currentUser.role} />
            )}
            
            {/* Extra padding at bottom for mobile scrolling clearing nav bar */}
            <div className="h-28 md:hidden print:hidden"></div>
          </div>
        </main>

        {/* Bottom Navigation Bar (Mobile Only) */}
        <nav className="md:hidden fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around items-center px-2 py-2 pb-safe z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] print:hidden">
          {currentUser && navItems.filter(item => item.roles.includes(currentUser.role)).map(item => {
             const isActive = currentView === item.id;
             return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-lg transition-all active:scale-95
                  ${isActive ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}
                `}
              >
                <div className={`p-1 rounded-full mb-0.5 transition-all ${isActive ? 'bg-blue-50' : 'bg-transparent'}`}>
                  <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`text-[10px] font-medium ${isActive ? 'opacity-100' : 'opacity-80'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

      </div>
      
      <style>{`
        /* Safe area styling for iPhones with notches and Android gesture bars */
        .pb-safe {
          padding-bottom: max(env(safe-area-inset-bottom), 1.5rem);
        }
        @media print {
          @page { margin: 1cm; size: A4; }
          body { background: white; -webkit-print-color-adjust: exact; }
          .print-hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}