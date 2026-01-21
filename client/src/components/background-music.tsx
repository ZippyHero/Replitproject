import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MusicStreamResponse {
  url: string;
  fileName: string;
  mimeType: string;
}

export default function BackgroundMusic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { data: musicData, isError } = useQuery<MusicStreamResponse>({
    queryKey: ['/api/music/stream'],
    retry: false,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60
  });

  useEffect(() => {
    if (musicData?.url && userInteracted && isPlaying) {
      if (!audioRef.current) {
        audioRef.current = new Audio(musicData.url);
        audioRef.current.loop = true;
        audioRef.current.volume = 0.3;
      }
      audioRef.current.play().catch(() => {});
    }
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [musicData?.url, userInteracted, isPlaying]);

  const toggleMusic = () => {
    setUserInteracted(true);
    
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else if (audioRef.current) {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    } else if (musicData?.url) {
      audioRef.current = new Audio(musicData.url);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  if (!musicData?.url || isError) {
    return null;
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleMusic}
      className="fixed bottom-4 left-4 z-50 w-12 h-12 rounded-full bg-white/90 dark:bg-gray-800/90 shadow-lg hover:scale-110 transition-transform"
      title={isPlaying ? "Mute music" : "Play music"}
    >
      {isPlaying ? (
        <Volume2 className="h-5 w-5 text-purple-600" />
      ) : (
        <VolumeX className="h-5 w-5 text-gray-500" />
      )}
    </Button>
  );
}
