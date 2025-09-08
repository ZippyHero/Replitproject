import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { 
  Image, 
  Users, 
  Palette, 
  Eye,
  Globe,
  Camera,
  Video,
  Music,
  Brush,
  Scissors,
  PenTool,
  Layers,
  Mic,
  Film,
  Aperture
} from "lucide-react";

export default function Gallery() {
  const { isAuthenticated } = useAuth();

  // 4x4 Gallery grid items (16 total)
  const galleryItems = [
    { id: 1, title: "Digital Art", artist: "Maya Chen", gradient: "from-purple-600 via-pink-600 to-red-500", icon: Palette },
    { id: 2, title: "Photography", artist: "Street Stories", gradient: "from-blue-600 via-cyan-500 to-teal-500", icon: Camera },
    { id: 3, title: "Video Art", artist: "Motion Poetry", gradient: "from-orange-600 via-yellow-500 to-green-500", icon: Video },
    { id: 4, title: "Music", artist: "Jazz Collective", gradient: "from-indigo-600 via-purple-500 to-pink-500", icon: Music },
    { id: 5, title: "Illustration", artist: "Luna Portrait", gradient: "from-rose-600 via-pink-500 to-orange-500", icon: Brush },
    { id: 6, title: "Sculpture", artist: "Stone Artist", gradient: "from-green-600 via-emerald-500 to-teal-500", icon: Layers },
    { id: 7, title: "Animation", artist: "Pixel Dreams", gradient: "from-cyan-600 via-blue-500 to-indigo-500", icon: Film },
    { id: 8, title: "Design", artist: "Creative Studio", gradient: "from-amber-600 via-yellow-500 to-orange-500", icon: PenTool },
    { id: 9, title: "Street Art", artist: "Urban Canvas", gradient: "from-red-600 via-rose-500 to-pink-500", icon: Brush },
    { id: 10, title: "Documentary", artist: "Truth Lens", gradient: "from-gray-700 via-gray-600 to-gray-500", icon: Camera },
    { id: 11, title: "Fashion", artist: "Style Frame", gradient: "from-purple-700 via-indigo-600 to-blue-500", icon: Scissors },
    { id: 12, title: "Audio Art", artist: "Sound Lab", gradient: "from-teal-600 via-cyan-500 to-blue-500", icon: Mic },
    { id: 13, title: "Watercolor", artist: "Flow Artist", gradient: "from-blue-500 via-purple-400 to-pink-400", icon: Brush },
    { id: 14, title: "3D Art", artist: "Dimension Studio", gradient: "from-yellow-500 via-orange-500 to-red-500", icon: Layers },
    { id: 15, title: "Nature Photo", artist: "Wild Eye", gradient: "from-green-700 via-emerald-600 to-teal-600", icon: Aperture },
    { id: 16, title: "Mixed Media", artist: "Fusion Art", gradient: "from-amber-700 via-orange-600 to-red-600", icon: Palette }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50">
      <AIAssistant />
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Gallery Hub
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explore creative collections from our verified artist community. Choose between 
            browsing public showcases or managing your personal gallery.
          </p>
        </div>

        {/* 4x4 Gallery Grid */}
        <div className="grid grid-cols-4 gap-4 mb-12" data-testid="gallery-grid">
          {galleryItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div 
                key={item.id}
                className={`aspect-square bg-gradient-to-br ${item.gradient} rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-300 group`}
                data-testid={`gallery-item-${index}`}
                onClick={() => document.location.href = "/public-gallery"}
              >
                <div className="h-full flex items-center justify-center relative p-4">
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-colors"></div>
                  <div className="text-center text-white relative z-10">
                    <IconComponent className="w-8 h-8 mx-auto mb-2 text-white/90" />
                    <p className="text-xs font-medium truncate px-1">{item.title}</p>
                    <p className="text-xs text-white/70 truncate px-1 mt-1">{item.artist}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
            Gallery Statistics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-600">500+</div>
              <div className="text-sm text-gray-600">Public Artworks</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-emerald-600">150+</div>
              <div className="text-sm text-gray-600">Active Artists</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-rose-600">12</div>
              <div className="text-sm text-gray-600">Media Categories</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">24/7</div>
              <div className="text-sm text-gray-600">New Uploads</div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="mt-12 text-center">
          <Card className="bg-gradient-to-r from-purple-50 to-emerald-50 border-purple-200">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Explore More
              </h3>
              <p className="text-gray-600 mb-4">
                Discover creative communities, get tips from professionals, and connect with fellow artists.
              </p>
              <div className="flex justify-center space-x-4">
                <Button 
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={() => document.location.href = "/public-gallery"}
                >
                  <Globe className="w-4 h-4 mr-2" />
                  Public Gallery
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => document.location.href = "/promotion"}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Community Forum
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}