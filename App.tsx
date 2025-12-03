import React, { useState, useRef } from 'react';
import { Sparkles, Wand2, Music, User, MessageCircle, Gift, Info, Volume2, Square, Loader2, Sliders } from 'lucide-react';
import Snowfall from './components/Snowfall';
import AudioPlayer from './components/AudioPlayer';
import { generateSantaSpeech, generateSantaText } from './services/geminiService';
import { VoiceName, GeneratedAudio, VoiceSpeed, VoiceEmotion } from './types';

function App() {
  const [childName, setChildName] = useState('');
  const [wish, setWish] = useState('');
  const [generatedText, setGeneratedText] = useState('');
  
  // Voice Settings State
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>(VoiceName.FENRIR);
  const [selectedSpeed, setSelectedSpeed] = useState<VoiceSpeed>('normal');
  const [selectedEmotion, setSelectedEmotion] = useState<VoiceEmotion>('cheerful');
  
  const [isWriting, setIsWriting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [currentAudio, setCurrentAudio] = useState<GeneratedAudio | null>(null);

  // Preview State
  const [previewCache, setPreviewCache] = useState<Record<string, string>>({});
  const [playingVoice, setPlayingVoice] = useState<string | null>(null); // Store composite key
  const [loadingVoice, setLoadingVoice] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Helper to trigger Magic Write
  const handleMagicWrite = async () => {
    if (!childName.trim()) {
      setError("Пожалуйста, введите имя ребенка, чтобы Санта мог написать письмо!");
      return;
    }
    setError(null);
    setIsWriting(true);
    try {
      const text = await generateSantaText(childName, wish);
      setGeneratedText(text);
    } catch (e: any) {
      setError(e.message || "Something went wrong writing the letter.");
    } finally {
      setIsWriting(false);
    }
  };

  // Helper to trigger Speech Generation
  const handleVoiceIt = async () => {
    if (!generatedText.trim()) {
      setError("Сначала напишите поздравление или используйте Волшебное Перо!");
      return;
    }
    setError(null);
    setIsSpeaking(true);
    
    // Stop any preview if playing
    if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        setPlayingVoice(null);
    }

    try {
      const { blob, url } = await generateSantaSpeech(generatedText, selectedVoice, selectedEmotion, selectedSpeed);
      const newAudio: GeneratedAudio = {
        id: Date.now().toString(),
        blob,
        url,
        text: generatedText,
        voice: selectedVoice,
        timestamp: Date.now(),
      };
      setCurrentAudio(newAudio);
    } catch (e: any) {
      setError(e.message || "Failed to contact the North Pole.");
    } finally {
      setIsSpeaking(false);
    }
  };

  const handlePreviewVoice = async (e: React.MouseEvent, voice: VoiceName) => {
    e.stopPropagation();
    
    // Create a composite key for caching different variations
    const cacheKey = `${voice}-${selectedEmotion}-${selectedSpeed}`;

    // Stop any existing preview
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    
    // If we clicked stop (active voice key), just clear state
    if (playingVoice === cacheKey) {
      setPlayingVoice(null);
      return;
    }

    setPlayingVoice(null);
    setLoadingVoice(cacheKey);

    try {
      let url = previewCache[cacheKey];
      if (!url) {
        // Short, characteristic phrase for Santa
        const { url: newUrl } = await generateSantaSpeech(
          "Хо-хо-хо! С Новым Годом!", 
          voice, 
          selectedEmotion, 
          selectedSpeed
        );
        url = newUrl;
        setPreviewCache(prev => ({ ...prev, [cacheKey]: url }));
      }

      const audio = new Audio(url);
      previewAudioRef.current = audio;
      audio.onended = () => {
        setPlayingVoice(null);
        previewAudioRef.current = null;
      };
      audio.onerror = () => {
        setPlayingVoice(null);
        setLoadingVoice(null);
        console.error("Audio playback error");
      };
      
      await audio.play();
      setPlayingVoice(cacheKey);
    } catch (e) {
      console.error("Preview error", e);
    } finally {
      setLoadingVoice(null);
    }
  };

  const getVoiceLabel = (voice: VoiceName) => {
    switch (voice) {
      case VoiceName.FENRIR: return "Дед Мороз (Глубокий)";
      case VoiceName.CHARON: return "Санта (Низкий)";
      case VoiceName.ZEPHYR: return "Эльф (Высокий)";
      case VoiceName.KORE: return "Снегурочка (Мягкий)";
      case VoiceName.PUCK: return "Гном (Игривый)";
      default: return voice;
    }
  };

  return (
    <div className="min-h-screen font-sans text-gray-100 relative overflow-x-hidden pb-12">
      <Snowfall />

      {/* Hero Header */}
      <header className="relative z-10 pt-10 pb-6 text-center px-4">
        <div className="inline-block p-4 rounded-full bg-white/5 backdrop-blur-md border border-white/10 mb-4 animate-float shadow-[0_0_30px_rgba(255,215,0,0.2)]">
            <Gift size={48} className="text-santa-red drop-shadow-lg" />
        </div>
        <h1 className="font-christmas text-5xl md:text-7xl text-white mb-2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">
          Голос Деда Мороза
        </h1>
        <p className="text-xl text-blue-100 max-w-lg mx-auto font-light">
          Создайте волшебное аудио-поздравление для вашего ребенка с помощью ИИ
        </p>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 grid md:grid-cols-2 gap-8">
        
        {/* Left Column: Input */}
        <div className="space-y-6">
          
          {/* Step 1: Who is it for? */}
          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-xl">
            <h2 className="text-2xl font-christmas text-santa-gold mb-4 flex items-center gap-2">
              <User size={24} /> 1. Для кого?
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Имя ребенка</label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="Например: Маша"
                  className="w-full bg-slate-900/50 border border-slate-600 rounded-xl p-3 text-white focus:border-santa-gold focus:ring-1 focus:ring-santa-gold outline-none transition-all placeholder:text-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Особое пожелание (необязательно)</label>
                <input
                  type="text"
                  value={wish}
                  onChange={(e) => setWish(e.target.value)}
                  placeholder="Например: вела себя хорошо, хочет велосипед"
                  className="w-full bg-slate-900/50 border border-slate-600 rounded-xl p-3 text-white focus:border-santa-gold focus:ring-1 focus:ring-santa-gold outline-none transition-all placeholder:text-gray-600"
                />
              </div>
            </div>
          </section>

          {/* Step 2: The Message */}
          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-christmas text-santa-gold flex items-center gap-2">
                <MessageCircle size={24} /> 2. Текст поздравления
              </h2>
              <button
                onClick={handleMagicWrite}
                disabled={isWriting}
                className="text-xs md:text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isWriting ? <span className="animate-spin">❄</span> : <Wand2 size={14} />}
                {isWriting ? 'Пишем...' : 'Волшебное перо'}
              </button>
            </div>
            
            <textarea
              value={generatedText}
              onChange={(e) => setGeneratedText(e.target.value)}
              placeholder="Введите текст поздравления здесь или нажмите 'Волшебное перо' для автоматического создания..."
              className="w-full h-40 bg-slate-900/50 border border-slate-600 rounded-xl p-4 text-white focus:border-santa-gold focus:ring-1 focus:ring-santa-gold outline-none transition-all resize-none leading-relaxed placeholder:text-gray-600"
            />
            <p className="text-xs text-gray-400 mt-2 text-right">
              {generatedText.length} символов
            </p>
          </section>
        </div>

        {/* Right Column: Voice & Result */}
        <div className="space-y-6">
          
          {/* Step 3: Voice Settings */}
          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-xl relative overflow-visible">
             {/* Decorative shine */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-santa-gold/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none overflow-hidden"></div>

            <h2 className="text-2xl font-christmas text-santa-gold mb-4 flex items-center gap-2">
              <Music size={24} /> 3. Настройки Голоса
            </h2>
            
            {/* Voice Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {Object.values(VoiceName).map((voice) => {
                 const cacheKey = `${voice}-${selectedEmotion}-${selectedSpeed}`;
                 const isLoading = loadingVoice === cacheKey;
                 const isPlaying = playingVoice === cacheKey;
                 
                 return (
                <div
                  key={voice}
                  onClick={() => setSelectedVoice(voice)}
                  className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden group cursor-pointer flex items-center justify-between gap-3 ${
                    selectedVoice === voice
                      ? 'bg-santa-red border-santa-gold shadow-lg shadow-santa-red/30'
                      : 'bg-slate-900/50 border-slate-600 hover:border-santa-gold/50'
                  }`}
                >
                  <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite] ${selectedVoice === voice ? 'block' : 'hidden'}`} />

                  <div className="relative z-10 flex items-center gap-2 overflow-hidden">
                    <span className={`text-sm font-medium truncate ${selectedVoice === voice ? 'text-white' : 'text-gray-300'}`}>
                      {getVoiceLabel(voice)}
                    </span>
                    {selectedVoice === voice && <Sparkles size={16} className="text-santa-gold animate-pulse flex-shrink-0" />}
                  </div>

                  <button
                    onClick={(e) => handlePreviewVoice(e, voice)}
                    disabled={isLoading}
                    className={`relative z-10 p-2 rounded-full transition-all active:scale-95 flex-shrink-0 ${
                      selectedVoice === voice 
                        ? 'bg-white/20 hover:bg-white/30 text-white' 
                        : 'bg-slate-700 hover:bg-slate-600 text-gray-300 hover:text-white'
                    }`}
                    title="Прослушать голос"
                  >
                    {isLoading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : isPlaying ? (
                      <Square size={16} fill="currentColor" />
                    ) : (
                      <Volume2 size={16} />
                    )}
                  </button>
                </div>
              )})}
            </div>

            {/* Advanced Settings */}
            <div className="mb-6 space-y-4 p-4 bg-black/20 rounded-xl border border-white/5">
               <div className="flex items-center gap-2 text-santa-gold mb-2 text-sm uppercase tracking-wider font-bold">
                 <Sliders size={16} /> Детали речи
               </div>
               
               {/* Emotion Selector */}
               <div>
                  <label className="block text-xs text-gray-400 mb-2">Эмоциональный окрас</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'cheerful', label: '🎅 Весело', desc: 'Празднично' },
                      { id: 'mysterious', label: '🤫 Таинственно', desc: 'Сказочно' },
                      { id: 'formal', label: '📜 Торжественно', desc: 'Эпично' },
                      { id: 'whisper', label: '🌬️ Шёпотом', desc: 'Тихо' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedEmotion(opt.id as VoiceEmotion)}
                        className={`p-2 rounded-lg text-xs md:text-sm transition-all border ${
                          selectedEmotion === opt.id 
                          ? 'bg-santa-green text-white border-santa-gold/50 shadow-md' 
                          : 'bg-slate-800 text-gray-400 border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        <div className="font-bold">{opt.label}</div>
                      </button>
                    ))}
                  </div>
               </div>

               {/* Speed Selector */}
               <div>
                  <label className="block text-xs text-gray-400 mb-2">Скорость речи</label>
                  <div className="flex p-1 bg-slate-900 rounded-lg border border-slate-700">
                    {[
                      { id: 'slow', label: 'Медленно' },
                      { id: 'normal', label: 'Обычно' },
                      { id: 'fast', label: 'Быстро' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedSpeed(opt.id as VoiceSpeed)}
                        className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all ${
                           selectedSpeed === opt.id
                           ? 'bg-slate-600 text-white shadow-sm'
                           : 'text-gray-500 hover:text-gray-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
               </div>
            </div>

            <button
              onClick={handleVoiceIt}
              disabled={isSpeaking || !generatedText}
              className="w-full py-4 bg-gradient-to-r from-santa-red to-red-700 hover:from-red-500 hover:to-santa-red text-white font-bold rounded-xl shadow-lg shadow-red-900/50 transform transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg group"
            >
              {isSpeaking ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Записываем голос...
                </>
              ) : (
                <>
                  <Music size={24} className="group-hover:rotate-12 transition-transform" />
                  Озвучить Поздравление
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 p-3 bg-red-900/50 border border-red-500/30 rounded-lg text-red-200 text-sm flex items-start gap-2">
                 <Info size={16} className="mt-0.5 flex-shrink-0" />
                 {error}
              </div>
            )}
          </section>

          {/* Result Area */}
          {currentAudio && (
            <section className="bg-gradient-to-b from-slate-800/80 to-slate-900/80 backdrop-blur-md rounded-3xl p-6 border-2 border-santa-gold/50 shadow-[0_0_40px_rgba(255,215,0,0.1)] animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-santa-green/20 rounded-full flex items-center justify-center mx-auto mb-3 text-santa-green border border-santa-green/30">
                   <Sparkles size={32} />
                </div>
                <h3 className="text-2xl font-christmas text-white">Готово!</h3>
                <p className="text-sm text-gray-400">Ваше волшебное сообщение создано</p>
              </div>

              <AudioPlayer url={currentAudio.url} />

              <div className="mt-6 p-4 bg-black/20 rounded-xl">
                 <p className="text-sm text-gray-400 italic text-center">"{currentAudio.text}"</p>
              </div>
            </section>
          )}

        </div>
      </main>
      
      <footer className="relative z-10 text-center text-slate-500 text-sm mt-12 pb-4">
        <p>Made with ❤️ using Gemini API</p>
      </footer>
    </div>
  );
}

export default App;