import React, { useEffect, useState, useRef } from 'react';
import { Camera, CheckCircle, XCircle, RefreshCw, Smartphone, MonitorX } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { QRData, UserRole } from '../types';
import { dataService } from '../services/dataService';

interface ScannerViewProps {
  userRole: UserRole;
  onScanSuccess: () => void;
}

const ScannerView: React.FC<ScannerViewProps> = ({ userRole, onScanSuccess }) => {
  const [scanResult, setScanResult] = useState<{status: 'success' | 'error', message: string} | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  
  // Ref untuk menguruskan instance scanner
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = "html5-qrcode-reader";

  // Fungsi pembersihan yang selamat
  const cleanupScanner = async () => {
    if (scannerRef.current) {
        try {
            if (scannerRef.current.isScanning) {
                await scannerRef.current.stop();
            }
            scannerRef.current.clear();
        } catch (error) {
            console.error("Ralat semasa menutup kamera:", error);
        }
        scannerRef.current = null;
        setIsReady(false);
    }
  };

  const initializeCamera = async () => {
    // 1. Pastikan bersih dahulu
    await cleanupScanner();
    setCameraError(null);

    // 2. Tunggu elemen DOM wujud sepenuhnya
    const element = document.getElementById(containerId);
    if (!element) {
        console.warn("Elemen kamera belum bersedia, mencuba lagi...");
        setTimeout(initializeCamera, 500);
        return;
    }

    try {
        const html5QrCode = new Html5Qrcode(containerId);
        scannerRef.current = html5QrCode;

        // 3. Dapatkan senarai kamera untuk mencari kamera belakang yang sebenar
        let cameraIdOrConfig: string | { facingMode: string } = { facingMode: "environment" };
        
        try {
            const devices = await Html5Qrcode.getCameras();
            if (devices && devices.length > 0) {
                // Cari kamera belakang secara spesifik berdasarkan label
                const backCamera = devices.find(d => 
                    d.label.toLowerCase().includes('back') || 
                    d.label.toLowerCase().includes('rear') ||
                    d.label.toLowerCase().includes('environment')
                );
                
                if (backCamera) {
                    cameraIdOrConfig = backCamera.id;
                } else if (devices.length > 1) {
                    // Fallback: Ambil kamera terakhir (kebiasaan pada Android)
                    cameraIdOrConfig = devices[devices.length - 1].id;
                }
            }
        } catch (e) {
            console.warn("Gagal mendapatkan senarai peranti, menggunakan mod default.", e);
        }

        // 4. Mula Imbasan
        await html5QrCode.start(
            cameraIdOrConfig,
            {
                fps: 10,
                qrbox: (viewfinderWidth, viewfinderHeight) => {
                    const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
                    return {
                        width: Math.floor(minEdge * 0.7),
                        height: Math.floor(minEdge * 0.7)
                    };
                },
                // PENTING: Jangan set aspectRatio untuk elak herotan/skrin hitam pada sesetengah Android
                aspectRatio: undefined,
                disableFlip: false,
                videoConstraints: {
                    focusMode: "continuous"
                }
            },
            (decodedText) => {
                // Berjaya imbas
                handleScanSuccess(decodedText, html5QrCode);
            },
            (errorMessage) => {
                // Ralat scanning frame-by-frame, boleh diabaikan
            }
        );
        
        setIsReady(true);

    } catch (err: any) {
        console.error("Gagal memulakan kamera:", err);
        setIsReady(false);
        
        let message = "Gagal memulakan kamera.";
        if (err?.name === "NotAllowedError" || err?.message?.includes("permission")) {
            message = "Akses kamera ditolak. Sila benarkan akses kamera di tetapan pelayar anda.";
        } else if (err?.name === "NotFoundError") {
            message = "Tiada kamera dikesan pada peranti ini.";
        } else if (err?.name === "NotReadableError") {
            message = "Kamera sedang digunakan oleh aplikasi lain atau perkakasan bermasalah.";
        }
        setCameraError(message);
    }
  };

  const handleScanSuccess = async (decodedText: string, scannerInstance: Html5Qrcode) => {
    // Pause kamera serta merta untuk elak imbasan berganda
    try {
        await scannerInstance.pause(true);
    } catch(e) {}

    try {
        const data: QRData = JSON.parse(decodedText);
        
        if (data.type !== 'BOOK_SUBMISSION') throw new Error("Format QR Salah");

        const book = dataService.getBooks().find(b => b.id === data.bookId);
        const student = dataService.getStudents().find(s => s.id === data.studentId);

        if (!book || !student) throw new Error("Data murid/buku tidak dijumpai");

        // Rekodkan data
        dataService.addSubmission({
            id: Date.now().toString(),
            bookId: book.id,
            studentId: student.id,
            timestamp: new Date().toISOString(),
            teacherName: "Cikgu Bertugas",
            status: 'HANTAR'
        });

        setScanResult({
            status: 'success',
            message: `${student.name}\n${book.subject}`
        });
        
        onScanSuccess();

    } catch (err: any) {
        setScanResult({
            status: 'error',
            message: "Kod QR ini tidak sah untuk sistem ini."
        });
    }
  };

  const handleReset = async () => {
    setScanResult(null);
    if (scannerRef.current) {
        try {
            await scannerRef.current.resume();
        } catch (e) {
            // Jika resume gagal, cuba restart penuh
            initializeCamera();
        }
    }
  };

  // Effect Lifecycle
  useEffect(() => {
    let isMounted = true;

    if (userRole === UserRole.TEACHER) {
        // Beri masa sedikit untuk UI render sebelum init kamera
        const timer = setTimeout(() => {
            if (isMounted) initializeCamera();
        }, 500);

        return () => {
            isMounted = false;
            clearTimeout(timer);
            cleanupScanner();
        };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole]);

  if (userRole !== UserRole.TEACHER) return null;

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl shadow-lg border border-gray-100 max-w-md mx-auto w-full">
      
      {/* Header */}
      <div className="mb-4 text-center w-full">
         <h2 className="text-xl font-bold text-gray-800 flex items-center justify-center gap-2">
            <Camera className="text-blue-600" /> Imbas Buku
         </h2>
         <p className="text-xs text-gray-500">Halakan kamera pada Kod QR buku murid</p>
      </div>
      
      {/* Error View */}
      {cameraError ? (
        <div className="text-center p-6 bg-red-50 rounded-xl border border-red-100 w-full min-h-[300px] flex flex-col justify-center items-center">
            <MonitorX className="text-red-500 mb-3" size={48} />
            <p className="text-red-800 font-bold mb-2">Masalah Kamera</p>
            <p className="text-red-600 text-sm mb-6 max-w-[250px] mx-auto leading-relaxed">{cameraError}</p>
            <button 
                onClick={() => initializeCamera()}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold shadow-md active:scale-95 transition-transform"
            >
                Cuba Sekali Lagi
            </button>
        </div>
      ) : (
        /* Camera Viewport */
        <div className="relative w-full aspect-[3/4] bg-black rounded-2xl overflow-hidden shadow-inner flex flex-col justify-center">
            
            <div id={containerId} className="w-full h-full"></div>

            {/* Loading Overlay */}
            {!isReady && !scanResult && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 text-white z-10">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="text-sm font-medium animate-pulse">Sedang membuka kamera...</p>
                </div>
            )}
            
            {/* Result Overlay */}
            {scanResult && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 z-20 backdrop-blur-md bg-white/95 transition-all animate-fade-in">
                {scanResult.status === 'success' ? (
                    <div className="text-center mb-6">
                        <div className="bg-green-100 text-green-600 p-4 rounded-full inline-block mb-4 shadow-sm ring-4 ring-green-50 animate-bounce-in">
                            <CheckCircle size={56} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Berjaya!</h3>
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                             <p className="font-medium text-gray-800 whitespace-pre-line leading-tight">
                                {scanResult.message}
                             </p>
                        </div>
                    </div>
                ) : (
                    <div className="text-center mb-6">
                        <div className="bg-red-100 text-red-600 p-4 rounded-full inline-block mb-4 shadow-sm animate-shake">
                            <XCircle size={56} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Gagal</h3>
                        <p className="font-medium text-gray-600">{scanResult.message}</p>
                    </div>
                )}

                <button 
                    onClick={handleReset}
                    className="w-full max-w-[200px] flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3.5 rounded-xl font-bold shadow-lg hover:bg-blue-700 active:scale-95 transition-all"
                >
                    <RefreshCw size={20} /> Imbas Lagi
                </button>
            </div>
            )}
        </div>
      )}

      <p className="text-[10px] text-center text-gray-400 mt-4 flex items-center justify-center gap-1.5 opacity-70">
        <Smartphone size={12} /> Pastikan cahaya mencukupi & jarak ~15cm
      </p>

      <style>{`
        #${containerId} video {
            object-fit: cover !important;
            border-radius: 1rem;
            width: 100% !important;
            height: 100% !important;
        }
        #${containerId} {
            width: 100% !important;
            height: 100% !important;
            overflow: hidden;
            border-radius: 1rem;
        }
      `}</style>
    </div>
  );
};

export default ScannerView;