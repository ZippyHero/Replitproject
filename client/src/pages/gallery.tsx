import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Aperture,
  Heart,
  MessageCircle,
  Search,
  X
} from "lucide-react";

export default function Gallery() {
  const { isAuthenticated } = useAuth();
  const [loadingMore, setLoadingMore] = useState(false);
  const [displayedItems, setDisplayedItems] = useState(16);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Category definitions
  const categories = [
    { id: "all", name: "All", icon: Palette },
    { id: "digital", name: "Digital Art", icon: Palette },
    { id: "photo", name: "Photography", icon: Camera },
    { id: "video", name: "Video", icon: Video },
    { id: "music", name: "Music", icon: Music },
    { id: "design", name: "Design", icon: PenTool },
    { id: "3d", name: "3D Art", icon: Layers }
  ];

  // All gallery items (expandable collection)
  const allGalleryItems = [
    { id: 1, title: "Digital Art", artist: "Maya Chen", gradient: "from-purple-600 via-pink-600 to-red-500", icon: Palette, likes: 127, comments: 23, category: "digital" },
    { id: 2, title: "Photography", artist: "Street Stories", gradient: "from-blue-600 via-cyan-500 to-teal-500", icon: Camera, likes: 89, comments: 12, category: "photo" },
    { id: 3, title: "Video Art", artist: "Motion Poetry", gradient: "from-orange-600 via-yellow-500 to-green-500", icon: Video, likes: 156, comments: 34, category: "video" },
    { id: 4, title: "Music", artist: "Jazz Collective", gradient: "from-indigo-600 via-purple-500 to-pink-500", icon: Music, likes: 203, comments: 45, category: "music" },
    { id: 5, title: "Illustration", artist: "Luna Portrait", gradient: "from-rose-600 via-pink-500 to-orange-500", icon: Brush, likes: 78, comments: 16, category: "digital" },
    { id: 6, title: "Sculpture", artist: "Stone Artist", gradient: "from-green-600 via-emerald-500 to-teal-500", icon: Layers, likes: 134, comments: 28, category: "3d" },
    { id: 7, title: "Animation", artist: "Pixel Dreams", gradient: "from-cyan-600 via-blue-500 to-indigo-500", icon: Film, likes: 245, comments: 67, category: "video" },
    { id: 8, title: "Design", artist: "Creative Studio", gradient: "from-amber-600 via-yellow-500 to-orange-500", icon: PenTool, likes: 92, comments: 19, category: "design" },
    { id: 9, title: "Street Art", artist: "Urban Canvas", gradient: "from-red-600 via-rose-500 to-pink-500", icon: Brush, likes: 167, comments: 41, category: "digital" },
    { id: 10, title: "Documentary", artist: "Truth Lens", gradient: "from-gray-700 via-gray-600 to-gray-500", icon: Camera, likes: 113, comments: 25, category: "video" },
    { id: 11, title: "Fashion", artist: "Style Frame", gradient: "from-purple-700 via-indigo-600 to-blue-500", icon: Scissors, likes: 186, comments: 52, category: "photo" },
    { id: 12, title: "Audio Art", artist: "Sound Lab", gradient: "from-teal-600 via-cyan-500 to-blue-500", icon: Mic, likes: 98, comments: 21, category: "music" },
    { id: 13, title: "Watercolor", artist: "Flow Artist", gradient: "from-blue-500 via-purple-400 to-pink-400", icon: Brush, likes: 142, comments: 33, category: "digital" },
    { id: 14, title: "3D Art", artist: "Dimension Studio", gradient: "from-yellow-500 via-orange-500 to-red-500", icon: Layers, likes: 178, comments: 39, category: "3d" },
    { id: 15, title: "Nature Photo", artist: "Wild Eye", gradient: "from-green-700 via-emerald-600 to-teal-600", icon: Aperture, likes: 221, comments: 58, category: "photo" },
    { id: 16, title: "Mixed Media", artist: "Fusion Art", gradient: "from-amber-700 via-orange-600 to-red-600", icon: Palette, likes: 105, comments: 24, category: "digital" },
    // Additional items for loading more
    { id: 17, title: "Oil Painting", artist: "Classic Arts", gradient: "from-emerald-600 via-green-500 to-lime-500", icon: Brush, likes: 156, comments: 31, category: "digital" },
    { id: 18, title: "Jazz Music", artist: "Smooth Sounds", gradient: "from-slate-600 via-gray-500 to-neutral-500", icon: Music, likes: 134, comments: 42, category: "music" },
    { id: 19, title: "Portrait Art", artist: "Face Studies", gradient: "from-pink-600 via-rose-500 to-red-500", icon: Camera, likes: 198, comments: 27, category: "photo" },
    { id: 20, title: "Motion Graphics", artist: "Dynamic Visual", gradient: "from-violet-600 via-purple-500 to-fuchsia-500", icon: Film, likes: 223, comments: 48, category: "video" },
    { id: 21, title: "Textile Art", artist: "Fiber Works", gradient: "from-orange-600 via-amber-500 to-yellow-500", icon: Scissors, likes: 87, comments: 19, category: "design" },
    { id: 22, title: "Podcast Art", artist: "Audio Visual", gradient: "from-sky-600 via-blue-500 to-indigo-500", icon: Mic, likes: 145, comments: 36, category: "music" },
    { id: 23, title: "Sketch Art", artist: "Pencil Master", gradient: "from-stone-600 via-zinc-500 to-gray-500", icon: PenTool, likes: 176, comments: 29, category: "design" },
    { id: 24, title: "Installation", artist: "Space Artist", gradient: "from-cyan-600 via-teal-500 to-emerald-500", icon: Layers, likes: 267, comments: 54, category: "3d" }
  ];

  // Filter items based on search and category
  const filteredItems = allGalleryItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Get currently displayed items
  const galleryItems = filteredItems.slice(0, displayedItems);

  // Function to load more items
  const loadMoreItems = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setDisplayedItems(prev => Math.min(prev + 8, allGalleryItems.length));
      setLoadingMore(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50">
      <AIAssistant />
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search Widget */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8" data-testid="search-widget">
          <div className="flex flex-col gap-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search artwork or artists..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setDisplayedItems(16); // Reset display count when searching
                }}
                className="pl-10 pr-10 py-3 text-lg"
                data-testid="search-input"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setDisplayedItems(16);
                  }}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  data-testid="clear-search"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            
            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setDisplayedItems(16); // Reset display count when filtering
                    }}
                    className="flex items-center gap-2"
                    data-testid={`category-${category.id}`}
                  >
                    <IconComponent className="w-4 h-4" />
                    {category.name}
                  </Button>
                );
              })}
            </div>
            
            {/* Results Info */}
            {(searchQuery || selectedCategory !== "all") && (
              <div className="text-sm text-gray-600">
                Found {filteredItems.length} artwork{filteredItems.length !== 1 ? 's' : ''}
                {searchQuery && ` matching "${searchQuery}"`}
                {selectedCategory !== "all" && ` in ${categories.find(c => c.id === selectedCategory)?.name}`}
              </div>
            )}
          </div>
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
                <div className="h-full flex flex-col relative p-3">
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-colors"></div>
                  
                  {/* Heart Favorite Button */}
                  <div className="absolute top-2 right-2 z-20">
                    <button 
                      className="p-1 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Favorite functionality would go here
                      }}
                      data-testid={`favorite-${item.id}`}
                    >
                      <Heart className="w-4 h-4 text-white/90 hover:text-red-400 transition-colors" />
                    </button>
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 flex items-center justify-center text-center text-white relative z-10">
                    <div>
                      <IconComponent className="w-8 h-8 mx-auto mb-2 text-white/90" />
                      <p className="text-xs font-medium truncate px-1">{item.title}</p>
                      <p className="text-xs text-white/70 truncate px-1 mt-1">{item.artist}</p>
                    </div>
                  </div>

                  {/* Engagement Stats */}
                  <div className="flex justify-between items-center text-white/80 text-xs relative z-10">
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3 fill-white/60" />
                      <span>{item.likes}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3" />
                      <span>{item.comments}</span>
                    </div>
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
              <div className="text-2xl font-bold text-blue-600">18</div>
              <div className="text-sm text-gray-600">Uploaded Today</div>
            </div>
          </div>
        </div>

        {/* Load More Button */}
        {displayedItems < filteredItems.length && (
          <div className="mt-12 text-center">
            <Button 
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 text-lg"
              onClick={loadMoreItems}
              disabled={loadingMore}
              data-testid="load-more-button"
            >
              {loadingMore ? "Loading more artwork..." : "Load more artwork"}
            </Button>
            <p className="text-gray-500 text-sm mt-2">
              Showing {Math.min(displayedItems, filteredItems.length)} of {filteredItems.length} artworks
            </p>
          </div>
        )}
      </div>
    </div>
  );
}