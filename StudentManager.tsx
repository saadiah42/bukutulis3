import React, { useState, useMemo } from 'react';
import QRCode from 'react-qr-code';
import { Plus, Trash2, Printer, User, Folder, ChevronLeft, Users, X, BookPlus, Edit, Save } from 'lucide-react';
import { Student, Book, QRData } from '../types';
import { dataService } from '../services/dataService';

interface StudentManagerProps {
  students: Student[];
  books: Book[];
  refreshData: () => void;
}

type ViewState = 'folders' | 'class_detail' | 'add';

interface PrintPreviewData {
  isOpen: boolean;
  title: string;
  items: Array<{
    studentName: string;
    bookName: string;
    subject: string;
    qrValue: string;
  }>;
}

const StudentManager: React.FC<StudentManagerProps> = ({ students, books, refreshData }) => {
  const [viewState, setViewState] = useState<ViewState>('folders');
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [newStudent, setNewStudent] = useState({ name: '', class: '', parent: '' });
  const [printData, setPrintData] = useState<PrintPreviewData>({ isOpen: false, title: '', items: [] });
  
  // State untuk tambah buku
  const [addingBookFor, setAddingBookFor] = useState<string | null>(null);
  const [newBookDetails, setNewBookDetails] = useState({ subject: '', name: '' });
  
  // State untuk suntingan (Editing States)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // Dapatkan senarai kelas unik yang wujud
  const uniqueClasses = useMemo(() => {
    const classes = new Set(students.map(s => s.className));
    return Array.from(classes).sort();
  }, [students]);

  // Filter murid berdasarkan kelas yang dipilih
  const filteredStudents = useMemo(() => {
    if (!selectedClass) return [];
    return students.filter(s => s.className === selectedClass);
  }, [students, selectedClass]);

  // --- Handlers Murid ---

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.class) return;

    const studentId = `S${Date.now()}`;
    const student: Student = {
      id: studentId,
      name: newStudent.name,
      className: newStudent.class,
      parentName: newStudent.parent
    };

    dataService.saveStudent(student);
    
    // Auto add default books
    dataService.addBook({ id: `B${Date.now()}1`, studentId, subject: 'Matematik', bookName: 'Latihan 1' });
    dataService.addBook({ id: `B${Date.now()}2`, studentId, subject: 'Bahasa Melayu', bookName: 'Karangan' });

    setNewStudent({ name: '', class: '', parent: '' });
    refreshData();
    setViewState('folders');
  };

  const handleUpdateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent && editingStudent.name && editingStudent.className) {
      dataService.updateStudent(editingStudent);
      refreshData();
      setEditingStudent(null);
    }
  };

  const handleDeleteStudent = (e: React.MouseEvent, studentId: string) => {
    e.stopPropagation(); // Halang event bubbling
    e.preventDefault();
    
    if (window.confirm('Adakah anda pasti mahu memadam murid ini? Data tidak boleh dikembalikan.')) {
      dataService.deleteStudent(studentId);
      refreshData();
    }
  };

  const handleClassClick = (className: string) => {
    setSelectedClass(className);
    setViewState('class_detail');
  };

  const handleBackToFolders = () => {
    setSelectedClass(null);
    setViewState('folders');
  };

  // --- Handlers Buku ---

  // Handler untuk menyimpan buku baharu
  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingBookFor || !newBookDetails.subject || !newBookDetails.name) return;

    dataService.addBook({
      id: `B${Date.now()}`,
      studentId: addingBookFor,
      subject: newBookDetails.subject,
      bookName: newBookDetails.name
    });

    setAddingBookFor(null);
    setNewBookDetails({ subject: '', name: '' });
    refreshData();
  };

  const handleUpdateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBook && editingBook.subject && editingBook.bookName) {
      dataService.updateBook(editingBook);
      refreshData();
      setEditingBook(null);
    }
  };

  // --- Print Handlers ---

  // Generate data untuk satu murid
  const handlePrintSingle = (e: React.MouseEvent, student: Student, book: Book) => {
    e.stopPropagation();
    const qrPayload: QRData = {
      bookId: book.id,
      studentId: student.id,
      type: 'BOOK_SUBMISSION'
    };
    
    setPrintData({
      isOpen: true,
      title: `Label QR - ${student.name}`,
      items: [{
        studentName: student.name,
        bookName: book.bookName,
        subject: book.subject,
        qrValue: JSON.stringify(qrPayload)
      }]
    });
  };

  // Generate data untuk keseluruhan kelas (Pukal)
  const handleBulkPrint = () => {
    if (!selectedClass) return;
    
    const items: PrintPreviewData['items'] = [];
    
    filteredStudents.forEach(student => {
      const studentBooks = books.filter(b => b.studentId === student.id);
      studentBooks.forEach(book => {
        const qrPayload: QRData = {
          bookId: book.id,
          studentId: student.id,
          type: 'BOOK_SUBMISSION'
        };
        items.push({
          studentName: student.name,
          bookName: book.bookName,
          subject: book.subject,
          qrValue: JSON.stringify(qrPayload)
        });
      });
    });

    if (items.length === 0) {
      alert("Tiada buku didaftarkan dalam kelas ini.");
      return;
    }

    setPrintData({
      isOpen: true,
      title: `Senarai Kod QR - ${selectedClass}`,
      items: items
    });
  };

  const triggerBrowserPrint = () => {
    window.print();
  };

  // --- RENDER COMPONENT ---

  // Jika sedang mod cetak (overlay)
  if (printData.isOpen) {
    return (
      <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
        {/* Print Header (Hidden during actual print) */}
        <div className="sticky top-0 bg-blue-600 text-white p-4 flex justify-between items-center print:hidden shadow-md">
           <div>
             <h2 className="font-bold text-lg">Pratonton Cetakan</h2>
             <p className="text-sm opacity-90">{printData.items.length} label sedia dicetak</p>
           </div>
           <div className="flex gap-3">
             <button 
               onClick={() => setPrintData({...printData, isOpen: false})}
               className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 font-medium transition-colors"
             >
               Tutup
             </button>
             <button 
               onClick={triggerBrowserPrint}
               className="px-4 py-2 rounded-lg bg-white text-blue-700 font-bold shadow-sm hover:bg-blue-50 flex items-center gap-2"
             >
               <Printer size={18} /> Cetak Sekarang
             </button>
           </div>
        </div>

        {/* Print Content Area (Grid Layout for Labels) */}
        <div className="p-8 print:p-0">
          <h1 className="text-2xl font-bold mb-6 text-center hidden print:block border-b pb-4">{printData.title}</h1>
          <div className="grid grid-cols-2 md:grid-cols-3 print:grid-cols-3 gap-6 print:gap-4">
            {printData.items.map((item, idx) => (
              <div key={idx} className="border-2 border-dashed border-gray-300 print:border-gray-800 p-4 rounded-xl flex flex-col items-center text-center break-inside-avoid">
                 <div className="mb-2 w-full max-w-[150px]">
                   <QRCode
                    size={256}
                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                    value={item.qrValue}
                    viewBox={`0 0 256 256`}
                   />
                 </div>
                 <h3 className="font-bold text-lg leading-tight mt-1">{item.studentName}</h3>
                 <p className="font-semibold text-gray-600 print:text-black">{item.subject}</p>
                 <p className="text-xs uppercase tracking-wider text-gray-500 print:text-black">{item.bookName}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      
      {/* EDIT STUDENT MODAL OVERLAY */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                <Edit className="text-blue-600" size={20} /> Sunting Maklumat Murid
              </h3>
              <button 
                onClick={() => setEditingStudent(null)} 
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateStudent} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Penuh</label>
                <input
                  required
                  value={editingStudent.name}
                  onChange={e => setEditingStudent({...editingStudent, name: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kelas</label>
                <select 
                  required
                  value={editingStudent.className}
                  onChange={e => setEditingStudent({...editingStudent, className: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="1 Cerdik">1 Cerdik</option>
                  <option value="4 Amanah">4 Amanah</option>
                  <option value="5 Bestari">5 Bestari</option>
                  <option value="5 Cerdik">5 Cerdik</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Penjaga</label>
                <input
                  value={editingStudent.parentName}
                  onChange={e => setEditingStudent({...editingStudent, parentName: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="flex-1 py-2.5 rounded-lg font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md flex items-center justify-center gap-2"
                >
                  <Save size={18} /> Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT BOOK MODAL OVERLAY */}
      {editingBook && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                <Edit className="text-purple-600" size={20} /> Sunting Buku
              </h3>
              <button 
                onClick={() => setEditingBook(null)} 
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateBook} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subjek</label>
                <input
                  required
                  value={editingBook.subject}
                  onChange={e => setEditingBook({...editingBook, subject: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Buku</label>
                <input
                  required
                  value={editingBook.bookName}
                  onChange={e => setEditingBook({...editingBook, bookName: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="flex-1 py-2.5 rounded-lg font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-md flex items-center justify-center gap-2"
                >
                  <Save size={18} /> Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD BOOK MODAL OVERLAY */}
      {addingBookFor && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden transform transition-all scale-100">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                <BookPlus className="text-blue-600" size={20} /> Tambah Buku Baharu
              </h3>
              <button 
                onClick={() => setAddingBookFor(null)} 
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveBook} className="p-6 space-y-5">
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-blue-800 text-sm mb-2">
                 Menambah buku untuk: <span className="font-bold">{students.find(s => s.id === addingBookFor)?.name}</span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Subjek</label>
                <input
                  autoFocus
                  required
                  value={newBookDetails.subject}
                  onChange={e => setNewBookDetails({...newBookDetails, subject: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                  placeholder="cth: Matematik, Sains, Sejarah"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Buku / Jenis</label>
                <input
                  required
                  value={newBookDetails.name}
                  onChange={e => setNewBookDetails({...newBookDetails, name: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                  placeholder="cth: Latihan 1, Nota, Esei Panjang"
                />
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setAddingBookFor(null)}
                  className="flex-1 py-2.5 rounded-lg font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md active:scale-[0.98] transition-all"
                >
                  Simpan Buku
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Pengurusan Murid</h2>
            <p className="text-sm text-gray-500">
              {viewState === 'folders' && 'Pilih folder kelas untuk lihat murid'}
              {viewState === 'class_detail' && `Senarai murid kelas ${selectedClass}`}
              {viewState === 'add' && 'Daftar murid baharu'}
            </p>
          </div>
          
          <div className="flex gap-2 self-end md:self-auto">
            {/* Bulk Print Button for Class Detail */}
            {viewState === 'class_detail' && (
              <button 
                onClick={handleBulkPrint}
                className="px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:scale-95 transition-all"
              >
                <Printer size={18} /> 
                <span className="hidden md:inline">Cetak Pukal</span>
                <span className="md:hidden">Cetak</span>
              </button>
            )}

            {viewState !== 'add' && (
              <button 
                onClick={() => setViewState('add')}
                className="px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 bg-blue-600 text-white shadow-sm hover:bg-blue-700 active:scale-95 transition-all"
              >
                <Plus size={18} /> 
                <span className="hidden md:inline">Tambah Murid</span>
                <span className="md:hidden">Tambah</span>
              </button>
            )}
          </div>
        </div>

        {/* Back Button Logic */}
        {(viewState === 'class_detail' || viewState === 'add') && (
          <button 
            onClick={() => viewState === 'add' ? setViewState('folders') : handleBackToFolders()}
            className="self-start flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ChevronLeft size={16} /> Kembali ke Senarai Kelas
          </button>
        )}
      </div>

      {/* VIEW: ADD STUDENT FORM */}
      {viewState === 'add' && (
        <form onSubmit={handleAddStudent} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-lg mx-auto animate-fade-in">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="text-blue-500" /> Maklumat Murid
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Penuh</label>
              <input 
                required
                value={newStudent.name}
                onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white transition-colors" 
                placeholder="cth: Ali bin Abu"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kelas</label>
              <select 
                required
                value={newStudent.class}
                onChange={e => setNewStudent({...newStudent, class: e.target.value})}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white transition-colors"
              >
                <option value="">Pilih Kelas...</option>
                <option value="1 Cerdik">1 Cerdik</option>
                <option value="4 Amanah">4 Amanah</option>
                <option value="5 Bestari">5 Bestari</option>
                <option value="5 Cerdik">5 Cerdik</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Ibu Bapa/Penjaga</label>
              <input 
                required
                value={newStudent.parent}
                onChange={e => setNewStudent({...newStudent, parent: e.target.value})}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white transition-colors" 
                placeholder="cth: En. Abu"
              />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold shadow-md active:scale-[0.98] transition-all">
              Simpan Data
            </button>
          </div>
        </form>
      )}

      {/* VIEW: FOLDERS LIST */}
      {viewState === 'folders' && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-fade-in">
          {uniqueClasses.length === 0 ? (
            <div className="col-span-full text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500">Tiada data murid. Sila tambah murid baru.</p>
            </div>
          ) : (
            uniqueClasses.map((className) => {
              const count = students.filter(s => s.className === className).length;
              return (
                <div 
                  key={className}
                  onClick={() => handleClassClick(className)}
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md hover:border-blue-200 hover:bg-blue-50/30 transition-all group flex flex-col items-center justify-center text-center gap-3 active:scale-95"
                >
                  <div className="bg-yellow-100 p-3 rounded-full text-yellow-600 group-hover:bg-yellow-200 group-hover:text-yellow-700 transition-colors">
                    <Folder size={32} fill="currentColor" className="opacity-80" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">{className}</h3>
                    <p className="text-xs text-gray-500 font-medium flex items-center justify-center gap-1 mt-1">
                      <Users size={12} /> {count} Murid
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* VIEW: CLASS DETAIL (STUDENT LIST) */}
      {viewState === 'class_detail' && selectedClass && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-fade-in">
          {filteredStudents.map(student => {
            const studentBooks = books.filter(b => b.studentId === student.id);
            return (
              <div key={student.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden group flex flex-col h-full">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                
                <div className="flex justify-between items-start mb-4 pl-3">
                  <div>
                    <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                      {student.name}
                      <button 
                        onClick={() => setEditingStudent(student)} 
                        className="text-gray-400 hover:text-blue-600 transition-colors p-1"
                      >
                        <Edit size={16} />
                      </button>
                    </h3>
                    <p className="text-xs text-gray-500 font-medium">ID: {student.id}</p>
                  </div>
                  <div className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded font-medium border border-blue-100">
                    {studentBooks.length} Buku
                  </div>
                </div>
                
                <div className="space-y-3 pl-3 flex-1">
                  {studentBooks.map(book => {
                    const qrPayload: QRData = {
                      bookId: book.id,
                      studentId: student.id,
                      type: 'BOOK_SUBMISSION'
                    };
                    
                    return (
                      <div key={book.id} className="bg-gray-50 p-3 rounded-lg flex items-center gap-4 border border-gray-100">
                        <div className="bg-white p-1 rounded shadow-sm shrink-0">
                          <div style={{ height: "auto", margin: "0 auto", maxWidth: 50, width: "100%" }}>
                            <QRCode
                              size={256}
                              style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                              value={JSON.stringify(qrPayload)}
                              viewBox={`0 0 256 256`}
                            />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0 relative pr-6">
                          <p className="text-sm font-bold text-gray-800 truncate">{book.subject}</p>
                          <p className="text-[10px] text-gray-500 truncate uppercase tracking-wide">{book.bookName}</p>
                          <button 
                            className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded transition-colors active:scale-95 border border-blue-200 shadow-sm"
                            onClick={(e) => handlePrintSingle(e, student, book)}
                          >
                            <Printer size={12} /> CETAK LABEL
                          </button>

                          <button 
                            onClick={() => setEditingBook(book)}
                            className="absolute top-0 right-0 text-gray-400 hover:text-purple-600 p-1"
                          >
                            <Edit size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  
                  {/* Add Book Button per Student */}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setAddingBookFor(student.id);
                    }}
                    className="w-full mt-3 py-2 border-2 border-dashed border-gray-200 rounded-lg text-xs font-bold text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 group-hover/btn:border-gray-300"
                  >
                    <BookPlus size={16} /> Tambah Buku
                  </button>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                  <button 
                    onClick={(e) => handleDeleteStudent(e, student.id)}
                    className="text-red-500 hover:text-white hover:bg-red-500 p-2.5 rounded-lg transition-all flex items-center gap-2 text-xs font-bold border border-transparent hover:shadow-md active:scale-95"
                  >
                    <Trash2 size={16} /> Padam Murid
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentManager;