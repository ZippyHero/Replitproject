import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Helmet } from "react-helmet-async";
import { ArrowRight, RefreshCw, Image, ChevronLeft, ChevronRight, Search, User, ShoppingCart } from "lucide-react";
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
}

export default function Landing() {
  const [currentJob, setCurrentJob] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [rotatingIndex, setRotatingIndex] = useState(0);
  const [selectedArtwork, setSelectedArtwork] = useState<GalleryFile | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const { user } = useAuth();
  const isArtist = user?.userTypes?.includes('artist');
  const isClient = user?.userTypes?.includes('client');
  const { addToCart, isInCart } = useCart();

  // Fetch public gallery items
  const { data: galleryData } = useQuery<GalleryFile[]>({
    queryKey: ['/api/gallery/public'],
  });

  // Get all public image files for the carousel, sorted by artist's last name
  const displayedArtwork = useMemo(() => {
    if (!galleryData?.length) return [];
    const query = searchQuery.toLowerCase().trim();
    
    // Filter for image files, apply search filter, and sort by artist's last name
    return galleryData
      .filter(file => file.fileType?.startsWith('image/'))
      .filter(file => {
        if (!query) return true;
        const title = (file.title || '').toLowerCase();
        const artistName = (file.artistName || '').toLowerCase();
        return title.includes(query) || artistName.includes(query);
      })
      .sort((a, b) => {
        const getLastName = (name?: string) => {
          if (!name) return 'zzz'; // Put items without artist name at the end
          const parts = name.trim().split(/\s+/);
          return parts[parts.length - 1].toLowerCase();
        };
        return getLastName(a.artistName).localeCompare(getLastName(b.artistName));
      });
  }, [galleryData, searchQuery]);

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

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % Math.max(displayedArtwork.length, 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + displayedArtwork.length) % Math.max(displayedArtwork.length, 1));
  };

  // Auto-rotate through artwork carousel (10 images at a time)
  useEffect(() => {
    if (displayedArtwork.length <= 10 || isPaused || selectedArtwork) return;
    const maxIndex = displayedArtwork.length - 10;
    const interval = setInterval(() => {
      setRotatingIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(interval);
  }, [displayedArtwork.length, isPaused, selectedArtwork]);

  // Handle artwork click - show enlarged view
  const handleArtworkClick = (artwork: GalleryFile) => {
    if (selectedArtwork?.id === artwork.id) {
      setSelectedArtwork(null);
      setIsPaused(false);
    } else {
      setSelectedArtwork(artwork);
      setIsPaused(true);
    }
  };

  // Create the URL-friendly job slug
  const jobSlug = encodeURIComponent(currentJob);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900" data-testid="landing-page">
      <Helmet>
        <title>ArtConnect - Discover Creative Careers</title>
        <meta name="description" content="Learn about creative careers and find opportunities in the art industry. Explore 100+ creative roles from illustration to game design." />
        <meta property="og:title" content="ArtConnect - Discover Creative Careers" />
        <meta property="og:description" content="Learn about creative careers and find opportunities in the art industry." />
      </Helmet>
      <AIAssistant />
      <Navigation />

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center px-4 py-12">
        {/* Career Discovery Box */}
        <Card className="max-w-2xl w-full bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl p-8 md:p-12 text-center mb-12">
          <div className="space-y-8">
            {/* Main Question */}
            <div className="space-y-4">
              <p className="text-white/70 text-lg md:text-xl font-medium">
                What is a:
              </p>
              
              {/* Animated Job Title Link */}
              <h1 className={`text-4xl md:text-6xl font-bold transition-all duration-300 ${isAnimating ? 'opacity-0 transform scale-95' : 'opacity-100 transform scale-100'}`}>
                <Link 
                  href={`/jobs/${jobSlug}`}
                  className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 hover:from-yellow-200 hover:via-pink-200 hover:to-purple-200 transition-all cursor-pointer underline decoration-2 underline-offset-8 decoration-white/30 hover:decoration-white/60"
                  data-testid="job-title-link"
                >
                  {currentJob}
                </Link>
              </h1>
            </div>

            {/* Learn More Link */}
            <div>
              <Link href={`/jobs/${jobSlug}`}>
                <Button 
                  size="lg" 
                  className="bg-white/20 hover:bg-white/30 text-white border border-white/30 text-lg px-8 py-6"
                  data-testid="learn-more-button"
                >
                  Learn more here
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>

            {/* Shuffle Button */}
            <div className="pt-4">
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

        {/* Enlarged Image Overlay */}
        {selectedArtwork && (
          <div 
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center cursor-pointer"
            onClick={() => {
              setSelectedArtwork(null);
              setIsPaused(false);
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
                {selectedArtwork.price && !selectedArtwork.isSold && (
                  <div className="mt-3 flex items-center justify-center gap-3">
                    <span className="text-emerald-400 font-bold text-lg">
                      ${parseFloat(selectedArtwork.price).toFixed(2)}
                    </span>
                    {isClient ? (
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
                    ) : (
                      <Button
                        size="sm"
                        disabled
                        className="bg-gray-400 cursor-not-allowed text-white"
                        title="Only clients can purchase artwork"
                      >
                        <ShoppingCart className="w-4 h-4 mr-1" />
                        Clients Only
                      </Button>
                    )}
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

        {/* Revolving Carousel - 10 Images at a Time */}
        {(displayedArtwork.length > 0 || searchQuery) && (
          <div className="w-full max-w-7xl mb-12 px-4" data-testid="slideshow-section">
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-8">
              <h2 className="text-4xl md:text-5xl font-bold text-white text-center">Featured Artwork</h2>
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <Input
                  type="text"
                  placeholder="Search by artist or title..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setRotatingIndex(0);
                  }}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-white/50"
                />
              </div>
            </div>
            
            {displayedArtwork.length === 0 && searchQuery ? (
              <div className="text-center py-12">
                <p className="text-white/70 text-lg">No artwork found matching "{searchQuery}"</p>
                <button 
                  onClick={() => setSearchQuery("")}
                  className="mt-4 text-purple-400 hover:text-purple-300 underline"
                >
                  Clear search
                </button>
              </div>
            ) : (
            <>
            <div className="relative">
              {/* Carousel Container */}
              <div className="overflow-hidden rounded-2xl">
                <div 
                  className="flex transition-transform duration-700 ease-in-out"
                  style={{ transform: `translateX(-${rotatingIndex * 10}%)` }}
                >
                  {displayedArtwork.map((artwork, index) => (
                    <div
                      key={artwork.id}
                      className="w-[10%] flex-shrink-0 px-0.5"
                      data-testid={`slideshow-image-${index}`}
                    >
                      <div 
                        className={`relative aspect-square rounded-lg overflow-hidden bg-white/5 border shadow-xl group cursor-pointer transition-all duration-300 ${
                          selectedArtwork?.id === artwork.id 
                            ? 'border-white ring-2 ring-white' 
                            : 'border-white/20 hover:border-white/50'
                        }`}
                        onClick={() => handleArtworkClick(artwork)}
                      >
                        <img
                          src={artwork.fileUrl}
                          alt={artwork.title || artwork.fileName}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        {artwork.price && !artwork.isSold && (
                          <div className="absolute top-1 right-1 px-1 py-0.5 rounded bg-emerald-500/90 text-white text-[8px] font-semibold">
                            ${parseFloat(artwork.price).toFixed(0)}
                          </div>
                        )}
                        {artwork.isSold && (
                          <div className="absolute top-1 right-1 px-1 py-0.5 rounded bg-red-500/90 text-white text-[8px] font-semibold">
                            SOLD
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 p-1">
                          <p className="text-white font-semibold text-[10px] truncate">
                            {artwork.title || 'Untitled'}
                          </p>
                          {artwork.artistName && (
                            <p className="text-white/70 text-[8px] truncate">
                              {artwork.artistName}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Navigation Arrows */}
              <button
                onClick={() => setRotatingIndex((prev) => Math.max(0, prev - 1))}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-all z-20 disabled:opacity-30"
                disabled={rotatingIndex === 0}
                data-testid="slideshow-prev"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setRotatingIndex((prev) => Math.min(Math.max(0, displayedArtwork.length - 10), prev + 1))}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-all z-20 disabled:opacity-30"
                disabled={rotatingIndex >= displayedArtwork.length - 10}
                data-testid="slideshow-next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            {/* Progress Dots */}
            <div className="flex justify-center gap-2 mt-4">
              {Array.from({ length: Math.max(1, displayedArtwork.length - 9) }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setRotatingIndex(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === rotatingIndex 
                      ? 'bg-white w-6' 
                      : 'bg-white/40 hover:bg-white/60 w-2'
                  }`}
                  data-testid={`slideshow-dot-${index}`}
                />
              ))}
            </div>
            <p className="text-center text-white/50 text-sm mt-3">
              {isPaused ? 'Carousel paused - click image to close' : 'Click any image to enlarge'} ({displayedArtwork.length} pieces)
            </p>
            </>
            )}
          </div>
        )}

        {/* View Gallery Link */}
        {displayedArtwork.length > 0 && (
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
        {displayedArtwork.length === 0 && (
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
