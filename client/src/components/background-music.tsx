import { useState, useRef, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BackgroundMusic() {
  const [isPlaying, setIsPlaying] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        setIsPlaying(false);
      });
    }
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((e) => {
        console.log("Audio play failed:", e);
      });
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3"
        loop
        preload="auto"
      />
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleMusic}
        className="fixed bottom-24 right-6 z-50 w-14 h-14 rounded-full bg-purple-600/80 backdrop-blur-lg border-2 border-purple-400/50 hover:bg-purple-500 text-white shadow-xl transition-all duration-300 hover:scale-110"
        title={isPlaying ? "Pause music" : "Play ambient music"}
      >
        {isPlaying ? (
          <Volume2 className="h-6 w-6 animate-pulse" />
        ) : (
          <VolumeX className="h-6 w-6" />
        )}
      </Button>
    </>
  );
}
