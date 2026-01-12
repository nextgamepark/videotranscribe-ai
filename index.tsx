
import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// --- İKONLAR (Tek Dosyada Toplandı) ---
const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
);
const VideoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
);
const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);
const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
);
const LoaderIcon = () => (
  <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);
const KeyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3L15.5 7.5z"/></svg>
);

// --- ANA UYGULAMA ---
const App: React.FC = () => {
  // API anahtarını tarayıcı hafızasında saklıyoruz
  const [apiKey, setApiKey] = useState<string>(localStorage.getItem('user_gemini_key') || '');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('user_gemini_key', apiKey);
  }, [apiKey]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) { 
        setError('Dosya boyutu 100MB\'tan büyük olamaz. Lütfen daha küçük bir video seçin.');
        return;
      }
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      setTranscription('');
      setError(null);
    }
  };

  const handleTranscribe = async () => {
    if (!videoFile) return;
    if (!apiKey || apiKey.length < 10) {
      setError('Lütfen önce geçerli bir Gemini API Anahtarı girin.');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const reader = new FileReader();
      reader.readAsDataURL(videoFile);
      reader.onload = async () => {
        try {
          const base64 = (reader.result as string).split(',')[1];
          // Her aramada yeni bir AI örneği oluşturuyoruz (Güncel anahtarı kullanmak için)
          const ai = new GoogleGenAI({ apiKey: apiKey });
          
          const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: {
              parts: [
                { inlineData: { data: base64, mimeType: videoFile.type } },
                { text: "Bu videodaki tüm konuşmaları döküm haline getir. Konuşmacıları belirt (Konuşmacı 1, Konuşmacı 2 gibi) ve konuşmaları tam metin olarak yaz. Başka açıklama yapma, sadece dökümü ver." },
              ],
            },
            config: {
              temperature: 0.1,
            }
          });

          setTranscription(response.text || 'Döküm oluşturulamadı veya video içerisinde konuşma bulunamadı.');
          setLoading(false);
        } catch (err: any) {
          console.error(err);
          setError('API Hatası: Anahtarınız geçersiz olabilir veya Google kotanızı doldurmuş olabilirsiniz. Lütfen anahtarı kontrol edin.');
          setLoading(false);
        }
      };
    } catch (err) {
      setError('Video dosyası okunurken bir hata oluştu.');
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcription);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-4 md:p-8 flex flex-col items-center">
      {/* Üst Kısım: Başlık ve API Anahtarı Girişi */}
      <header className="w-full max-w-5xl mb-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 glass p-6 rounded-3xl border border-white/10 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-500/20">
              <VideoIcon />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent">
                VideoTranscribe <span className="text-blue-500">AI</span>
              </h1>
              <p className="text-xs text-slate-400">Ücretsiz & Hızlı Video Dökümü</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 bg-slate-800/80 p-3 rounded-2xl border border-slate-700 w-full md:w-auto shadow-inner">
            <div className="text-blue-400"><KeyIcon /></div>
            <input 
              type="password" 
              placeholder="Gemini API Anahtarınızı Buraya Girin" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full md:w-72 text-blue-100 placeholder:text-slate-500 font-mono"
            />
          </div>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* SOL TARAF: Video Yükleme ve Önizleme */}
        <div className="space-y-6">
          <section className="glass rounded-3xl p-8 border border-white/5 shadow-xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
              <UploadIcon /> 1. Video Dosyasını Seçin
            </h2>
            
            <div 
              onClick={() => fileInputRef.current?.click()} 
              className="group border-2 border-dashed border-slate-700 hover:border-blue-500/50 rounded-3xl p-12 flex flex-col items-center justify-center cursor-pointer bg-slate-800/20 hover:bg-blue-600/5 transition-all duration-300"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="video/*" 
                className="hidden" 
              />
              <div className="bg-slate-800 p-5 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <UploadIcon />
              </div>
              <p className="text-slate-300 font-medium">Dosya seçmek için tıklayın</p>
              <p className="text-xs text-slate-500 mt-2 italic">MP4, MOV, AVI desteklenir (Maks. 100MB)</p>
            </div>

            {videoFile && (
              <div className="mt-8 p-4 bg-blue-600/10 rounded-2xl border border-blue-500/20 flex items-center justify-between animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center gap-4 truncate">
                  <div className="text-blue-400 shrink-0"><VideoIcon /></div>
                  <div className="truncate">
                    <p className="text-sm font-bold truncate">{videoFile.name}</p>
                    <p className="text-[10px] text-slate-500 uppercase">{(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                </div>
                <button 
                  onClick={handleTranscribe} 
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed px-8 py-3 rounded-xl font-black text-white transition-all shadow-xl shadow-blue-600/20 shrink-0"
                >
                  {loading ? (
                    <div className="flex items-center gap-2"><LoaderIcon /> <span>İşleniyor...</span></div>
                  ) : 'DÖKÜMÜ BAŞLAT'}
                </button>
              </div>
            )}
          </section>
          
          {videoPreview && (
            <section className="glass rounded-3xl overflow-hidden p-2 shadow-2xl border border-white/5">
              <video 
                src={videoPreview} 
                controls 
                className="w-full rounded-2xl bg-black aspect-video shadow-inner" 
              />
            </section>
          )}
        </div>

        {/* SAĞ TARAF: Döküm Sonucu */}
        <section className="glass rounded-3xl p-8 border border-white/5 shadow-xl flex flex-col h-[700px]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-3"><CheckIcon /> 2. Metin Dökümü</h2>
            {transcription && (
              <button 
                onClick={copyToClipboard}
                className="flex items-center gap-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl border border-slate-700 transition-all active:scale-95 shadow-lg"
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copied ? 'KOPYALANDI!' : 'METNİ KOPYALA'}
              </button>
            )}
          </div>

          <div className="flex-1 bg-slate-950/50 rounded-2xl p-6 overflow-y-auto border border-slate-900 shadow-inner custom-scrollbar relative">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-6 text-center">
                <div className="text-blue-500 scale-150"><LoaderIcon /></div>
                <div>
                  <p className="text-lg font-bold text-white animate-pulse">Yapay Zeka Videoyu Analiz Ediyor...</p>
                  <p className="text-sm text-slate-500 mt-2">Bu işlem videonun uzunluğuna bağlı olarak<br/>30 saniye ile 3 dakika arası sürebilir.</p>
                </div>
              </div>
            ) : transcription ? (
              <div className="text-slate-300 leading-relaxed whitespace-pre-wrap font-sans text-base animate-in fade-in">
                {transcription}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center space-y-4">
                <div className="opacity-20"><VideoIcon /></div>
                <p className="italic text-sm">
                  {error ? (
                    <span className="text-red-400 not-italic font-bold bg-red-400/10 p-4 rounded-xl border border-red-400/20 block">{error}</span>
                  ) : (
                    'Henüz bir döküm hazır değil.\nLütfen sol taraftan video seçip "Dökümü Başlat" butonuna basın.'
                  )}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
      
      <footer className="mt-12 text-slate-500 text-[10px] tracking-widest uppercase pb-8">
        Designed for Efficiency • Powered by Gemini 3 Flash
      </footer>

      <style>{`
        .glass {
          background: rgba(30, 41, 59, 0.6);
          backdrop-filter: blur(16px);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.1);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}</style>
    </div>
  );
};

// --- UYGULAMAYI BAŞLAT ---
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<App />);
}
