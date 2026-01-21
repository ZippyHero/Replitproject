import { useState, useRef, useEffect, useCallback } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BackgroundMusic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioLoaded, setAudioLoaded] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio("https://upload.wikimedia.org/wikipedia/commons/c/c4/Vivaldi_-_Spring_from_Four_Seasons.ogg");
    audio.loop = true;
    audio.volume = 0.3;
    audio.preload = "auto";
    audioRef.current = audio;

    const handleCanPlay = () => setAudioLoaded(true);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    
    audio.addEventListener('canplaythrough', handleCanPlay);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    
    return () => {
      audio.removeEventListener('canplaythrough', handleCanPlay);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleMusic}
      disabled={!audioLoaded}
      className="fixed bottom-24 right-6 z-50 w-14 h-14 rounded-full bg-purple-600/80 backdrop-blur-lg border-2 border-purple-400/50 hover:bg-purple-500 text-white shadow-xl transition-all duration-300 hover:scale-110 disabled:opacity-50"
      title={isPlaying ? "Pause music" : "Play ambient music"}
    >
      {isPlaying ? (
        <Volume2 className="h-6 w-6 animate-pulse" />
      ) : (
        <VolumeX className="h-6 w-6" />
      )}
    </Button>
  );
}
