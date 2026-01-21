import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Sheet, Filter, FileSpreadsheet, AlertTriangle } from 'lucide-react';
import { googleSheetService } from '../services/googleSheetService';
import { dataService } from '../services/dataService';
import { UserRole } from '../types';

interface ReportsProps {
  userRole: UserRole;
  linkedStudentIds?: string[]; // Untuk ibu bapa, hanya ID anak mereka
}

const Reports: React.FC<ReportsProps> = ({ userRole, linkedStudentIds }) => {
  const [loading, setLoading] = useState(false);
  const [filterClass, setFilterClass] = useState('Semua');

  const reportData = useMemo(() => dataService.getReportData(), [loading]); // Refresh when loading changes

  // Filter Data Logic
  const filteredData = reportData.filter(item => {
    // 1. Jika Ibu Bapa, WAJIB tapis ikut ID anak sahaja
    if (userRole === UserRole.PARENT) {
       if (!linkedStudentIds || linkedStudentIds.length === 0) return false;
       if (!linkedStudentIds.includes(item.studentId)) return false;
    }

    // 2. Tapis ikut kelas (pilihan dropdown UI)
    // Jika ibu bapa, dropdown kelas mungkin tidak relevan jika anak hanya satu kelas, tapi kita biarkan untuk fleksibiliti jika ada anak kelas berlainan
    return filterClass === 'Semua' ? true : item.className === filterClass;
  });

  // Stats for Charts
  const statsByStatus = [
    { name: 'Hantar', value: filteredData.filter(d => d.status === 'HANTAR').length, color: '#22c55e' },
    { name: 'Lewat', value: filteredData.filter(d => d.status === 'LEWAT').length, color: '#eab308' },
    // Mocking 'Tidak Hantar' requires checking total vs submitted, skipping for simplicity in this view
  ];

  const statsByClass = Object.entries(
    filteredData.reduce((acc, curr) => {
      acc[curr.className] = (acc[curr.className] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const handleGoogleSheetExport = async () => {
    if (userRole !== UserRole.TEACHER) {
      alert("Hanya guru boleh mengeksport data.");
      return;
    }

    setLoading(true);
    try {
      const isConnected = await googleSheetService.connectToGoogle();
      if (isConnected) {
        await googleSheetService.exportData(
            dataService.getSubmissions(),
            dataService.getStudents(),
            dataService.getBooks()
        );
        alert("Data berjaya dieksport ke Google Sheet (Simulasi CSV dimuat turun).");
      }
    } catch (e) {
      alert("Gagal mengeksport data.");
    } finally {
      setLoading(false);
    }
  };

  if (userRole === UserRole.PARENT && (!linkedStudentIds || linkedStudentIds.length === 0)) {
    return (
        <div className="p-8 text-center bg-white rounded-xl shadow-sm border border-gray-100">
            <AlertTriangle className="mx-auto text-yellow-500 mb-3" size={40} />
            <h3 className="text-lg font-bold text-gray-800">Tiada Data Anak</h3>
            <p className="text-gray-500">Sila pautkan akaun anak anda di menu pemilihan untuk melihat laporan.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
             {userRole === UserRole.PARENT ? 'Rekod Anak Saya' : 'Laporan Penghantaran'}
          </h2>
          <p className="text-sm text-gray-500">
            {userRole === UserRole.PARENT ? 'Senarai buku yang telah dihantar.' : 'Analisis data masa nyata'}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Dropdown filter hanya perlu jika user adalah GURU atau Ibu Bapa yang ada ramai anak di kelas berbeza */}
          <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2 border">
            <Filter size={16} className="text-gray-400 mr-2" />
            <select 
              value={filterClass} 
              onChange={(e) => setFilterClass(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none text-gray-700"
            >
              <option value="Semua">Semua Kelas</option>
              <option value="1 Cerdik">1 Cerdik</option>
              <option value="4 Amanah">4 Amanah</option>
              <option value="5 Bestari">5 Bestari</option>
              <option value="5 Cerdik">5 Cerdik</option>
            </select>
          </div>

          {userRole === UserRole.TEACHER && (
            <button 
              onClick={handleGoogleSheetExport}
              disabled={loading}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium shadow-sm transition-all
                ${loading ? 'bg-green-700 cursor-wait' : 'bg-green-600 hover:bg-green-700 active:scale-95'}
              `}
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <FileSpreadsheet size={18} />
              )}
              {loading ? 'Mengeksport...' : 'Eksport ke Sheet'}
            </button>
          )}
        </div>
      </div>

      {/* Charts Area */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Status Penghantaran</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statsByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
             </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
             {statsByStatus.map(s => (
               <div key={s.name} className="flex items-center gap-1 text-xs">
                 <div className="w-3 h-3 rounded-full" style={{backgroundColor: s.color}}></div>
                 {s.name} ({s.value})
               </div>
             ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Jumlah Mengikut Kelas</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsByClass}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} />
                <Tooltip cursor={{fill: '#f3f4f6'}} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h3 className="font-semibold text-gray-800">Rekod Terkini</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50/50">
              <tr>
                <th className="px-6 py-3">Tarikh & Masa</th>
                <th className="px-6 py-3">Nama Murid</th>
                <th className="px-6 py-3">Kelas</th>
                <th className="px-6 py-3">Buku</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Guru Bertugas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">Tiada rekod penghantaran dijumpai.</td>
                </tr>
              ) : (
                filteredData.slice().reverse().map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {new Date(row.timestamp).toLocaleDateString()} <br/>
                      <span className="text-xs text-gray-500">{new Date(row.timestamp).toLocaleTimeString()}</span>
                    </td>
                    <td className="px-6 py-3">{row.studentName}</td>
                    <td className="px-6 py-3">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-semibold">{row.className}</span>
                    </td>
                    <td className="px-6 py-3">{row.subject} - {row.bookName}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        row.status === 'HANTAR' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-500">{row.teacherName}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;