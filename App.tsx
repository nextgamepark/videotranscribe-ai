
import React, { useState, useRef } from 'react';
import { transcribeVideo } from './geminiService';
import { ProcessingState } from './types';
import { UploadIcon, VideoIcon, CheckIcon, CopyIcon, LoaderIcon, ErrorIcon } from './Icons';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<string>('');
  const [state, setState] = useState<ProcessingState>({
    status: 'idle',
    message: '',
  });
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB limit

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE) { 
        setState({ 
          status: 'error', 
          message: 'Dosya boyutu 100MB\'tan büyük olamaz.' 
        });
        return;
      }
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      setTranscription('');
      setState({ status: 'idle', message: '' });
    }
  };

  const handleTranscribe = async () => {
    if (!videoFile) return;
    setState({ status: 'loading', message: 'Video analiz ediliyor...' });
    try {
      const reader = new FileReader();
      reader.readAsDataURL(videoFile);
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const result = await transcribeVideo(base64, videoFile.type);
        setTranscription(result);
        setState({ status: 'success', message: 'Tamamlandı!' });
      };
    } catch (error: any) {
      setState({ status: 'error', message: 'Hata oluştu.' });
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(transcription);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center max-w-6xl mx-auto">
      <header className="w-full text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="bg-blue-600 p-3 rounded-2xl shadow-lg"><VideoIcon /></div>
          <h1 className="text-4xl font-bold text-white">Video<span className="text-blue-500">Transcribe</span> AI</h1>
        </div>
        <p className="text-slate-400">Gemini AI ile videolarınızı metne dönüştürün.</p>
      </header>

      <main className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><UploadIcon /> Video Yükle</h2>
            <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-slate-700 rounded-2xl p-10 flex flex-col items-center cursor-pointer hover:border-blue-500 transition-all">
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="video/*" className="hidden" />
              <div className="bg-slate-800 p-4 rounded-full mb-4"><UploadIcon /></div>
              <p className="text-white">Dosya seçmek için tıklayın</p>
            </div>
            {videoFile && (
              <div className="mt-6 p-4 bg-slate-800/50 rounded-xl flex items-center justify-between">
                <span className="text-sm truncate max-w-[150px]">{videoFile.name}</span>
                <button onClick={handleTranscribe} disabled={state.status === 'loading'} className="bg-blue-600 px-4 py-2 rounded-lg font-bold">
                  {state.status === 'loading' ? 'İşleniyor...' : 'Başlat'}
                </button>
              </div>
            )}
          </div>
          {videoPreview && <video src={videoPreview} controls className="w-full rounded-3xl bg-black" />}
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col min-h-[400px]">
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2"><CheckIcon /> Metin Dökümü</h2>
            {transcription && (
              <button onClick={handleCopy} className="bg-slate-800 px-3 py-1 rounded-lg text-sm border border-slate-700 flex items-center gap-2">
                {copied ? <CheckIcon /> : <CopyIcon />} {copied ? 'Kopyalandı' : 'Kopyala'}
              </button>
            )}
          </div>
          <div className="flex-1 bg-slate-900/50 rounded-2xl p-4 overflow-y-auto">
            {state.status === 'loading' ? (
              <div className="h-full flex flex-col items-center justify-center"><LoaderIcon /><p className="mt-4">Analiz ediliyor...</p></div>
            ) : (
              <pre className="whitespace-pre-wrap text-slate-300 font-sans">{transcription || 'Burada döküm görünecek...'}</pre>
            )}
            {state.status === 'error' && <div className="text-red-400 mt-4 text-center"><ErrorIcon /><p>{state.message}</p></div>}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
