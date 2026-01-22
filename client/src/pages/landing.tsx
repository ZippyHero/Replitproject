import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import BackgroundMusic from "@/components/background-music";
import { Helmet } from "react-helmet-async";
import { ArrowRight, RefreshCw, Image, Search, User, ShoppingCart, Sparkles, Music, Pause, Video } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getAvailableJobTitles } from "@shared/jobData";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/contexts/CartContext";

// Only show jobs that have pages in the database
const allJobs = getAvailableJobTitles();

interface GalleryFile {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  title?: string;
  description?: string;
  category?: string;
  artistName?: string;
  artistId?: string;
  price?: string;
  isSold?: boolean;
  isFeatured?: boolean;
  audioClipUrl?: string;
  videoTrailerUrl?: string;
}

export default function Landing() {
  const [currentJob, setCurrentJob] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedArtwork, setSelectedArtwork] = useState<GalleryFile | null>(null);
  
  const { user } = useAuth();
  const isArtist = user?.userTypes?.includes('artist');
  const { addToCart, isInCart } = useCart();

  // Audio playback state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleAudio = (itemId: string) => {
    if (playingAudioId === itemId && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingAudioId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(`/api/files/media/${itemId}/audio`);
      audio.onended = () => {
        setPlayingAudioId(null);
        audioRef.current = null;
      };
      audio.play();
      audioRef.current = audio;
      setPlayingAudioId(itemId);
    }
  };

  // Fetch public gallery items for random grid
  const { data: galleryData } = useQuery<GalleryFile[]>({
    queryKey: ['/api/gallery/public'],
  });

  // Fetch featured artwork (items marked as featured by paid artists)
  const { data: featuredData } = useQuery<GalleryFile[]>({
    queryKey: ['/api/gallery/featured'],
  });

  // Get featured artwork for the spotlight section
  const featuredArtwork = useMemo(() => {
    if (!featuredData?.length) return [];
    return featuredData.filter(file => file.fileType?.startsWith('image/'));
  }, [featuredData]);

  // Get random selection of public artwork for grid display with auto-shuffle
  const [randomArtwork, setRandomArtwork] = useState<GalleryFile[]>([]);
  
  // Shuffle artwork function - 3 rows x 8 columns = 24 images
  const shuffleArtwork = () => {
    if (!galleryData?.length) return;
    const images = galleryData.filter(file => file.fileType?.startsWith('image/'));
    const shuffled = [...images].sort(() => Math.random() - 0.5);
    setRandomArtwork(shuffled.slice(0, 24));
  };

  // Initial shuffle and auto-shuffle every 4 seconds
  useEffect(() => {
    shuffleArtwork();
    const interval = setInterval(shuffleArtwork, 4000);
    return () => clearInterval(interval);
  }, [galleryData]);

  // Pick a random job on initial load
  useEffect(() => {
    pickRandomJob();
  }, []);

  const pickRandomJob = () => {
    setIsAnimating(true);
    const randomIndex = Math.floor(Math.random() * allJobs.length);
    setCurrentJob(allJobs[randomIndex]);
    setTimeout(() => setIsAnimating(false), 300);
  };

  // Handle artwork click - show enlarged view
  const handleArtworkClick = (artwork: GalleryFile) => {
    if (selectedArtwork?.id === artwork.id) {
      setSelectedArtwork(null);
    } else {
      setSelectedArtwork(artwork);
    }
  };

  // Create the URL-friendly job slug
  const jobSlug = encodeURIComponent(currentJob);


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden" data-testid="landing-page">
      <Helmet>
        <title>ArtConnect - Discover Creative Careers</title>
        <meta name="description" content="Learn about creative careers and find opportunities in the art industry. Explore 100+ creative roles from illustration to game design." />
        <meta property="og:title" content="ArtConnect - Discover Creative Careers" />
        <meta property="og:description" content="Learn about creative careers and find opportunities in the art industry." />
      </Helmet>
      
      
      <AIAssistant />
      <BackgroundMusic />
      <Navigation />

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center px-4 py-12">
        {/* Career Discovery Box with Artwork Grid Background */}
        <div className="relative w-full max-w-7xl mb-12">
          {/* Muted Artwork Grid Background - 3 rows */}
          {randomArtwork.length > 0 && (
            <div className="absolute inset-0 opacity-40 pointer-events-none overflow-hidden rounded-xl">
              <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 grid-rows-3 gap-1 h-full">
                {randomArtwork.map((artwork) => (
                  <div key={artwork.id} className="aspect-square">
                    <img
                      src={artwork.fileUrl}
                      alt=""
                      className="w-full h-full object-cover transition-opacity duration-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Career Discovery Box - on top */}
          <Card 
            className="max-w-2xl mx-auto w-full bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl p-8 md:p-12 text-center relative z-10"
            style={{
              animation: 'fadeInUp 0.8s ease-out forwards',
            }}
          >
          <div className="space-y-8">
            {/* Main Question */}
            <div 
              className="space-y-4"
              style={{
                opacity: 0,
                animation: 'fadeInUp 0.6s ease-out 0.2s forwards',
              }}
            >
              <p className="text-white/70 text-lg md:text-xl font-medium">
                What is a:
              </p>
              
              {/* Animated Job Title Link with Shifting Gradient */}
              <h1 className={`text-4xl md:text-6xl font-bold transition-all duration-300 ${isAnimating ? 'opacity-0 transform scale-95' : 'opacity-100 transform scale-100'}`}>
                <Link 
                  href={`/jobs/${jobSlug}`}
                  className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 hover:from-yellow-200 hover:via-pink-200 hover:to-purple-200 transition-all cursor-pointer underline decoration-2 underline-offset-8 decoration-white/30 hover:decoration-white/60"
                  style={{
                    backgroundSize: '200% 200%',
                    animation: 'gradientShift 3s ease infinite',
                  }}
                  data-testid="job-title-link"
                >
                  {currentJob}
                </Link>
              </h1>
            </div>

            {/* Learn More Link with Glow Effect */}
            <div 
              style={{
                opacity: 0,
                animation: 'fadeInUp 0.6s ease-out 0.4s forwards',
              }}
            >
              <Link href={`/jobs/${jobSlug}`}>
                <Button 
                  size="lg" 
                  className="bg-purple-600 hover:bg-purple-500 text-white border border-purple-400/50 text-lg px-8 py-6"
                  style={{
                    animation: 'glow 2s ease-in-out infinite',
                  }}
                  data-testid="learn-more-button"
                >
                  <Sparkles className="mr-2 h-5 w-5" />
                  Learn more here
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>

            {/* Shuffle Button */}
            <div 
              className="pt-4"
              style={{
                opacity: 0,
                animation: 'fadeInUp 0.6s ease-out 0.6s forwards',
              }}
            >
              <Button
                variant="ghost"
                onClick={pickRandomJob}
                className="text-white/60 hover:text-white hover:bg-white/10"
                data-testid="shuffle-job-button"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Show me another career
              </Button>
            </div>

            {/* Explore All Link */}
            <div className="pt-6 border-t border-white/10">
              <p className="text-white/50 text-sm mb-4">
                Discover 100+ creative careers
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/learn">
                  <Button 
                    variant="outline" 
                    className="bg-transparent border-white/30 text-white hover:bg-white/10"
                    data-testid="explore-all-careers"
                  >
                    Explore All Careers
                  </Button>
                </Link>
                <Link href="/opportunities">
                  <Button 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                    data-testid="find-jobs-button"
                  >
                    Find Jobs
                  </Button>
                </Link>
                {isArtist && (
                  <Link href="/home">
                    <Button 
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                      data-testid="my-portfolio-button"
                    >
                      <User className="w-4 h-4 mr-2" />
                      My Portfolio
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Card>
        </div>

        {/* Enlarged Image Overlay */}
        {selectedArtwork && (
          <div 
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center cursor-pointer"
            onClick={() => {
              setSelectedArtwork(null);
            }}
            data-testid="enlarged-overlay"
          >
            <div className="relative w-[95vw] h-[95vh] flex items-center justify-center">
              <img
                src={selectedArtwork.fileUrl}
                alt={selectedArtwork.title || selectedArtwork.fileName}
                className="w-full h-full object-contain max-w-none max-h-none rounded-xl shadow-2xl"
              />
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center bg-black/70 px-6 py-4 rounded-lg">
                <p className="text-white font-semibold text-xl">
                  {selectedArtwork.title || 'Untitled'}
                </p>
                {selectedArtwork.artistName && (
                  <p className="text-white/80 text-sm mt-1">
                    by {selectedArtwork.artistName}
                  </p>
                )}
                {/* Media Playback Buttons */}
                {(selectedArtwork.audioClipUrl || selectedArtwork.videoTrailerUrl) && (
                  <div className="flex items-center justify-center gap-3 mt-3">
                    {selectedArtwork.audioClipUrl && (
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAudio(selectedArtwork.id);
                        }}
                        className={playingAudioId === selectedArtwork.id 
                          ? "bg-red-500 hover:bg-red-600 text-white" 
                          : "bg-purple-500 hover:bg-purple-600 text-white"
                        }
                      >
                        {playingAudioId === selectedArtwork.id ? (
                          <><Pause className="w-4 h-4 mr-1" /> Stop Music</>
                        ) : (
                          <><Music className="w-4 h-4 mr-1" /> Play Music</>
                        )}
                      </Button>
                    )}
                    {selectedArtwork.videoTrailerUrl && (
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`/api/files/media/${selectedArtwork.id}/video`, '_blank');
                        }}
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        <Video className="w-4 h-4 mr-1" /> Watch Video
                      </Button>
                    )}
                  </div>
                )}
                {selectedArtwork.price && !selectedArtwork.isSold && (
                  <div className="mt-3 flex items-center justify-center gap-3">
                    <span className="text-emerald-400 font-bold text-lg">
                      ${parseFloat(selectedArtwork.price).toFixed(2)}
                    </span>
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart({
                          id: selectedArtwork.id,
                          fileId: selectedArtwork.id,
                          title: selectedArtwork.title || 'Untitled',
                          artistName: selectedArtwork.artistName || 'Unknown Artist',
                          price: parseFloat(selectedArtwork.price!),
                          fileUrl: selectedArtwork.fileUrl,
                          fileType: selectedArtwork.fileType,
                          category: selectedArtwork.category || 'uncategorized'
                        });
                      }}
                      disabled={isInCart(selectedArtwork.id)}
                      className={isInCart(selectedArtwork.id) 
                        ? "bg-gray-500 text-white" 
                        : "bg-emerald-500 hover:bg-emerald-600 text-white"
                      }
                    >
                      <ShoppingCart className="w-4 h-4 mr-1" />
                      {isInCart(selectedArtwork.id) ? 'In Cart' : 'Buy Now'}
                    </Button>
                  </div>
                )}
                {selectedArtwork.isSold && (
                  <p className="text-red-400 font-semibold mt-2">SOLD</p>
                )}
                <p className="text-white/50 text-xs mt-2">
                  Click anywhere to close
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Featured Artwork Section - Shows artwork marked as featured by paid artists */}
        {featuredArtwork.length > 0 && (
          <div className="w-full max-w-7xl mb-12 px-4" data-testid="featured-spotlight-section">
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-500/50" />
              <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-500 text-center flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-amber-400">
                  <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z" clipRule="evenodd" />
                </svg>
                Featured Artwork
              </h2>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-500/50" />
            </div>
            
            <div 
              className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-amber-500/50 scrollbar-track-transparent hover:scrollbar-thumb-amber-500/80"
              style={{ scrollbarWidth: 'thin' }}
            >
              <div className="flex gap-4 min-w-max px-2">
              {featuredArtwork.map((artwork, index) => (
                <div
                  key={artwork.id}
                  className="w-24 md:w-28 flex-shrink-0"
                  data-testid={`featured-artwork-${index}`}
                >
                  <div 
                    className="relative aspect-square rounded-xl overflow-hidden bg-white/5 border-2 border-amber-500/50 shadow-xl group cursor-pointer hover:border-amber-400 transition-all duration-300 hover:scale-105"
                    onClick={() => handleArtworkClick(artwork)}
                  >
                  <img
                    src={artwork.fileUrl}
                    alt={artwork.title || artwork.fileName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  {/* Media Buttons */}
                  {(artwork.audioClipUrl || artwork.videoTrailerUrl) && (
                    <div className="absolute top-1 left-1 z-20 flex gap-1">
                      {artwork.audioClipUrl && (
                        <button 
                          className={`p-1 rounded-full transition-colors ${
                            playingAudioId === artwork.id 
                              ? 'bg-red-500/90 hover:bg-red-600' 
                              : 'bg-purple-500/80 hover:bg-purple-600/90'
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleAudio(artwork.id);
                          }}
                          title={playingAudioId === artwork.id ? "Stop music" : "Play music"}
                        >
                          {playingAudioId === artwork.id ? (
                            <Pause className="w-3 h-3 text-white" />
                          ) : (
                            <Music className="w-3 h-3 text-white" />
                          )}
                        </button>
                      )}
                      {artwork.videoTrailerUrl && (
                        <button 
                          className="p-1 rounded-full bg-blue-500/80 hover:bg-blue-600/90 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`/api/files/media/${artwork.id}/video`, '_blank');
                          }}
                          title="Watch video"
                        >
                          <Video className="w-3 h-3 text-white" />
                        </button>
                      )}
                    </div>
                  )}
                  {artwork.price && !artwork.isSold && (
                    <div className="absolute top-1 right-1 px-1 py-0.5 rounded bg-emerald-500/90 text-white text-[10px] font-semibold">
                      ${parseFloat(artwork.price).toFixed(0)}
                    </div>
                  )}
                  {artwork.isSold && (
                    <div className="absolute top-1 right-1 px-1 py-0.5 rounded bg-red-500/90 text-white text-[10px] font-semibold">
                      SOLD
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-1.5">
                    <p className="text-white font-semibold text-[10px] truncate">
                      {artwork.title || 'Untitled'}
                    </p>
                    {artwork.artistName && (
                      <p className="text-white/70 text-[9px] truncate">
                        {artwork.artistName}
                      </p>
                    )}
                  </div>
                  </div>
                </div>
              ))}
              </div>
            </div>
            <p className="text-center text-white/50 text-sm mt-3">
              Scroll to browse • Click any image to enlarge ({featuredArtwork.length} pieces)
            </p>
          </div>
        )}

        {/* View Gallery Link */}
        {featuredArtwork.length > 0 && (
          <div className="text-center">
            <Link href="/portfolio">
              <Button 
                variant="outline"
                size="lg"
                className="bg-transparent border-white/30 text-white hover:bg-white/10"
                data-testid="view-gallery-button"
              >
                <Image className="w-5 h-5 mr-2" />
                View Full Gallery
              </Button>
            </Link>
          </div>
        )}

        {/* Empty Gallery State */}
        {featuredArtwork.length === 0 && (
          <div className="w-full max-w-2xl text-center">
            <div className="bg-white/5 border border-white/10 rounded-xl p-8">
              <Image className="w-12 h-12 mx-auto mb-4 text-white/40" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Gallery Coming Soon
              </h3>
              <p className="text-white/60 mb-4">
                Be the first to share your artwork with the community!
              </p>
              <Link href="/home">
                <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white">
                  Upload Your Art
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-8 text-center">
        <p className="text-white/30 text-sm">
          ArtConnect - Helping artists find jobs & teaching the world about creative careers
        </p>
      </footer>
    </div>
  );
}
