import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Helmet } from "react-helmet-async";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Link } from "wouter";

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

export default function Landing() {
  const [currentJob, setCurrentJob] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);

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

      {/* Main Content - Centered Box */}
      <main className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4">
        <Card className="max-w-2xl w-full bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl p-8 md:p-12 text-center">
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
      </main>

      {/* Subtle Footer */}
      <footer className="absolute bottom-0 left-0 right-0 py-4 text-center">
        <p className="text-white/30 text-sm">
          ArtConnect - Helping artists find jobs & teaching the world about creative careers
        </p>
      </footer>
    </div>
  );
}
