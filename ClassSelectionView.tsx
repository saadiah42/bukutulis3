import React, { useState, useMemo } from 'react';
import { School, UserCheck, Search, Smile, UserPlus, Check, Trash2 } from 'lucide-react';
import { dataService } from '../services/dataService';
import { Student, UserProfile } from '../types';

interface ChildSelectionViewProps {
  currentUser: UserProfile;
  onUpdateProfile: (updatedProfile: UserProfile) => void;
  onComplete: () => void;
}

const ChildSelectionView: React.FC<ChildSelectionViewProps> = ({ currentUser, onUpdateProfile, onComplete }) => {
  const [step, setStep] = useState<'list' | 'search'>('list');
  const [selectedClass, setSelectedClass] = useState('');
  
  const allStudents = dataService.getStudents();
  
  // Dapatkan senarai anak yang sudah dipautkan
  const linkedStudents = useMemo(() => {
    const ids = currentUser.linkedStudentIds || [];
    return allStudents.filter(s => ids.includes(s.id));
  }, [allStudents, currentUser.linkedStudentIds]);

  // Dapatkan senarai kelas unik
  const uniqueClasses = useMemo(() => {
    const classes = new Set(allStudents.map(s => s.className));
    return Array.from(classes).sort();
  }, [allStudents]);

  // Senarai murid untuk dipilih berdasarkan kelas
  const studentsInClass = useMemo(() => {
    if (!selectedClass) return [];
    // Tapis keluar murid yang sudah dipautkan
    const linkedIds = currentUser.linkedStudentIds || [];
    return allStudents.filter(s => s.className === selectedClass && !linkedIds.includes(s.id));
  }, [selectedClass, allStudents, currentUser.linkedStudentIds]);

  const handleLinkStudent = (studentId: string) => {
    if (window.confirm('Adakah ini anak anda? Anda akan dapat melihat rekod buku murid ini.')) {
        const updatedProfile = dataService.linkStudentToParent(currentUser.username, studentId);
        if (updatedProfile) {
            onUpdateProfile(updatedProfile);
            setStep('list'); // Kembali ke senarai selepas tambah
            setSelectedClass('');
        }
    }
  };

  const handleUnlinkStudent = (studentId: string) => {
    if (window.confirm('Padam pautan murid ini dari akaun anda?')) {
        const updatedProfile = dataService.unlinkStudentFromParent(currentUser.username, studentId);
        if (updatedProfile) {
            onUpdateProfile(updatedProfile);
        }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 animate-fade-in">
      <div className="max-w-md w-full text-center mb-6">
        <div className="bg-white p-4 rounded-full shadow-md inline-block mb-4">
          <Smile className="text-blue-600" size={40} />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Siapa Anak Anda?</h1>
        <p className="text-gray-500 mt-2">Sila pilih nama anak untuk melihat rekod mereka.</p>
      </div>

      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        
        {/* STEP 1: LIST OF LINKED CHILDREN */}
        {step === 'list' && (
            <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Anak Saya</h2>
                    <button 
                        onClick={() => setStep('search')}
                        className="text-xs font-bold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1"
                    >
                        <UserPlus size={14} /> Tambah Anak
                    </button>
                </div>

                <div className="space-y-3 mb-6">
                    {linkedStudents.length > 0 ? (
                        linkedStudents.map((student) => (
                            <div key={student.id} className="flex items-center justify-between p-4 rounded-xl border border-blue-100 bg-blue-50/50">
                                <div className="flex items-center gap-3">
                                    <div className="bg-blue-200 p-2 rounded-lg text-blue-700">
                                        <UserCheck size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-800">{student.name}</p>
                                        <p className="text-xs text-gray-500">{student.className}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleUnlinkStudent(student.id)}
                                    className="text-gray-400 hover:text-red-500 p-2 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                            <p className="text-gray-500 text-sm mb-2">Belum ada anak dipautkan.</p>
                            <button 
                                onClick={() => setStep('search')}
                                className="text-blue-600 font-bold text-sm underline"
                            >
                                Cari nama anak anda sekarang
                            </button>
                        </div>
                    )}
                </div>

                {linkedStudents.length > 0 && (
                    <button
                        onClick={onComplete}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                        <Check size={18} /> Selesai & Masuk
                    </button>
                )}
            </div>
        )}

        {/* STEP 2: SEARCH AND ADD CHILD */}
        {step === 'search' && (
            <div className="p-6">
                <h2 className="text-sm font-bold text-gray-800 mb-4">Cari Nama Anak</h2>
                
                <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Pilih Kelas</label>
                    <div className="relative">
                        <School className="absolute left-3 top-3 text-gray-400" size={16} />
                        <select 
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-full pl-9 p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 text-sm"
                        >
                            <option value="">-- Pilih Kelas --</option>
                            {uniqueClasses.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {selectedClass ? (
                        studentsInClass.length > 0 ? (
                            studentsInClass.map(student => (
                                <button
                                    key={student.id}
                                    onClick={() => handleLinkStudent(student.id)}
                                    className="w-full text-left p-3 rounded-lg border border-gray-100 hover:bg-blue-50 hover:border-blue-200 transition-all flex justify-between items-center group"
                                >
                                    <div>
                                        <p className="font-medium text-gray-800 text-sm">{student.name}</p>
                                        <p className="text-[10px] text-gray-500">ID: {student.id}</p>
                                    </div>
                                    <span className="text-xs font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-100 px-2 py-1 rounded">
                                        Pilih
                                    </span>
                                </button>
                            ))
                        ) : (
                            <p className="text-center text-sm text-gray-400 py-4">
                                Tiada murid (atau semua sudah ditambah) dalam kelas ini.
                            </p>
                        )
                    ) : (
                        <div className="flex flex-col items-center justify-center py-6 text-gray-400">
                            <Search size={24} className="mb-2 opacity-50" />
                            <p className="text-xs">Sila pilih kelas dahulu</p>
                        </div>
                    )}
                </div>

                <button
                    onClick={() => setStep('list')}
                    className="w-full mt-4 py-2 text-gray-500 font-medium text-sm hover:text-gray-800 transition-colors"
                >
                    Batal
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default ChildSelectionView;