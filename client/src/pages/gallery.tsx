import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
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
  const [, setLocation] = useLocation();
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

  // Gallery items (no mock data)  
  const allGalleryItems: Array<{
    id: number;
    title: string;
    artist: string;
    gradient: string;
    icon: any;
    likes: number;
    comments: number;
    category: string;
  }> = [];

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
        {/* Search Bar Widget */}
        <div className="bg-white rounded-lg shadow-sm border p-3 mb-6" data-testid="search-widget">
          <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
            {/* Search Bar */}
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search artwork or artists..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setDisplayedItems(16);
                }}
                className="pl-9 pr-8 py-2 text-sm w-full"
                data-testid="search-input"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setDisplayedItems(16);
                  }}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  data-testid="clear-search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* Category Filters */}
            <div className="flex flex-wrap gap-1">
              {categories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setDisplayedItems(16);
                    }}
                    className="flex items-center gap-1 px-2 py-1 text-xs h-8"
                    data-testid={`category-${category.id}`}
                  >
                    <IconComponent className="w-3 h-3" />
                    {category.name}
                  </Button>
                );
              })}
            </div>
          </div>
          
          {/* Results Info */}
          {(searchQuery || selectedCategory !== "all") && (
            <div className="text-xs text-gray-500 mt-2">
              {filteredItems.length} result{filteredItems.length !== 1 ? 's' : ''}
              {searchQuery && ` for "${searchQuery}"`}
            </div>
          )}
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
                onClick={() => setLocation("/public-gallery")}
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