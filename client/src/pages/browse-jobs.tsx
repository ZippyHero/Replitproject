import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { EditableContent, useCanEditPage } from "@/components/EditableContent";
import JobCard from "@/components/job-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Search, Filter, Briefcase, ChevronDown, HelpCircle, Palette, PenTool, Gamepad2, Film, Box, Video, Camera, Music, Scissors, Globe, MoreHorizontal, Clock, Calendar, FileText, Users, Zap } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { Job } from "@shared/schema";
import { Helmet } from "react-helmet-async";

export default function BrowseJobs() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const canEdit = useCanEditPage("opportunities", user?.role);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJobType, setSelectedJobType] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isCategoryGuideOpen, setIsCategoryGuideOpen] = useState(false);

  const jobCategories = [
    { id: "illustration", name: "Illustration", icon: Palette, description: "Book illustrations, editorial art, and visual storytelling" },
    { id: "logo_design", name: "Logo Design", icon: PenTool, description: "Brand identity, logos, and visual branding" },
    { id: "character_design", name: "Character Design", icon: Gamepad2, description: "Characters for games, animation, and media" },
    { id: "concept_art", name: "Concept Art", icon: Film, description: "Pre-production art for games, films, and media" },
    { id: "3d_modeling", name: "3D Modeling", icon: Box, description: "3D assets, characters, and environments" },
    { id: "animation", name: "Animation", icon: Video, description: "2D/3D animation and motion work" },
    { id: "motion_graphics", name: "Motion Graphics", icon: Zap, description: "Animated graphics for video and web" },
    { id: "photography", name: "Photography", icon: Camera, description: "Professional photography services" },
    { id: "music", name: "Music", icon: Music, description: "Composition, production, and audio work" },
    { id: "video_editing", name: "Video Editing", icon: Scissors, description: "Video post-production and editing" },
    { id: "web_design", name: "Web Design", icon: Globe, description: "Website design and UI/UX" },
    { id: "other", name: "Other", icon: MoreHorizontal, description: "Miscellaneous creative work" },
  ];

  const jobTypeDescriptions = [
    { id: "full_time", name: "Full Time", icon: Calendar, description: "Permanent position, typically 40 hours/week with benefits" },
    { id: "part_time", name: "Part Time", icon: Clock, description: "Regular schedule with reduced hours, usually under 30 hours/week" },
    { id: "contract", name: "Contract", icon: FileText, description: "Fixed-term employment with defined start and end dates" },
    { id: "project_based", name: "Project Based", icon: Briefcase, description: "One-time projects with specific deliverables and deadlines" },
    { id: "freelance", name: "Freelance", icon: Users, description: "Flexible, self-employed work on your own schedule" },
  ];

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: jobs, isLoading: jobsLoading, error } = useQuery({
    queryKey: ["/api/jobs", debouncedSearch, selectedJobType, selectedLocation],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch) params.append("search", debouncedSearch);
      if (selectedJobType && selectedJobType !== "all") params.append("jobType", selectedJobType);
      if (selectedLocation && selectedLocation !== "all") params.append("location", selectedLocation);
      
      const res = await fetch(`/api/jobs?${params.toString()}`);
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`${res.status}: ${errorText}`);
      }
      return res.json();
    },
    retry: false,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  const jobTypes = [
    "full_time",
    "part_time",
    "contract",
    "project_based",
    "freelance"
  ];

  const locations = [
    "Remote",
    "Hybrid",
    "On-site",
    "New York",
    "Los Angeles",
    "San Francisco",
    "Chicago",
    "Boston",
    "Seattle",
    "Austin"
  ];

  const formatJobTypeLabel = (jobType: string) => {
    return jobType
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

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="browse-jobs-page">
      <Helmet>
        <title>Browse Creative Jobs | ArtConnect</title>
        <meta name="description" content="Find creative job opportunities in art, design, animation, and more. Browse vetted positions from top employers on ArtConnect." />
      </Helmet>
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8" data-testid="page-header">
          <EditableContent
            pageSlug="opportunities"
            sectionKey="hero_title"
            defaultContent="Browse Jobs"
            as="h1"
            className="text-3xl font-inter font-bold text-neutral-800 mb-2"
            canEdit={canEdit}
          />
          <EditableContent
            pageSlug="opportunities"
            sectionKey="hero_description"
            defaultContent="Find your next creative opportunity"
            as="p"
            className="text-lg text-neutral-600"
            multiline={true}
            canEdit={canEdit}
          />
        </div>

        {/* Search and Filters */}
        <Card className="mb-8" data-testid="search-filters">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                  <Input
                    placeholder="Search jobs by title, company, or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="search-input"
                  />
                </div>
              </div>
              <div>
                <Select value={selectedJobType} onValueChange={setSelectedJobType}>
                  <SelectTrigger data-testid="job-type-filter">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Job Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {jobTypes.map((jobType) => (
                      <SelectItem key={jobType} value={jobType} data-testid={`job-type-option-${jobType}`}>
                        {formatJobTypeLabel(jobType)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger data-testid="location-filter">
                    <SelectValue placeholder="Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location} data-testid={`location-option-${location}`}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Guide - Collapsible */}
        <Collapsible
          open={isCategoryGuideOpen}
          onOpenChange={setIsCategoryGuideOpen}
          className="mb-8"
        >
          <Card data-testid="category-guide">
            <CollapsibleTrigger asChild>
              <button className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 transition-colors rounded-lg" data-testid="category-guide-toggle">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-purple-600" />
                  <span className="font-semibold text-neutral-800">Job Categories & Types Guide</span>
                  <span className="text-sm text-neutral-500 ml-2">Click to learn about creative job categories</span>
                </div>
                <ChevronDown className={`w-5 h-5 text-neutral-500 transition-transform duration-200 ${isCategoryGuideOpen ? 'rotate-180' : ''}`} />
              </button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0 pb-6 px-6">
                <div className="space-y-6">
                  {/* Job Categories Section */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-800 mb-4 flex items-center gap-2" data-testid="categories-section-title">
                      <Palette className="w-5 h-5 text-purple-600" />
                      Creative Categories
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {jobCategories.map((category) => {
                        const IconComponent = category.icon;
                        return (
                          <div
                            key={category.id}
                            className="flex items-start gap-3 p-3 bg-neutral-50 rounded-lg border border-neutral-100"
                            data-testid={`category-info-${category.id}`}
                          >
                            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                              <IconComponent className="w-4 h-4 text-purple-600" />
                            </div>
                            <div>
                              <p className="font-medium text-neutral-800 text-sm">{category.name}</p>
                              <p className="text-xs text-neutral-600 mt-0.5">{category.description}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Job Types Section */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-800 mb-4 flex items-center gap-2" data-testid="job-types-section-title">
                      <Briefcase className="w-5 h-5 text-emerald-600" />
                      Employment Types
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {jobTypeDescriptions.map((jobType) => {
                        const IconComponent = jobType.icon;
                        return (
                          <div
                            key={jobType.id}
                            className="flex items-start gap-3 p-3 bg-neutral-50 rounded-lg border border-neutral-100"
                            data-testid={`job-type-info-${jobType.id}`}
                          >
                            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                              <IconComponent className="w-4 h-4 text-emerald-600" />
                            </div>
                            <div>
                              <p className="font-medium text-neutral-800 text-sm">{jobType.name}</p>
                              <p className="text-xs text-neutral-600 mt-0.5">{jobType.description}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Results */}
        <div data-testid="jobs-results">
          {jobsLoading ? (
            <div className="space-y-6">
              {[...Array(5)].map((_, i) => (
                <Card key={i} className="animate-pulse" data-testid={`job-skeleton-${i}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-12 h-12 bg-neutral-200 rounded-lg"></div>
                          <div className="flex-1">
                            <div className="h-5 bg-neutral-200 rounded mb-2"></div>
                            <div className="h-4 bg-neutral-200 rounded w-2/3"></div>
                          </div>
                        </div>
                        <div className="h-4 bg-neutral-200 rounded mb-4"></div>
                        <div className="flex space-x-2 mb-4">
                          <div className="h-6 bg-neutral-200 rounded w-20"></div>
                          <div className="h-6 bg-neutral-200 rounded w-16"></div>
                          <div className="h-6 bg-neutral-200 rounded w-24"></div>
                        </div>
                        <div className="h-3 bg-neutral-200 rounded w-1/3"></div>
                      </div>
                      <div className="ml-6">
                        <div className="h-10 bg-neutral-200 rounded w-24"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12" data-testid="error-state">
              <p className="text-neutral-500 mb-4">
                {isUnauthorizedError(error as Error) 
                  ? "Please log in to browse jobs" 
                  : "Failed to load jobs. Please try again."}
              </p>
              <Button onClick={() => window.location.reload()} data-testid="retry-button">
                Try Again
              </Button>
            </div>
          ) : jobs && jobs.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-6" data-testid="results-header">
                <p className="text-neutral-600" data-testid="results-count">
                  Found {jobs.length} job{jobs.length !== 1 ? 's' : ''}
                  {debouncedSearch && ` for "${debouncedSearch}"`}
                  {selectedJobType && ` in ${formatJobTypeLabel(selectedJobType)}`}
                  {selectedLocation && ` in ${selectedLocation}`}
                </p>
              </div>
              
              <div className="space-y-6" data-testid="jobs-list">
                {jobs.map((job: Job, index: number) => (
                  <JobCard 
                    key={job.id} 
                    job={{
                      id: job.id,
                      title: job.title,
                      company: job.company,
                      description: job.description,
                      jobType: job.jobType,
                      employerId: job.employerId,
                      location: job.location ?? undefined,
                      experienceLevel: job.experienceLevel ?? undefined,
                      skills: job.skills ?? undefined,
                      budget: job.budget as { min?: number; max?: number; currency?: string; type?: string } | undefined,
                      applicationsCount: job.applicationsCount ?? undefined,
                      createdAt: job.createdAt ? job.createdAt.toISOString() : new Date().toISOString()
                    }} 
                    userType={user?.userTypes?.[0]}
                    data-testid={`job-card-${index}`}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12" data-testid="no-results">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Briefcase className="w-8 h-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-800 mb-2" data-testid="no-results-title">
                  No jobs found
                </h3>
                <p className="text-neutral-600 mb-4" data-testid="no-results-message">
                  {debouncedSearch || selectedJobType || selectedLocation 
                    ? "Try adjusting your search criteria or filters"
                    : "No jobs have been posted yet"}
                </p>
                {(debouncedSearch || selectedJobType || selectedLocation) && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedJobType("");
                      setSelectedLocation("");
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
