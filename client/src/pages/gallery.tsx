import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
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
  X,
  ShoppingCart,
  Check
} from "lucide-react";

interface PublicMediaFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  duration?: number;
  category: string;
  title?: string;
  description?: string;
  price?: string;
  artistName: string;
  artistId: string;
  uploadedAt: string;
  isSold: boolean;
}

// Helper functions defined first to avoid initialization issues
const getCategoryGradient = (category: string) => {
  const gradients: Record<string, string> = {
    'digital_art': 'from-purple-600 via-pink-600 to-red-500',
    'photography': 'from-blue-600 via-cyan-500 to-teal-500',
    'video': 'from-orange-600 via-yellow-500 to-green-500',
    'music': 'from-indigo-600 via-purple-500 to-pink-500',
    'traditional_art': 'from-blue-500 via-purple-400 to-pink-400',
    'sculpture': 'from-green-600 via-emerald-500 to-teal-500',
    'illustration': 'from-rose-600 via-pink-500 to-orange-500',
    'graphic_design': 'from-cyan-600 via-blue-500 to-indigo-500',
    'concept_art': 'from-red-600 via-rose-500 to-pink-500',
    'mixed_media': 'from-amber-700 via-orange-600 to-red-600'
  };
  return gradients[category] || 'from-gray-600 via-gray-500 to-gray-400';
};

const getCategoryIcon = (category: string) => {
  const icons: Record<string, any> = {
    'digital_art': Palette,
    'photography': Camera,
    'video': Video,
    'music': Music,
    'traditional_art': Brush,
    'sculpture': Layers,
    'illustration': Brush,
    'graphic_design': PenTool,
    'concept_art': Brush,
    'mixed_media': Palette
  };
  return icons[category] || Palette;
};

export default function Gallery() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const [loadingMore, setLoadingMore] = useState(false);
  const [displayedItems, setDisplayedItems] = useState(16);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const queryClient = useQueryClient();
  const { addToCart, isInCart } = useCart();
  const { toast } = useToast();

  // Category definitions (matching database categories)
  const categories = [
    { id: "all", name: "All", icon: Palette },
    { id: "digital_art", name: "Digital Art", icon: Palette },
    { id: "photography", name: "Photography", icon: Camera },
    { id: "video", name: "Video", icon: Video },
    { id: "music", name: "Music", icon: Music },
    { id: "graphic_design", name: "Design", icon: PenTool },
    { id: "sculpture", name: "3D Art", icon: Layers }
  ];

  // Fetch real gallery data from database
  const { data: publicFiles = [], isLoading } = useQuery({
    queryKey: ['/api/gallery/public', selectedCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (searchQuery) params.append('search', searchQuery);
      
      const url = `/api/gallery/public${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch public gallery files');
      }
      
      return response.json();
    }
  });


  // Transform real data to match gallery display format
  const galleryItems = (publicFiles as PublicMediaFile[]).map((file: PublicMediaFile, index: number) => ({
    id: parseInt(file.id.substring(0, 8), 16) || index + 1, // Convert UUID to number for display
    originalId: file.id, // Keep original ID for API calls
    title: file.title || file.fileName,
    artist: file.artistName,
    artistId: file.artistId,
    category: file.category,
    gradient: getCategoryGradient(file.category),
    icon: getCategoryIcon(file.category),
    likes: Math.floor(Math.random() * 300) + 50, // Placeholder engagement data
    comments: Math.floor(Math.random() * 100) + 5,
    fileUrl: file.fileUrl,
    fileType: file.fileType,
    price: file.price,
    isSold: file.isSold
  })).slice(0, displayedItems);
  
  const filteredItems = galleryItems;

  // Function to load more items
  const loadMoreItems = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setDisplayedItems(prev => Math.min(prev + 8, publicFiles.length));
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
            const isOwnedByUser = isAuthenticated && user && item.artistId === user.id;
            
            return (
              <div 
                key={item.id}
                className={`aspect-square bg-gradient-to-br ${item.gradient} rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-300 group relative`}
                data-testid={`gallery-item-${index}`}
                onClick={() => setLocation("/public-gallery")}
              >
                <div className="h-full flex flex-col relative p-3">
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-colors"></div>
                  
                  
                  {/* Price Badge (Top Left) */}
                  {item.price && (
                    <div className="absolute top-2 left-2 z-20">
                      <div className="px-2 py-1 rounded-md bg-emerald-500/90 text-white text-xs font-semibold shadow-lg">
                        ${parseFloat(item.price).toFixed(2)}
                      </div>
                    </div>
                  )}

                  {/* Owner Controls (Top Right) */}
                  <div className="absolute top-2 right-2 z-20 flex flex-col gap-1">
                    
                    {/* Heart Favorite Button */}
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

                  {/* Engagement Stats and Buy Button */}
                  <div className="flex justify-between items-center relative z-10">
                    {item.price && !item.isSold ? (
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isInCart(item.originalId)) {
                            addToCart({
                              id: item.originalId,
                              fileId: item.originalId,
                              title: item.title || 'Untitled',
                              artistName: item.artist,
                              price: parseFloat(item.price!),
                              fileUrl: item.fileUrl,
                              fileType: item.fileType,
                              category: item.category,
                            });
                            toast({
                              title: "Added to cart",
                              description: `${item.title} has been added to your cart.`,
                            });
                          }
                        }}
                        disabled={isInCart(item.originalId)}
                        size="sm"
                        className={`${
                          isInCart(item.originalId) 
                            ? 'bg-emerald-600/90 hover:bg-emerald-700/90' 
                            : 'bg-purple-600/90 hover:bg-purple-700/90'
                        } text-white text-xs h-7 px-2`}
                        data-testid={`button-add-to-cart-${item.originalId}`}
                      >
                        {isInCart(item.originalId) ? (
                          <><Check className="w-3 h-3 mr-1" />In Cart</>
                        ) : (
                          <><ShoppingCart className="w-3 h-3 mr-1" />Buy</>
                        )}
                      </Button>
                    ) : (
                      <div className="flex items-center gap-3 text-white/80 text-xs">
                        <div className="flex items-center gap-1">
                          <Heart className="w-3 h-3 fill-white/60" />
                          <span>{item.likes}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          <span>{item.comments}</span>
                        </div>
                      </div>
                    )}
                    {item.price && !item.isSold && (
                      <div className="flex items-center gap-3 text-white/80 text-xs">
                        <div className="flex items-center gap-1">
                          <Heart className="w-3 h-3 fill-white/60" />
                          <span>{item.likes}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          <span>{item.comments}</span>
                        </div>
                      </div>
                    )}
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