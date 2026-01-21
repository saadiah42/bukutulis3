// Definisi jenis data untuk sistem sekolah

export enum UserRole {
  TEACHER = 'GURU',
  PARENT = 'IBU_BAPA'
}

export interface UserProfile {
  role: UserRole;
  username: string;
  password: string; // Nota: Dalam produksi sebenar, ini perlu di-hash
  name: string;
  linkedStudentIds?: string[]; // Senarai ID murid yang dipautkan ke akaun ini (untuk ibu bapa)
}

export interface Student {
  id: string;
  name: string;
  className: string;
  parentName: string;
}

export interface Book {
  id: string;
  studentId: string;
  subject: string;
  bookName: string; // e.g., "Buku Latihan 1", "Buku Nota"
}

export interface Submission {
  id: string;
  bookId: string;
  studentId: string;
  timestamp: string; // ISO String
  teacherName: string;
  status: 'HANTAR' | 'LEWAT' | 'TIDAK_HANTAR';
}

// Untuk data paparan QR
export interface QRData {
  bookId: string;
  studentId: string;
  type: 'BOOK_SUBMISSION';
}

export interface ExportFilter {
  className?: string;
  date?: string;
  studentId?: string;
}