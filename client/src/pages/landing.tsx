import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Helmet } from "react-helmet-async";
import { ArrowRight, RefreshCw, Image, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

// All creative jobs from the Learn page
const allJobs = [
  // Traditional & Fine Arts
  "Portrait Painter", "Landscape Painter", "Abstract Artist", "Muralist", "Commissioned Fine Artist",
  "Watercolor Illustrator", "Oil Painter", "Acrylic Painter", "Mixed Media Artist", "Printmaker",
  "Charcoal Artist", "Pastel Artist", "Art Exhibition Artist", "Still Life Painter", "Urban Sketcher",
  "Figure Drawing Artist", "Plein Air Painter", "Calligrapher", "Book Illustrator", "Children's Book Illustrator",
  
  // Digital Art & Design
  "UI/UX Designer", "Digital Painter", "Graphic Designer", "Web Designer", "Digital Matte Painter",
  "Vector Artist", "Pixel Artist", "Mobile Game Artist", "Motion Graphics Artist", "VR/AR Artist",
  "NFT Artist", "Video Game Texture Artist", "Game Environment Artist", "Game Prop Artist", "Logo Designer",
  "Emote/Sticker Artist", "Social Media Content Illustrator", "Digital Children's Book Illustrator",
  
  // Illustration & Concept Art
  "Character Designer", "Creature Designer", "Concept Artist", "Storyboard Artist", "Comic Book Artist",
  "Graphic Novel Illustrator", "Manga Artist", "Fantasy Map Illustrator", "Editorial Illustrator",
  "Medical Illustrator", "Scientific Illustrator", "Botanical Illustrator", "Product Illustrator",
  "Advertising Illustrator", "Packaging Illustrator", "Fashion Illustrator", "Infographic Illustrator",
  "Coloring Book Artist", "Caricature Artist",
  
  // 3D & Sculpture
  "Clay Sculptor", "Stone Sculptor", "Metal Sculptor", "Wood Sculptor", "Glass Artist",
  "Ceramics/Pottery Artist", "Resin Sculptor", "3D Modeler", "3D Character Artist", "3D Environment Artist",
  "Stop-Motion Puppet Maker", "Miniature Model Maker", "Toy Designer", "Prop Fabricator", "Jewelry Designer",
  "Mask Maker", "Figurine Painter", "Architectural Model Maker", "Set Designer", "Themed Sculpture Installer",
  
  // Animation & Motion
  "2D Animator", "Special Effects Artist", "Motion Graphics Designer", "Video Editor", "VFX Artist",
  "2D Cutout Animation Artist", "Stop-Motion Animator", "Character Animator", "Technical Animator", "Compositing Artist",
  
  // Photography & Film
  "Commercial Photographer", "Cinematographer", "Photo Retoucher", "Wedding Photographer",
  "Product Photographer", "Portrait Photographer", "Event Photographer", "Documentary Filmmaker", "Drone Photographer",
  
  // Music & Audio
  "Music Producer", "Sound Designer", "Audio Engineer", "Composer", "Mixing Engineer",
  "Mastering Engineer", "Podcast Producer", "Foley Artist", "Music Supervisor", "Jingle Writer",
  
  // Game Development
  "Game Artist", "Environment Artist", "UI Designer", "Technical Artist", "Lighting Artist",
  "Texture Artist", "Level Designer",
  
  // Commercial & Applied Arts
  "Tattoo Artist", "Henna Artist", "T-shirt Graphic Artist", "Poster Designer", "Album Cover Artist",
  "Book Cover Artist", "Custom Sneaker Artist", "Vehicle Wrap Designer", "Wall Decal Illustrator",
  "Merchandise Illustrator", "Greeting Card Artist", "Stationery Designer", "Board Game Illustrator",
  "Trading Card Artist", "Puzzle Artwork Creator", "Menu Illustrator", "Festival Art Vendor",
  "Custom Portrait Artist", "Sign Painter", "Live Event Painter",
  
  // Emerging & Tech
  "AI Prompt Engineer", "Content Creator/Strategist", "Social Media Designer", "UX Content Strategist",
  "VR Experience Designer", "AR Content Creator", "Blockchain Artist", "Digital Fashion Designer",
  "Metaverse Content Creator", "Interactive Media Artist"
];

interface GalleryFile {
  id: number;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  title?: string;
  description?: string;
  category?: string;
  artistName?: string;
}

export default function Landing() {
  const [currentJob, setCurrentJob] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [rotatingIndex, setRotatingIndex] = useState(0);

  // Fetch public gallery items
  const { data: galleryData } = useQuery<{ files: GalleryFile[] }>({
    queryKey: ['/api/gallery/public'],
  });

  // Get random gallery items (shuffle and pick 4)
  const displayedArtwork = useMemo(() => {
    if (!galleryData?.files?.length) return [];
    // Filter for image files only
    const imageFiles = galleryData.files.filter(file => 
      file.fileType?.startsWith('image/')
    );
    // Shuffle and take up to 4
    const shuffled = [...imageFiles].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 4);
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

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % Math.max(displayedArtwork.length, 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + displayedArtwork.length) % Math.max(displayedArtwork.length, 1));
  };

  // Auto-rotate through artwork under the box
  useEffect(() => {
    if (displayedArtwork.length <= 1) return;
    const interval = setInterval(() => {
      setRotatingIndex((prev) => (prev + 1) % displayedArtwork.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [displayedArtwork.length]);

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
              </div>
            </div>
          </div>
        </Card>

        {/* Rotating Media Under the Box */}
        {displayedArtwork.length > 0 && (
          <div className="w-full max-w-2xl mb-12" data-testid="rotating-media-section">
            <div className="relative h-48 md:h-64 rounded-xl overflow-hidden bg-white/5 border border-white/10">
              {displayedArtwork.map((artwork, index) => (
                <div
                  key={artwork.id}
                  className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                    index === rotatingIndex 
                      ? 'opacity-100 scale-100' 
                      : 'opacity-0 scale-105'
                  }`}
                  data-testid={`rotating-artwork-${index}`}
                >
                  <img
                    src={artwork.fileUrl}
                    alt={artwork.title || artwork.fileName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-white font-medium text-lg truncate">
                      {artwork.title || 'Untitled'}
                    </p>
                    {artwork.artistName && (
                      <p className="text-white/70 text-sm">
                        by {artwork.artistName}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Progress Dots */}
              <div className="absolute bottom-4 right-4 flex gap-1.5">
                {displayedArtwork.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setRotatingIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === rotatingIndex 
                        ? 'bg-white w-6' 
                        : 'bg-white/40 hover:bg-white/60'
                    }`}
                    data-testid={`rotating-dot-${index}`}
                  />
                ))}
              </div>
            </div>
            <p className="text-center text-white/40 text-sm mt-3">
              Artwork from our creative community
            </p>
          </div>
        )}

        {/* Gallery Section */}
        {displayedArtwork.length > 0 && (
          <div className="w-full max-w-6xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Featured Artwork
              </h2>
              <p className="text-white/60">
                Discover amazing work from our creative community
              </p>
            </div>

            {/* Desktop Grid View */}
            <div className="hidden md:grid grid-cols-4 gap-4">
              {displayedArtwork.map((artwork, index) => (
                <Link key={artwork.id} href="/portfolio">
                  <div 
                    className="group relative aspect-square rounded-xl overflow-hidden bg-white/5 border border-white/10 hover:border-white/30 transition-all cursor-pointer"
                    data-testid={`gallery-item-${index}`}
                  >
                    <img
                      src={artwork.fileUrl}
                      alt={artwork.title || artwork.fileName}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <p className="text-white font-medium truncate">
                          {artwork.title || 'Untitled'}
                        </p>
                        {artwork.artistName && (
                          <p className="text-white/70 text-sm truncate">
                            by {artwork.artistName}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Mobile Carousel View */}
            <div className="md:hidden relative">
              <div className="overflow-hidden rounded-xl">
                {displayedArtwork[currentSlide] && (
                  <Link href="/portfolio">
                    <div 
                      className="relative aspect-square bg-white/5 border border-white/10"
                      data-testid="gallery-carousel"
                    >
                      <img
                        src={displayedArtwork[currentSlide].fileUrl}
                        alt={displayedArtwork[currentSlide].title || displayedArtwork[currentSlide].fileName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                        <p className="text-white font-medium">
                          {displayedArtwork[currentSlide].title || 'Untitled'}
                        </p>
                        {displayedArtwork[currentSlide].artistName && (
                          <p className="text-white/70 text-sm">
                            by {displayedArtwork[currentSlide].artistName}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                )}
              </div>

              {/* Carousel Controls */}
              {displayedArtwork.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={prevSlide}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full"
                    data-testid="carousel-prev"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={nextSlide}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full"
                    data-testid="carousel-next"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </Button>

                  {/* Dots Indicator */}
                  <div className="flex justify-center gap-2 mt-4">
                    {displayedArtwork.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={`w-2 h-2 rounded-full transition-all ${
                          index === currentSlide ? 'bg-white w-4' : 'bg-white/40'
                        }`}
                        data-testid={`carousel-dot-${index}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* View Gallery Link */}
            <div className="text-center mt-8">
              <Link href="/portfolio">
                <Button 
                  variant="outline"
                  className="bg-transparent border-white/30 text-white hover:bg-white/10"
                  data-testid="view-gallery-button"
                >
                  <Image className="w-4 h-4 mr-2" />
                  View Full Gallery
                </Button>
              </Link>
            </div>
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
