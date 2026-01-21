import { useState, useRef, useEffect } from "react";
import { Volume2, VolumeX, Music } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BackgroundMusic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio("https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Kevin_MacLeod/Classical_Sampler/Kevin_MacLeod_-_Spring_In_My_Step.mp3");
    audioRef.current.loop = true;
    audioRef.current.volume = 0.25;
    
    audioRef.current.addEventListener('error', () => {
      setHasError(true);
    });

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current || hasError) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        setHasError(true);
      });
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleMusic}
      className="fixed bottom-24 right-6 z-50 w-14 h-14 rounded-full bg-purple-600/80 backdrop-blur-lg border-2 border-purple-400/50 hover:bg-purple-500 text-white shadow-xl transition-all duration-300 hover:scale-110"
      title={isPlaying ? "Pause music" : "Play ambient music"}
    >
      {hasError ? (
        <Music className="h-6 w-6 opacity-40" />
      ) : isPlaying ? (
        <Volume2 className="h-6 w-6 animate-pulse" />
      ) : (
        <VolumeX className="h-6 w-6" />
      )}
    </Button>
  );
}
