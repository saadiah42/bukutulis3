import { Submission, Student, Book } from '../types';

/**
 * MOCK GOOGLE SHEETS SERVICE
 * Dalam persekitaran sebenar, ini akan menggunakan Google Sheets API v4.
 * Untuk demo ini, kita akan simulasi proses dan menjana fail CSV.
 */

// Struktur lajur yang diminta:
// Tarikh | Masa | Nama Murid | Kelas | Nama Buku | Status | Nama Guru

interface SheetRow {
  Tarikh: string;
  Masa: string;
  Nama_Murid: string;
  Kelas: string;
  Nama_Buku: string;
  Status: string;
  Nama_Guru: string;
}

export const googleSheetService = {
  // Simulasi sambungan ke Google API
  connectToGoogle: async (): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 1500); // Simulasi loading 1.5 saat
    });
  },

  exportData: async (
    submissions: Submission[],
    students: Student[],
    books: Book[]
  ): Promise<boolean> => {
    // 1. Format Data
    const formattedData: SheetRow[] = submissions.map(sub => {
      const student = students.find(s => s.id === sub.studentId);
      const book = books.find(b => b.id === sub.bookId);
      
      const dateObj = new Date(sub.timestamp);
      
      return {
        Tarikh: dateObj.toLocaleDateString('ms-MY'),
        Masa: dateObj.toLocaleTimeString('ms-MY'),
        Nama_Murid: student?.name || 'Unknown',
        Kelas: student?.className || 'Unknown',
        Nama_Buku: `${book?.subject} - ${book?.bookName}`,
        Status: sub.status,
        Nama_Guru: sub.teacherName
      };
    });

    // 2. Simulasi Hantar ke API
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 3. Muat turun CSV sebagai 'bukti' eksport
    downloadCSV(formattedData);

    return true;
  }
};

// Helper untuk muat turun CSV (Fallback jika API sebenar tiada)
const downloadCSV = (data: SheetRow[]) => {
  const headers = ['Tarikh', 'Masa', 'Nama Murid', 'Kelas', 'Nama Buku', 'Status', 'Nama Guru'];
  const csvRows = [
    headers.join(','),
    ...data.map(row => [
      row.Tarikh,
      row.Masa,
      `"${row.Nama_Murid}"`, // Escape koma dalam nama
      row.Kelas,
      `"${row.Nama_Buku}"`,
      row.Status,
      `"${row.Nama_Guru}"`
    ].join(','))
  ];

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', `laporan_penghantaran_buku_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};
