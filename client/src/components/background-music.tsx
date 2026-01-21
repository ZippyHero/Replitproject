import { useState, useRef, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BackgroundMusicProps {
  autoPlay?: boolean;
}

export default function BackgroundMusic({ autoPlay = false }: BackgroundMusicProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio("https://cdn.pixabay.com/audio/2024/11/29/audio_a5f1e5cae7.mp3");
    audioRef.current.loop = true;
    audioRef.current.volume = 0.3;
    
    audioRef.current.addEventListener('canplaythrough', () => {
      setIsLoaded(true);
    });

    audioRef.current.addEventListener('error', () => {
      setIsLoaded(false);
    });

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        setIsPlaying(false);
      });
    }
  };

  if (!isLoaded) return null;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleMusic}
      className="fixed bottom-20 right-6 z-50 w-12 h-12 rounded-full bg-white/10 backdrop-blur-lg border border-white/20 hover:bg-white/20 text-white shadow-lg transition-all duration-300 hover:scale-110"
      title={isPlaying ? "Mute background music" : "Play background music"}
    >
      {isPlaying ? (
        <Volume2 className="h-5 w-5 animate-pulse" />
      ) : (
        <VolumeX className="h-5 w-5 opacity-60" />
      )}
    </Button>
  );
}
