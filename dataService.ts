import { Student, Book, Submission, UserProfile, UserRole } from '../types';

// Data Awal (Seed Data)
const INITIAL_STUDENTS: Student[] = [
  { id: 'S001', name: 'Ahmad Albab', className: '5 Bestari', parentName: 'En. Albab' },
  { id: 'S002', name: 'Siti Aminah', className: '5 Bestari', parentName: 'Pn. Rohana' },
  { id: 'S003', name: 'Chong Wei', className: '5 Cerdik', parentName: 'En. Chong' },
  { id: 'S004', name: 'Muthu Sami', className: '4 Amanah', parentName: 'En. Sami' },
];

const INITIAL_BOOKS: Book[] = [
  { id: 'B001', studentId: 'S001', subject: 'Matematik', bookName: 'Latihan 1' },
  { id: 'B002', studentId: 'S001', subject: 'Sains', bookName: 'Nota' },
  { id: 'B003', studentId: 'S002', subject: 'Matematik', bookName: 'Latihan 1' },
  { id: 'B004', studentId: 'S003', subject: 'Sejarah', bookName: 'Esei' },
];

// Default Credentials
const INITIAL_USERS: UserProfile[] = [
  { role: UserRole.TEACHER, username: 'cikgu', password: '1234', name: 'Cikgu' },
  { role: UserRole.PARENT, username: 'ibu', password: '1234', name: 'Ibu Bapa', linkedStudentIds: ['S001'] } // Demo ibu bapa sudah ada anak
];

const STORAGE_KEYS = {
  STUDENTS: 'app_students',
  BOOKS: 'app_books',
  SUBMISSIONS: 'app_submissions',
  USERS: 'app_users' // New key for user profiles
};

// Helper Functions
const get = <T>(key: string, initial: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : initial;
};

const set = <T>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Public Service Methods
export const dataService = {
  // Auth Methods
  authenticate: (username: string, password: string): UserProfile | null => {
    const users = get<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
    return user || null;
  },

  registerUser: (newUser: UserProfile): { success: boolean; message: string } => {
    const users = get<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    
    // Check if username exists
    if (users.some(u => u.username.toLowerCase() === newUser.username.toLowerCase())) {
      return { success: false, message: 'ID Pengguna ini telah digunakan.' };
    }

    // Initialize linkedStudentIds for parents
    const userToSave = {
        ...newUser,
        linkedStudentIds: newUser.role === UserRole.PARENT ? [] : undefined
    };

    const updatedUsers = [...users, userToSave];
    set(STORAGE_KEYS.USERS, updatedUsers);
    return { success: true, message: 'Pendaftaran berjaya.' };
  },

  updateProfile: (role: UserRole, newUsername: string, newPassword: string) => {
    const users = get<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const updatedUsers = users.map(u => {
      if (u.role === role) {
        return { ...u, username: newUsername, password: newPassword };
      }
      return u;
    });
    set(STORAGE_KEYS.USERS, updatedUsers);
  },

  getProfile: (role: UserRole): UserProfile => {
    const users = get<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    return users.find(u => u.role === role) || INITIAL_USERS.find(u => u.role === role)!;
  },
  
  // Fungsi khas untuk menghubungkan akaun ibu bapa dengan murid
  linkStudentToParent: (parentUsername: string, studentId: string) => {
    const users = get<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const updatedUsers = users.map(u => {
        if (u.username === parentUsername) {
            const currentLinks = u.linkedStudentIds || [];
            if (!currentLinks.includes(studentId)) {
                return { ...u, linkedStudentIds: [...currentLinks, studentId] };
            }
        }
        return u;
    });
    set(STORAGE_KEYS.USERS, updatedUsers);
    
    // Kembalikan profil pengguna yang dikemaskini
    return updatedUsers.find(u => u.username === parentUsername);
  },
  
  unlinkStudentFromParent: (parentUsername: string, studentId: string) => {
    const users = get<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const updatedUsers = users.map(u => {
        if (u.username === parentUsername) {
            const currentLinks = u.linkedStudentIds || [];
            return { ...u, linkedStudentIds: currentLinks.filter(id => id !== studentId) };
        }
        return u;
    });
    set(STORAGE_KEYS.USERS, updatedUsers);
    return updatedUsers.find(u => u.username === parentUsername);
  },

  // Existing Methods
  getStudents: (): Student[] => get(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS),
  
  saveStudent: (student: Student) => {
    const students = get<Student[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    const exists = students.find(s => s.id === student.id);
    if (exists) {
      set(STORAGE_KEYS.STUDENTS, students.map(s => s.id === student.id ? student : s));
    } else {
      set(STORAGE_KEYS.STUDENTS, [...students, student]);
    }
  },

  updateStudent: (updatedStudent: Student) => {
    const students = get<Student[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    const updatedList = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
    set(STORAGE_KEYS.STUDENTS, updatedList);
  },

  deleteStudent: (id: string) => {
    const students = get<Student[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    set(STORAGE_KEYS.STUDENTS, students.filter(s => s.id !== id));
  },

  getBooks: (): Book[] => get(STORAGE_KEYS.BOOKS, INITIAL_BOOKS),
  
  addBook: (book: Book) => {
    const books = get<Book[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
    set(STORAGE_KEYS.BOOKS, [...books, book]);
  },

  updateBook: (updatedBook: Book) => {
    const books = get<Book[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
    const updatedList = books.map(b => b.id === updatedBook.id ? updatedBook : b);
    set(STORAGE_KEYS.BOOKS, updatedList);
  },

  getSubmissions: (): Submission[] => get(STORAGE_KEYS.SUBMISSIONS, []),

  addSubmission: (submission: Submission) => {
    const submissions = get<Submission[]>(STORAGE_KEYS.SUBMISSIONS, []);
    set(STORAGE_KEYS.SUBMISSIONS, [...submissions, submission]);
  },

  // Helper untuk mendapatkan data penuh untuk laporan
  getReportData: () => {
    const students = get<Student[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    const books = get<Book[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
    const submissions = get<Submission[]>(STORAGE_KEYS.SUBMISSIONS, []);

    // Join tables
    return submissions.map(sub => {
      const book = books.find(b => b.id === sub.bookId);
      const student = students.find(s => s.id === sub.studentId);
      return {
        ...sub,
        bookName: book?.bookName || 'Tidak Dijumpai',
        subject: book?.subject || 'N/A',
        studentName: student?.name || 'Tidak Dijumpai',
        className: student?.className || 'N/A',
      };
    });
  }
};