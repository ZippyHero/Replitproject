import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import ArtistCard from "@/components/artist-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Search, Filter } from "lucide-react";

export default function BrowseArtists() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Browse Artists is now a public page - no authentication required

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: artists, isLoading: artistsLoading, error } = useQuery({
    queryKey: ["/api/artist-profiles", debouncedSearch, selectedSpecialty],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch) params.append("search", debouncedSearch);
      if (selectedSpecialty && selectedSpecialty !== "all") params.append("specialty", selectedSpecialty);
      
      const res = await fetch(`/api/artist-profiles?${params.toString()}`);
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`${res.status}: ${errorText}`);
      }
      return res.json();
    },
    retry: false,
  });

  // Handle errors (but not authentication errors since this is a public page)

  const specialties = [
    "digital_art",
    "traditional_art", 
    "illustration",
    "graphic_design",
    "ui_ux_design",
    "3d_modeling",
    "animation",
    "photography",
    "music",
    "video_editing",
    "web_design",
    "brand_design"
  ];

  const formatSpecialtyLabel = (specialty: string) => {
    return specialty
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Browse Artists is now accessible to everyone

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="browse-artists-page">
      {/* AI Assistant Widget */}
      <AIAssistant />
      
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-neutral-200 sticky top-0 z-50" data-testid="navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <a href="/" className="cursor-pointer hover:opacity-80 transition-opacity" data-testid="logo-link">
                <h1 className="text-2xl font-inter font-bold text-primary" data-testid="logo">ArtConnect</h1>
              </a>
            </div>

            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                <a href="/browse-artists" className="text-neutral-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-browse-artists">Browse Artists</a>
                <a href="/jobs" className="text-neutral-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-find-jobs">Job Board</a>
                <a href="/commission" className="text-neutral-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-post-commission">Commission Work</a>
                <a href="/about" className="text-neutral-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-about-us">About Us</a>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => window.location.href = "/browse-artists"}
                  className="flex items-center space-x-2 ml-4"
                  data-testid="nav-search-button"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </Button>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-3">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center space-x-2">
                    <a href="/home" className="cursor-pointer hover:opacity-80 transition-opacity" data-testid="profile-link">
                      <img 
                        src={user?.profileImageUrl || "https://replit.com/public/images/mark.png"} 
                        alt="Profile" 
                        className="w-8 h-8 rounded-full object-cover border border-neutral-200"
                        data-testid="profile-image"
                      />
                    </a>
                  </div>
                  <Button onClick={() => window.location.href = "/api/logout"} variant="outline" className="text-neutral-600 hover:text-neutral-800" data-testid="button-logout">
                    Logout
                  </Button>
                </>
              ) : (
                <Button onClick={() => window.location.href = "/api/login"} className="bg-blue-600 hover:bg-blue-700 text-white" data-testid="button-sign-in-register">
                  Sign in/Register
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8" data-testid="page-header">
          <h1 className="text-3xl font-inter font-bold text-neutral-800 mb-2" data-testid="page-title">
            Browse Artists
          </h1>
          <p className="text-lg text-neutral-600" data-testid="page-subtitle">
            Discover talented, verified artists for your next project
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8" data-testid="search-filters">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                  <Input
                    placeholder="Search artists by name, skill, or bio..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="search-input"
                  />
                </div>
              </div>
              <div>
                <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                  <SelectTrigger data-testid="specialty-filter">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Filter by specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Specialties</SelectItem>
                    {specialties.map((specialty) => (
                      <SelectItem key={specialty} value={specialty} data-testid={`specialty-option-${specialty}`}>
                        {formatSpecialtyLabel(specialty)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div data-testid="artists-results">
          {artistsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse" data-testid={`artist-skeleton-${i}`}>
                  <div className="h-48 bg-neutral-200"></div>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-12 h-12 bg-neutral-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-neutral-200 rounded mb-2"></div>
                        <div className="h-3 bg-neutral-200 rounded w-2/3"></div>
                      </div>
                    </div>
                    <div className="h-3 bg-neutral-200 rounded mb-2"></div>
                    <div className="h-3 bg-neutral-200 rounded w-3/4"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12" data-testid="error-state">
              <p className="text-neutral-500 mb-4">
                {isUnauthorizedError(error as Error) 
                  ? "Please log in to browse artists" 
                  : "Failed to load artists. Please try again."}
              </p>
              <Button onClick={() => window.location.reload()} data-testid="retry-button">
                Try Again
              </Button>
            </div>
          ) : artists && artists.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-6" data-testid="results-header">
                <p className="text-neutral-600" data-testid="results-count">
                  Found {artists.length} artist{artists.length !== 1 ? 's' : ''}
                  {debouncedSearch && ` for "${debouncedSearch}"`}
                  {selectedSpecialty && ` in ${formatSpecialtyLabel(selectedSpecialty)}`}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="artists-grid">
                {artists.map((artist: any, index: number) => (
                  <ArtistCard 
                    key={artist.id} 
                    artist={artist} 
                    data-testid={`artist-card-${index}`}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12" data-testid="no-results">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-800 mb-2" data-testid="no-results-title">
                  No artists found
                </h3>
                <p className="text-neutral-600 mb-4" data-testid="no-results-message">
                  {debouncedSearch || selectedSpecialty 
                    ? "Try adjusting your search criteria or filters"
                    : "No artists have joined the platform yet"}
                </p>
                {(debouncedSearch || selectedSpecialty) && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedSpecialty("");
                    }}
                    data-testid="clear-filters-button"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
