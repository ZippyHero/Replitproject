import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Users, 
  Briefcase,
  Building,
  Calendar,
  Search,
  X,
  Palette,
  Music,
  Video,
  Camera,
  Lightbulb,
  Award,
  Plus,
  Check,
  PenTool,
  MessageSquare,
  Heart,
  Share2,
  Gamepad2,
  Zap,
  Shield,
  Filter,
  ChevronDown,
  ChevronUp,
  BookmarkPlus,
  ExternalLink,
  Star
} from "lucide-react";
import { Link } from "wouter";
import type { Job, Commission } from "@shared/schema";

interface DisplayJob {
  id: string;
  title: string;
  company: string;
  location?: string | null;
  jobType: string;
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  requirements?: string[] | string | null;
  skills?: string[] | null;
  applicationsCount?: number | null;
  postedDate?: string;
  createdAt?: Date | null;
  urgent?: boolean;
  category?: string | null;
  budget?: { min?: number; max?: number; type?: string } | null;
}

const applicationFormSchema = z.object({
  coverLetter: z.string().min(50, "Cover letter must be at least 50 characters"),
  proposedRate: z.string().optional().refine(
    (val) => !val || val.trim() === "" || /^\d+(\.\d+)?$/.test(val.trim()),
    "Proposed rate must be a valid number"
  ),
});

type ApplicationFormData = z.infer<typeof applicationFormSchema>;

