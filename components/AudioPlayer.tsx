import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Download, Volume2 } from 'lucide-react';

interface AudioPlayerProps {
  url: string;
  onEnded?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ url, onEnded }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Reset state when url changes
    setIsPlaying(false);
    setProgress(0);
    if(audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.load();
    }
  }, [url]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.error("Playback failed", e));
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration > 0) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(100);
    if (onEnded) onEnded();
  };

  return (
    <div className="bg-santa-dark/20 backdrop-blur-sm border border-santa-gold/30 rounded-xl p-4 flex items-center gap-4 shadow-inner">
      <audio
        ref={audioRef}
        src={url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <button
        onClick={togglePlay}
        className="flex-shrink-0 w-12 h-12 rounded-full bg-santa-red text-white flex items-center justify-center hover:bg-red-600 transition-transform active:scale-95 shadow-lg border-2 border-santa-gold"
      >
        {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
      </button>

      <div className="flex-grow flex flex-col gap-1">
        <div className="h-2 bg-black/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-santa-gold transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-santa-gold/80 font-mono">
           <span>{audioRef.current ? formatTime(audioRef.current.currentTime) : "0:00"}</span>
           <span>{audioRef.current ? formatTime(audioRef.current.duration || 0) : "0:00"}</span>
        </div>
      </div>

      <a
        href={url}
        download="santa-greeting.wav"
        className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
        title="Download Greeting"
      >
        <Download size={20} />
      </a>
    </div>
  );
};

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default AudioPlayer;