export default function Jobs() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [location, setLocation] = useLocation();
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<DisplayJob | null>(null);
  const [showFilters, setShowFilters] = useState(true);
  
  // Filter states
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [remoteOnly, setRemoteOnly] = useState(false);
  
  // Commission-related state
  const [commissionSearchTerm, setCommissionSearchTerm] = useState("");
  const [selectedCommissionCategory, setSelectedCommissionCategory] = useState<string>("all");
  const [selectedCommission, setSelectedCommission] = useState<Commission | null>(null);
  
  const isOpportunitiesRoute = location === "/opportunities";
  const pageTitle = isOpportunitiesRoute ? "Opportunities" : "Jobs";

  const form = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: {
      coverLetter: "",
      proposedRate: "",
    },
  });

  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: ["/api/jobs"],
    queryFn: async () => {
      const res = await fetch("/api/jobs");
      if (!res.ok && res.status !== 401) throw new Error("Failed to fetch jobs");
      if (res.status === 401) return [];
      return res.json();
    },
    retry: false,
  });

  const { data: commissions = [], isLoading: commissionsLoading } = useQuery({
    queryKey: ['/api/commissions'],
    queryFn: async () => {
      const res = await fetch('/api/commissions');
      if (!res.ok) throw new Error('Failed to fetch commissions');
      return res.json();
    },
  });

  const mockJobs = [
    {
      id: "job-1",
      title: "Senior UI/UX Designer",
      company: "TechFlow Inc.",
      location: "Remote",
      jobType: "Full-time",
      salaryMin: 80000,
      salaryMax: 120000,
      description: "We're seeking a talented UI/UX Designer to join our growing team and help shape the future of our digital products.",
      requirements: ["5+ years of UI/UX design experience", "Proficiency in Figma and Adobe Creative Suite", "Strong portfolio showcasing web and mobile designs"],
      skills: ["UI Design", "UX Research", "Prototyping", "Figma"],
      applicationsCount: 24,
      postedDate: "2024-01-15",
      urgent: false
    },
    {
      id: "job-2", 
      title: "Brand Identity Designer",
      company: "Creative Studio X",
      location: "New York, NY",
      jobType: "Contract",
      salaryMin: 5000,
      salaryMax: 8000,
      description: "Looking for a creative brand designer to develop a complete brand identity for a new sustainable fashion startup.",
      requirements: ["3+ years in brand design", "Experience with sustainable/eco brands preferred", "Strong typography and color theory skills"],
      skills: ["Brand Design", "Logo Design", "Typography", "Illustrator"],
      applicationsCount: 12,
      postedDate: "2024-01-10",
      urgent: true
    },
    {
      id: "job-3",
      title: "3D Motion Graphics Artist",
      company: "Digital Dreams Agency",
      location: "Los Angeles, CA",
      jobType: "Part-time",
      salaryMin: 40,
      salaryMax: 65,
      description: "Join our team to create stunning 3D animations and motion graphics for high-profile advertising campaigns.",
      requirements: ["Expert level in Cinema 4D and After Effects", "2+ years of professional motion graphics experience", "Portfolio showcasing 3D animation work"],
      skills: ["3D Animation", "Motion Graphics", "Cinema 4D", "After Effects"],
      applicationsCount: 8,
      postedDate: "2024-01-08",
      urgent: false
    },
    {
      id: "job-4",
      title: "Freelance Illustration Project",
      company: "Children's Book Publisher",
      location: "Remote",
      jobType: "Project",
      salaryMin: 3000,
      salaryMax: 5000,
      description: "Seeking a talented illustrator to create artwork for an upcoming children's book series. Must have experience with character design.",
      requirements: ["Strong illustration portfolio", "Experience with children's book illustration", "Character design expertise"],
      skills: ["Illustration", "Character Design", "Digital Art", "Storytelling"],
      applicationsCount: 15,
      postedDate: "2024-01-12",
      urgent: false
    }
  ];

  const displayJobs = jobs && jobs.length > 0 ? jobs : mockJobs;

  const applyMutation = useMutation({
    mutationFn: async (data: { jobId: string; coverLetter: string; proposedRate?: number }) => {
      return await apiRequest("POST", "/api/applications", data);
    },
    onSuccess: () => {
      toast({
        title: "Application Submitted",
        description: "Your application has been sent successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      setApplyDialogOpen(false);
      form.reset();
      setSelectedJob(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit application",
        variant: "destructive",
      });
    },
  });

  const handleApplyClick = (job: DisplayJob) => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to apply for jobs",
      });
      setLocation("/signin");
      return;
    }

    if (!user?.userTypes?.includes('artist')) {
      toast({
        title: "Artists only",
        description: "Only artists can apply for jobs",
        variant: "destructive",
      });
      return;
    }

    setSelectedJob(job);
    form.reset();
    setApplyDialogOpen(true);
  };

  const handleSubmitApplication = form.handleSubmit((data) => {
    if (!selectedJob) return;

    const rate = data.proposedRate && data.proposedRate.trim() 
      ? parseFloat(data.proposedRate) 
      : undefined;

    applyMutation.mutate({
      jobId: selectedJob.id,
      coverLetter: data.coverLetter,
      proposedRate: rate,
    });
  });

  const commissionCategories = [
    { value: "digital_art", label: "Digital Art & Illustration", icon: PenTool },
    { value: "traditional_art", label: "Traditional Art & Painting", icon: Palette },
    { value: "photography", label: "Photography", icon: Camera },
    { value: "video_animation", label: "Video & Animation", icon: Video },
    { value: "music_audio", label: "Music & Audio", icon: Music },
    { value: "game_art", label: "Game Art & Design", icon: Gamepad2 },
  ];

  const filteredCommissions = commissions.filter((commission: Commission) => {
    const matchesSearch = commission.title.toLowerCase().includes(commissionSearchTerm.toLowerCase()) ||
                         commission.description.toLowerCase().includes(commissionSearchTerm.toLowerCase());
    const matchesCategory = selectedCommissionCategory === "all" || commission.category === selectedCommissionCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryLabel = (category: string) => {
    return commissionCategories.find(cat => cat.value === category)?.label || category;
  };

  const getCategoryIcon = (category: string) => {
    const categoryData = commissionCategories.find(cat => cat.value === category);
    const IconComponent = categoryData?.icon || PenTool;
    return <IconComponent className="w-4 h-4" />;
  };

  // Job type options
  const jobTypeOptions = ["Full-time", "Part-time", "Contract", "Project"];
  
  // Category options
  const categoryConfig: Record<string, { icon: typeof Palette; color: string; label: string }> = {
    illustration: { icon: Palette, color: 'purple', label: 'Illustration' },
    logo_design: { icon: Palette, color: 'blue', label: 'Logo Design' },
    character_design: { icon: Palette, color: 'green', label: 'Character Design' },
    concept_art: { icon: Lightbulb, color: 'pink', label: 'Concept Art' },
    '3d_modeling': { icon: Award, color: 'indigo', label: '3D Modeling' },
    animation: { icon: Video, color: 'pink', label: 'Animation' },
    motion_graphics: { icon: Video, color: 'red', label: 'Motion Graphics' },
    photography: { icon: Camera, color: 'yellow', label: 'Photography' },
    music: { icon: Music, color: 'teal', label: 'Music' },
    video_editing: { icon: Video, color: 'orange', label: 'Video Editing' },
    web_design: { icon: Lightbulb, color: 'emerald', label: 'Web Design' },
    other: { icon: Briefcase, color: 'gray', label: 'Other' },
  };

  // Get available categories from jobs
  const availableCategories = useMemo(() => {
    if (!displayJobs || displayJobs.length === 0) return [];
    const categories = displayJobs
      .map((job: DisplayJob) => job.category)
      .filter((category: string | undefined | null) => category) as string[];
    return Array.from(new Set(categories));
  }, [displayJobs]);

  // Filter jobs
  const filteredJobs = useMemo(() => {
    return displayJobs.filter((job: DisplayJob) => {
      // Text search
      const query = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        job.title?.toLowerCase().includes(query) ||
        job.company?.toLowerCase().includes(query) ||
        job.description?.toLowerCase().includes(query) ||
        job.skills?.some((skill: string) => skill.toLowerCase().includes(query));
      
      // Location filter
      const matchesLocation = !locationFilter ||
        job.location?.toLowerCase().includes(locationFilter.toLowerCase());
      
      // Job type filter
      const matchesJobType = selectedJobTypes.length === 0 || 
        selectedJobTypes.includes(job.jobType);
      
      // Category filter
      const matchesCategory = selectedCategories.length === 0 || 
        (job.category && selectedCategories.includes(job.category));
      
      // Remote filter
      const matchesRemote = !remoteOnly || 
        job.location?.toLowerCase().includes('remote');

      return matchesSearch && matchesLocation && matchesJobType && matchesCategory && matchesRemote;
    });
  }, [displayJobs, searchQuery, locationFilter, selectedJobTypes, selectedCategories, remoteOnly]);

  const formatSalary = (min: number, max: number, jobType: string) => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

    if (jobType === 'Project') {
      return `${formatter.format(min)} - ${formatter.format(max)}`;
    } else if (jobType === 'Part-time') {
      return `${formatter.format(min)}/hr - ${formatter.format(max)}/hr`;
    } else {
      return `${formatter.format(min)} - ${formatter.format(max)}/year`;
    }
  };

  const formatBudget = (budget?: { min?: number; max?: number; currency?: string; type?: string }) => {
    if (!budget) return null;
    const { min, max, type } = budget;
    if (min && max) {
      if (type === 'hourly') {
        return `$${min.toLocaleString()}-$${max.toLocaleString()}/hr`;
      } else {
        return `$${min.toLocaleString()}-$${max.toLocaleString()}`;
      }
    } else if (min) {
      return type === 'hourly' ? `$${min.toLocaleString()}/hr+` : `$${min.toLocaleString()}+`;
    } else if (max) {
      return type === 'hourly' ? `Up to $${max.toLocaleString()}/hr` : `Up to $${max.toLocaleString()}`;
    }
    return null;
  };

  const getJobTypeStyles = (jobType: string) => {
    switch (jobType) {
      case 'Full-time':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Part-time':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Contract':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Project':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getTimeAgo = (date: Date | string | null | undefined) => {
    if (!date) return 'Recently';
    const now = new Date();
    const posted = new Date(date);
    const diffMs = now.getTime() - posted.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setLocationFilter("");
    setSelectedJobTypes([]);
    setSelectedCategories([]);
    setRemoteOnly(false);
  };

  const hasActiveFilters = searchQuery || locationFilter || selectedJobTypes.length > 0 || selectedCategories.length > 0 || remoteOnly;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>{isOpportunitiesRoute ? "Creative Opportunities - Jobs & Commissions | ArtConnect" : "Creative Jobs - Find Work in Art, Design & Media | ArtConnect"}</title>
        <meta name="description" content={isOpportunitiesRoute ? "Find all your creative work in one place - browse jobs, commissions, and freelance opportunities from verified employers and clients." : "Browse vetted creative job opportunities in illustration, design, photography, animation, and more. Explore career paths and apply to jobs from verified employers."} />
        <meta property="og:title" content={isOpportunitiesRoute ? "Creative Opportunities - Jobs & Commissions | ArtConnect" : "Creative Jobs - Find Work in Art, Design & Media | ArtConnect"} />
        <meta property="og:description" content={isOpportunitiesRoute ? "Discover all your creative opportunities in one place. Browse jobs, commissions, and freelance work from verified employers." : "Discover creative career opportunities and learn about different art fields. Browse jobs, explore salaries, and build your creative career."} />
        <meta name="twitter:title" content={isOpportunitiesRoute ? "Creative Opportunities - Jobs & Commissions | ArtConnect" : "Creative Jobs - Find Work in Art, Design & Media | ArtConnect"} />
        <meta name="twitter:description" content={isOpportunitiesRoute ? "Find jobs, commissions, and freelance work from verified employers." : "Browse creative job opportunities in art, design, and media."} />
      </Helmet>
      
      <AIAssistant />
      <Navigation />
      
      {/* Hero Search Section - Indeed Style */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 py-8 lg:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl lg:text-4xl font-bold text-white mb-2">
              Find Your Next Creative Opportunity
            </h1>
            <p className="text-blue-100 text-sm lg:text-base">
              {displayJobs.length} jobs available for creative professionals
            </p>
          </div>
          
          {/* Main Search Bar */}
          <div className="bg-white rounded-lg shadow-xl p-2 lg:p-3">
            <div className="flex flex-col lg:flex-row gap-2 lg:gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Job title, keywords, or company"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 lg:h-14 text-base lg:text-lg border-0 focus-visible:ring-0 bg-gray-50"
                />
              </div>
              <div className="flex-1 relative">
                <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="City, state, or 'Remote'"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="pl-12 h-12 lg:h-14 text-base lg:text-lg border-0 focus-visible:ring-0 bg-gray-50"
                />
              </div>
              <Button 
                size="lg" 
                className="h-12 lg:h-14 px-8 lg:px-12 bg-blue-600 hover:bg-blue-700 text-base lg:text-lg font-semibold"
              >
                <Search className="w-5 h-5 mr-2" />
                Find Jobs
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-4 lg:gap-8 mt-6 text-sm text-blue-100">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Verified Employers</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Join 10,000+ Creatives</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
        <Tabs defaultValue="jobs" className="w-full">
          <TabsList className="mb-6 bg-white border shadow-sm">
            <TabsTrigger value="jobs" className="flex items-center gap-2 px-6">
              <Briefcase className="w-4 h-4" />
              Jobs
            </TabsTrigger>
            <TabsTrigger value="commissions" className="flex items-center gap-2 px-6">
              <PenTool className="w-4 h-4" />
              Commissions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="jobs">
            {/* Recommended for You Section - LinkedIn Style */}
            {isAuthenticated && displayJobs.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-amber-500" />
                      Recommended for you
                    </h2>
                    <p className="text-sm text-gray-500">Based on your profile and activity</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {displayJobs.slice(0, 3).map((job: DisplayJob) => (
                    <Card key={`rec-${job.id}`} className="hover:shadow-md hover:border-blue-200 transition-all bg-gradient-to-br from-white to-blue-50/30">
                      <CardContent className="p-4">
                        <div className="flex gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Building className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 truncate text-sm">{job.title}</h3>
                            <div className="flex items-center gap-2">
                              <p className="text-sm text-gray-600 truncate">{job.company}</p>
                              {(job as any).employerRating && (
                                <span className="flex items-center text-amber-500">
                                  <Star className="w-3 h-3 fill-current" />
                                  <span className="ml-0.5 text-gray-600 text-xs">
                                    {Number((job as any).employerRating.averageRating).toFixed(1)}
                                  </span>
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {job.location || 'Remote'}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-end">
                          <span className="text-xs text-gray-400">{getTimeAgo(job.createdAt || job.postedDate)}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col lg:flex-row gap-6">
              {/* Sidebar Filters - LinkedIn Style */}
              <aside className={`lg:w-72 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                <Card className="sticky top-4">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        Filters
                      </CardTitle>
                      {hasActiveFilters && (
                        <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-blue-600 hover:text-blue-700">
                          Clear all
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Remote Only */}
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="remote"
                        checked={remoteOnly}
                        onCheckedChange={(checked) => setRemoteOnly(checked as boolean)}
                      />
                      <label htmlFor="remote" className="text-sm font-medium cursor-pointer">
                        Remote only
                      </label>
                    </div>

                    {/* Job Type */}
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 mb-3">Job Type</h4>
                      <div className="space-y-2">
                        {jobTypeOptions.map((type) => (
                          <div key={type} className="flex items-center space-x-2">
                            <Checkbox 
                              id={type}
                              checked={selectedJobTypes.includes(type)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedJobTypes([...selectedJobTypes, type]);
                                } else {
                                  setSelectedJobTypes(selectedJobTypes.filter(t => t !== type));
                                }
                              }}
                            />
                            <label htmlFor={type} className="text-sm text-gray-700 cursor-pointer">
                              {type}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Category */}
                    {availableCategories.length > 0 && (
                      <div>
                        <h4 className="font-medium text-sm text-gray-900 mb-3">Category</h4>
                        <div className="space-y-2">
                          {availableCategories.map((category) => {
                            const config = categoryConfig[category];
                            if (!config) return null;
                            return (
                              <div key={category} className="flex items-center space-x-2">
                                <Checkbox 
                                  id={category}
                                  checked={selectedCategories.includes(category)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setSelectedCategories([...selectedCategories, category]);
                                    } else {
                                      setSelectedCategories(selectedCategories.filter(c => c !== category));
                                    }
                                  }}
                                />
                                <label htmlFor={category} className="text-sm text-gray-700 cursor-pointer">
                                  {config.label}
                                </label>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Post a Job CTA for employers */}
                    {user?.userTypes?.includes('employer') && (
                      <div className="pt-4 border-t">
                        <Link href="/post-job">
                          <Button className="w-full" variant="outline">
                            <Plus className="w-4 h-4 mr-2" />
                            Post a Job
                          </Button>
                        </Link>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </aside>

              {/* Job Listings */}
              <div className="flex-1 min-w-0">
                {/* Results Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'} found
                    </h2>
                    {hasActiveFilters && (
                      <p className="text-sm text-gray-500">Filtered results</p>
                    )}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="lg:hidden"
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                    {showFilters ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
                  </Button>
                </div>

                {/* Job Cards */}
                <div className="space-y-4">
                  {jobsLoading ? (
                    [...Array(4)].map((_, i) => (
                      <Card key={i} className="animate-pulse">
                        <CardContent className="p-6">
                          <div className="space-y-3">
                            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : filteredJobs.length > 0 ? (
                    filteredJobs.map((job: DisplayJob) => (
                      <Card 
                        key={job.id} 
                        className="group hover:shadow-lg hover:border-blue-200 transition-all duration-200 bg-white border border-gray-200"
                      >
                        <CardContent className="p-5 lg:p-6">
                          <div className="flex gap-4">
                            {/* Company Logo Placeholder */}
                            <div className="hidden sm:flex w-14 h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg items-center justify-center flex-shrink-0">
                              <Building className="w-7 h-7 text-blue-600" />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              {/* Job Title & Badges */}
                              <div className="flex flex-wrap items-start gap-2 mb-2">
                                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                                  {job.title}
                                </h3>
                                {job.urgent && (
                                  <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">
                                    Urgent
                                  </Badge>
                                )}
                              </div>

                              {/* Company & Location */}
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 mb-3">
                                <span className="font-medium text-gray-800">{job.company}</span>
                                {(job as any).employerRating && (
                                  <span className="flex items-center text-amber-500">
                                    <Star className="w-3.5 h-3.5 fill-current" />
                                    <span className="ml-0.5 text-gray-700 font-medium">
                                      {Number((job as any).employerRating.averageRating).toFixed(1)}
                                    </span>
                                    <span className="ml-1 text-gray-400 text-xs">
                                      ({(job as any).employerRating.reviewCount})
                                    </span>
                                  </span>
                                )}
                                {job.location && (
                                  <span className="flex items-center">
                                    <MapPin className="w-3.5 h-3.5 mr-1" />
                                    {job.location}
                                  </span>
                                )}
                                {(job.budget || (job.salaryMin && job.salaryMax)) && (
                                  <span className="flex items-center text-emerald-600 font-medium">
                                    <DollarSign className="w-3.5 h-3.5 mr-0.5" />
                                    {job.budget 
                                      ? formatBudget(job.budget)
                                      : formatSalary(job.salaryMin ?? 0, job.salaryMax ?? 0, job.jobType)
                                    }
                                  </span>
                                )}
                              </div>

                              {/* Description */}
                              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                {job.description}
                              </p>

                              {/* Tags */}
                              <div className="flex flex-wrap gap-2 mb-4">
                                <Badge className={`${getJobTypeStyles(job.jobType)} border text-xs`}>
                                  {job.jobType}
                                </Badge>
                                {job.category && (
                                  <Badge variant="secondary" className="text-xs">
                                    {job.category.split('_').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                  </Badge>
                                )}
                                {job.skills?.slice(0, 2).map((skill: string, i: number) => (
                                  <Badge key={i} variant="outline" className="text-xs bg-gray-50">
                                    {skill}
                                  </Badge>
                                ))}
                                {job.skills && job.skills.length > 2 && (
                                  <Badge variant="outline" className="text-xs bg-gray-50">
                                    +{job.skills.length - 2}
                                  </Badge>
                                )}
                              </div>

                              {/* Footer */}
                              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span className="flex items-center">
                                    <Clock className="w-3.5 h-3.5 mr-1" />
                                    {getTimeAgo(job.createdAt || job.postedDate)}
                                  </span>
                                  <span className="flex items-center">
                                    <Users className="w-3.5 h-3.5 mr-1" />
                                    {job.applicationsCount || 0} applicants
                                  </span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <Button variant="ghost" size="sm" className="text-gray-500 hover:text-blue-600">
                                    <BookmarkPlus className="w-4 h-4" />
                                  </Button>
                                  {user?.userTypes?.includes('artist') ? (
                                    <Button 
                                      size="sm" 
                                      className="bg-blue-600 hover:bg-blue-700"
                                      onClick={() => handleApplyClick(job)}
                                    >
                                      Apply Now
                                    </Button>
                                  ) : isAuthenticated ? (
                                    <Button size="sm" variant="outline" disabled>
                                      Artists Only
                                    </Button>
                                  ) : (
                                    <Button 
                                      size="sm" 
                                      className="bg-blue-600 hover:bg-blue-700"
                                      onClick={() => setLocation("/signin")}
                                    >
                                      Sign In to Apply
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="text-center py-16">
                      <CardContent>
                        <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No jobs found</h3>
                        <p className="text-gray-500 mb-6 max-w-md mx-auto">
                          {hasActiveFilters 
                            ? "Try adjusting your filters or search terms to find more opportunities."
                            : "There are currently no job postings available. Check back soon!"
                          }
                        </p>
                        {hasActiveFilters && (
                          <Button variant="outline" onClick={clearAllFilters}>
                            Clear all filters
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Commissions Tab */}
          <TabsContent value="commissions" className="space-y-6">
            {/* Search */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search commissions..."
                  value={commissionSearchTerm}
                  onChange={(e) => setCommissionSearchTerm(e.target.value)}
                  className="pl-12 h-12"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedCommissionCategory === "all" ? "default" : "outline"}
                  onClick={() => setSelectedCommissionCategory("all")}
                >
                  All
                </Button>
                {commissionCategories.slice(0, 3).map((category) => {
                  const IconComponent = category.icon;
                  return (
                    <Button
                      key={category.value}
                      variant={selectedCommissionCategory === category.value ? "default" : "outline"}
                      onClick={() => setSelectedCommissionCategory(category.value)}
                      className="hidden sm:flex items-center gap-2"
                    >
                      <IconComponent className="w-4 h-4" />
                      {category.label.split(' ')[0]}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Commission Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {commissionsLoading ? (
                <div className="col-span-2 text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : filteredCommissions.length === 0 ? (
                <Card className="col-span-2 text-center py-16">
                  <CardContent>
                    <PenTool className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No commissions found</h3>
                    <p className="text-gray-500">
                      {commissionSearchTerm 
                        ? "Try adjusting your search terms."
                        : "No commission requests available at the moment."
                      }
                    </p>
                  </CardContent>
                </Card>
              ) : filteredCommissions.map((commission: Commission) => (
                <Card key={commission.id} className="hover:shadow-lg hover:border-purple-200 transition-all">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(commission.category)}
                        <Badge variant="secondary">{getCategoryLabel(commission.category)}</Badge>
                        <Badge variant={commission.status === 'open' ? 'default' : 'outline'}>
                          {commission.status}
                        </Badge>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Heart className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="text-lg mt-2">{commission.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {commission.description}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-emerald-500" />
                        <span className="font-medium">{commission.budget}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span>{commission.timeline}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="text-sm text-gray-500">
                        Posted by {commission.clientName}
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setSelectedCommission(commission)}>
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* CTA for non-authenticated */}
        {!isAuthenticated && (
          <Card className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Ready to Find Your Next Creative Opportunity?
              </h3>
              <p className="text-gray-600 mb-6 max-w-xl mx-auto">
                Join thousands of creative professionals. Create your profile and start applying today!
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700" onClick={() => setLocation("/signup")}>
                  Get Started Free
                </Button>
                <Button size="lg" variant="outline" onClick={() => setLocation("/signin")}>
                  Sign In
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Application Dialog */}
      <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Apply for {selectedJob?.title}</DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={handleSubmitApplication} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="coverLetter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cover Letter *</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        placeholder="Tell the employer why you're a great fit for this position..."
                        rows={6}
                        className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="proposedRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Proposed Rate (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="text"
                        placeholder="Your proposed hourly or project rate in USD"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Job Details</h4>
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                  <div><strong>Company:</strong> {selectedJob?.company}</div>
                  <div><strong>Location:</strong> {selectedJob?.location || "Not specified"}</div>
                  <div><strong>Type:</strong> {selectedJob?.jobType}</div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setApplyDialogOpen(false);
                    form.reset();
                  }}
                  disabled={applyMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={applyMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {applyMutation.isPending ? "Submitting..." : "Submit Application"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AIAssistant />
    </div>
  );
}
