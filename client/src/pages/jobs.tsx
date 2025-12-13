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
import { UserDropdown } from "@/components/UserDropdown";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Users, 
  Briefcase,
  Building,
  Calendar,
  Filter,
  Search,
  X,
  GraduationCap,
  BookOpen,
  TrendingUp,
  Award,
  Palette,
  Music,
  Video,
  Camera,
  Lightbulb,
  Database,
  ArrowRight,
  ExternalLink,
  Plus,
  Edit,
  Check,
  X as CloseIcon,
  PenTool,
  MessageSquare,
  Heart,
  Share2,
  Gamepad2
} from "lucide-react";
import { Link } from "wouter";
import { getAllJobTitles } from "@shared/jobData";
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
  const [location, setLocation] = useLocation();
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<DisplayJob | null>(null);
  
  // Commission-related state
  const [commissionSearchTerm, setCommissionSearchTerm] = useState("");
  const [selectedCommissionCategory, setSelectedCommissionCategory] = useState<string>("all");
  const [selectedCommission, setSelectedCommission] = useState<Commission | null>(null);
  
  // Determine page title based on route
  const isOpportunitiesRoute = location === "/opportunities";
  const pageTitle = isOpportunitiesRoute ? "Opportunities" : "Career Hub";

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
      if (res.status === 401) return []; // Return empty array if unauthorized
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

  // Mock jobs for demonstration when no real jobs exist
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
        title: "Success",
        description: "Application submitted successfully!",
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

  // Commission categories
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


  // Filter jobs based on search query
  const filteredJobs = useMemo(() => {
    if (!searchQuery.trim()) {
      return displayJobs;
    }

    const query = searchQuery.toLowerCase();
    return displayJobs.filter((job: DisplayJob) => 
      job.title?.toLowerCase().includes(query) ||
      job.company?.toLowerCase().includes(query) ||
      job.location?.toLowerCase().includes(query) ||
      job.description?.toLowerCase().includes(query) ||
      job.jobType?.toLowerCase().includes(query) ||
      job.category?.toLowerCase().replace(/_/g, ' ').includes(query) ||
      job.skills?.some((skill: string) => skill.toLowerCase().includes(query)) ||
      (typeof job.requirements === 'string' && job.requirements.toLowerCase().includes(query)) ||
      (Array.isArray(job.requirements) && job.requirements.some((req: string) => req.toLowerCase().includes(query)))
    );
  }, [displayJobs, searchQuery]);



  // Get unique categories that have job postings
  const availableCategories = useMemo(() => {
    if (!displayJobs || displayJobs.length === 0) return [];
    
    const categories = displayJobs
      .map((job: DisplayJob) => job.category)
      .filter((category: string | undefined | null) => category) as string[];
    
    return Array.from(new Set(categories));
  }, [displayJobs]);

  // Category configuration for icons and colors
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
    
    const { min, max, currency, type } = budget;
    const symbol = currency === 'USD' ? '$' : currency;
    
    if (min && max) {
      if (type === 'hourly') {
        return `${symbol}${min.toLocaleString()}-${symbol}${max.toLocaleString()}/hr`;
      } else {
        return `${symbol}${min.toLocaleString()}-${symbol}${max.toLocaleString()}`;
      }
    } else if (min) {
      return type === 'hourly' ? `${symbol}${min.toLocaleString()}/hr+` : `${symbol}${min.toLocaleString()}+`;
    } else if (max) {
      return type === 'hourly' ? `Up to ${symbol}${max.toLocaleString()}/hr` : `Up to ${symbol}${max.toLocaleString()}`;
    }
    
    return null;
  };

  const getJobTypeColor = (jobType: string) => {
    switch (jobType) {
      case 'Full-time':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Part-time':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Contract':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Project':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-neutral-100 text-neutral-800 border-neutral-200';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="jobs-page">
      <Helmet>
        <title>{isOpportunitiesRoute ? "Creative Opportunities - Jobs & Commissions | ArtConnect" : "Creative Jobs - Find Work in Art, Design & Media | ArtConnect"}</title>
        <meta name="description" content={isOpportunitiesRoute ? "Find all your creative work in one place - browse jobs, commissions, and freelance opportunities from verified employers and clients." : "Browse vetted creative job opportunities in illustration, design, photography, animation, and more. Explore career paths and apply to jobs from verified employers."} />
        <meta property="og:title" content={isOpportunitiesRoute ? "Creative Opportunities - Jobs & Commissions | ArtConnect" : "Creative Jobs - Find Work in Art, Design & Media | ArtConnect"} />
        <meta property="og:description" content={isOpportunitiesRoute ? "Discover all your creative opportunities in one place. Browse jobs, commissions, and freelance work from verified employers." : "Discover creative career opportunities and learn about different art fields. Browse jobs, explore salaries, and build your creative career."} />
        <meta name="twitter:title" content={isOpportunitiesRoute ? "Creative Opportunities - Jobs & Commissions | ArtConnect" : "Creative Jobs - Find Work in Art, Design & Media | ArtConnect"} />
      </Helmet>
      {/* AI Assistant Widget */}
      <AIAssistant />
      
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8" data-testid="jobs-header">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-inter font-bold text-neutral-800 mb-2" data-testid="jobs-title">
                {pageTitle}
              </h1>
              <p className="text-lg text-neutral-600" data-testid="jobs-subtitle">
                {isOpportunitiesRoute 
                  ? "Find jobs and commissions in one place - all your creative work opportunities"
                  : "Explore opportunities and learn about creative career paths"}
              </p>
            </div>
          </div>

          {/* Understanding Jobs vs Commissions */}
          {isOpportunitiesRoute && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <Card className="border-2 border-blue-200 bg-blue-50" data-testid="jobs-explanation">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-600" />
                    <CardTitle className="text-lg">Jobs</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-700 mb-3">
                    Long-term employment opportunities with companies and organizations. These are ongoing positions like full-time, part-time, or contract roles.
                  </p>
                  <div className="space-y-1 text-xs text-neutral-600">
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Regular salary or hourly wage</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Ongoing work relationship</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Often includes benefits</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-purple-200 bg-purple-50" data-testid="commissions-explanation">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <PenTool className="w-5 h-5 text-purple-600" />
                    <CardTitle className="text-lg">Commissions</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-700 mb-3">
                    One-time custom creative projects posted by clients. These are specific pieces of work like illustrations, logos, or custom artwork.
                  </p>
                  <div className="space-y-1 text-xs text-neutral-600">
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Project-based payment</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Specific deliverable</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Flexible timeline</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Tabs for Jobs and Commissions */}
          <Tabs defaultValue="jobs" className="w-full" data-testid="career-tabs">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="jobs" className="flex items-center space-x-2" data-testid="jobs-tab">
                <Briefcase className="w-4 h-4" />
                <span>Find Jobs</span>
              </TabsTrigger>
              <TabsTrigger value="commissions" className="flex items-center space-x-2" data-testid="commissions-tab">
                <PenTool className="w-4 h-4" />
                <span>Commissions</span>
              </TabsTrigger>
            </TabsList>

            {/* Job Listings Tab */}
            <TabsContent value="jobs" className="space-y-6" data-testid="job-listings">
              {/* For Job Seekers - Quick Access with Post Job Button */}
              {user?.userTypes?.includes('employer') && (
                <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-semibold text-neutral-800 mb-2">
                          Looking for Creative Work?
                        </h2>
                        <p className="text-neutral-600">
                          Find immediate opportunities that match your skills and experience level.
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Link href="/post-job">
                          <Button className="flex items-center space-x-2" data-testid="post-job-button-find-jobs">
                            <Plus className="w-4 h-4" />
                            <span>Post a Job</span>
                          </Button>
                        </Link>
                        <Briefcase className="w-12 h-12 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Combined Search Bar and Quick Filters */}
              <Card className="mb-6 border-2 border-blue-200 bg-blue-50" data-testid="filter-bar">
                <CardContent className="p-4">
                  <div className="space-y-4">
                    {/* Search Bar */}
                    <div className="flex items-center space-x-4">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <Input
                          type="text"
                          placeholder="Search jobs, companies, skills..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 pr-4 bg-white"
                          data-testid="job-search-input"
                        />
                      </div>
                      {searchQuery && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSearchQuery("")}
                          data-testid="clear-search-button"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    {/* Quick Filters for Creative Jobs */}
                    {availableCategories.length > 0 && (
                      <div className="flex flex-col gap-3">
                        <span className="text-sm font-medium text-neutral-700">Quick Filters - Popular Creative Jobs:</span>
                        <div className="flex flex-wrap gap-2">
                          {availableCategories.map((category) => {
                            const config = categoryConfig[category];
                            if (!config) return null;
                            
                            const Icon = config.icon;
                            return (
                              <Button
                                key={category}
                                variant="outline"
                                size="sm"
                                onClick={() => setSearchQuery(config.label)}
                                className={`hover:bg-${config.color}-50 hover:border-${config.color}-300 bg-white`}
                                data-testid={`filter-${category}`}
                              >
                                <Icon className="w-3 h-3 mr-1" />
                                {config.label}
                              </Button>
                            );
                          })}
                          {availableCategories.length > 0 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSearchQuery("")}
                              className="hover:bg-gray-50 hover:border-gray-300 bg-white"
                              data-testid="filter-clear-all"
                            >
                              <X className="w-3 h-3 mr-1" />
                              Clear All
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Search Results Info */}
                    {searchQuery && (
                      <div className="pt-3 border-t border-neutral-200">
                        <span className="text-sm text-neutral-600" data-testid="search-results-info">
                          {filteredJobs.length === 0 
                            ? `No jobs found for "${searchQuery}"` 
                            : `Found ${filteredJobs.length} job${filteredJobs.length !== 1 ? 's' : ''} for "${searchQuery}"`
                          }
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Jobs Grid */}
              <div className="space-y-6" data-testid="jobs-list">
                {jobsLoading ? (
                  <div className="space-y-4">
                    {[...Array(6)].map((_, i) => (
                      <Card key={i} className="animate-pulse" data-testid={`job-skeleton-${i}`}>
                        <CardContent className="p-6">
                          <div className="space-y-3">
                            <div className="h-6 bg-neutral-200 rounded w-3/4"></div>
                            <div className="h-4 bg-neutral-200 rounded w-1/2"></div>
                            <div className="h-4 bg-neutral-200 rounded w-full"></div>
                            <div className="flex space-x-2">
                              <div className="h-6 bg-neutral-200 rounded w-16"></div>
                              <div className="h-6 bg-neutral-200 rounded w-20"></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredJobs && filteredJobs.length > 0 ? (
                  <div className="space-y-4">
                    {filteredJobs.map((job: DisplayJob, index: number) => (
                      <Card key={job.id} className="hover:shadow-lg transition-shadow duration-200 border border-neutral-200" data-testid={`job-card-${index}`}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2">
                                <h3 className="text-xl font-semibold text-neutral-800 mb-1" data-testid={`job-title-${index}`}>
                                  {job.title}
                                  {job.urgent && (
                                    <Badge className="ml-2 bg-red-100 text-red-800 text-xs">Urgent</Badge>
                                  )}
                                </h3>
                              </div>
                              
                              <div className="flex items-center space-x-4 mb-3 text-sm text-neutral-600">
                                <span className="flex items-center" data-testid={`job-company-${index}`}>
                                  <Building className="w-4 h-4 mr-1" />
                                  {job.company}
                                </span>
                                {job.location && (
                                  <span className="flex items-center" data-testid={`job-location-${index}`}>
                                    <MapPin className="w-4 h-4 mr-1" />
                                    {job.location}
                                  </span>
                                )}
                                {(job.budget || (job.salaryMin && job.salaryMax)) && (
                                  <span className="flex items-center" data-testid={`job-salary-${index}`}>
                                    <DollarSign className="w-4 h-4 mr-1" />
                                    {job.budget 
                                      ? formatBudget(job.budget)
                                      : formatSalary(job.salaryMin ?? 0, job.salaryMax ?? 0, job.jobType)
                                    }
                                  </span>
                                )}
                              </div>

                              <p className="text-neutral-700 mb-4 line-clamp-2" data-testid={`job-description-${index}`}>
                                {job.description}
                              </p>

                              <div className="flex flex-wrap gap-2 mb-4">
                                {job.category && (
                                  <Badge 
                                    className="bg-purple-100 text-purple-800 border-purple-200"
                                    data-testid={`job-category-${index}`}
                                  >
                                    {job.category.split('_').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                  </Badge>
                                )}
                                <Badge 
                                  className={`${getJobTypeColor(job.jobType)} border`}
                                  data-testid={`job-type-${index}`}
                                >
                                  {job.jobType}
                                </Badge>
                                {job.skills?.slice(0, 3).map((skill: string, skillIndex: number) => (
                                  <Badge key={skillIndex} variant="secondary" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                                {job.skills && job.skills.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{job.skills.length - 3} more
                                  </Badge>
                                )}
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4 text-sm text-neutral-500">
                                  <span className="flex items-center" data-testid={`job-applicants-${index}`}>
                                    <Users className="w-4 h-4 mr-1" />
                                    {job.applicationsCount || 0} applicants
                                  </span>
                                  <span className="flex items-center" data-testid={`job-posted-${index}`}>
                                    <Calendar className="w-4 h-4 mr-1" />
                                    Posted {new Date(job.createdAt || job.postedDate || new Date()).toLocaleDateString()}
                                  </span>
                                </div>
                                {user?.userTypes?.includes('artist') ? (
                                  <Button 
                                    size="sm" 
                                    className="bg-primary hover:bg-primary/90"
                                    onClick={() => handleApplyClick(job)}
                                    data-testid={`apply-button-${index}`}
                                  >
                                    Apply Now
                                  </Button>
                                ) : isAuthenticated ? (
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    disabled
                                    data-testid={`artist-only-${index}`}
                                  >
                                    Artists Only
                                  </Button>
                                ) : (
                                  <Button 
                                    size="sm" 
                                    className="bg-primary hover:bg-primary/90"
                                    onClick={() => setLocation("/signin")}
                                    data-testid={`signin-to-apply-${index}`}
                                  >
                                    Sign In to Apply
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="text-center py-12">
                    <CardContent>
                      <Briefcase className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-2">No jobs found</h3>
                      <p className="text-neutral-600 mb-6">
                        {searchQuery 
                          ? `No jobs found matching "${searchQuery}". Try adjusting your search terms or clear the search to see all jobs.`
                          : "There are currently no job postings available. Check back soon for new opportunities!"
                        }
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        {searchQuery && (
                          <Button
                            variant="outline"
                            onClick={() => setSearchQuery("")}
                            data-testid="clear-search-no-results"
                          >
                            Clear Search
                          </Button>
                        )}
                        {isAuthenticated && (
                          <Link href="/post-job">
                            <Button>Post the First Job</Button>
                          </Link>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Commissions Tab */}
            <TabsContent value="commissions" className="space-y-6" data-testid="commission-listings">
              <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
                <CardContent className="p-4">
                  <p className="text-sm text-purple-900">
                    <strong>Browse Commission Requests:</strong> Find custom creative work opportunities posted by clients. Filter by category, search for specific projects, and apply to commissions that match your skills.
                  </p>
                </CardContent>
              </Card>

              {/* Search and Filters */}
              <div className="mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <Input
                        placeholder="Search commissions..."
                        value={commissionSearchTerm}
                        onChange={(e) => setCommissionSearchTerm(e.target.value)}
                        className="pl-10"
                        data-testid="search-commissions"
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant={selectedCommissionCategory === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCommissionCategory("all")}
                      data-testid="filter-all-commissions"
                    >
                      All
                    </Button>
                    {commissionCategories.map((category) => {
                      const IconComponent = category.icon;
                      return (
                        <Button
                          key={category.value}
                          variant={selectedCommissionCategory === category.value ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCommissionCategory(category.value)}
                          className="hidden md:flex items-center gap-2"
                          data-testid={`filter-${category.value}`}
                        >
                          <IconComponent className="w-4 h-4" />
                          {category.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Commission Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {commissionsLoading ? (
                  <div className="col-span-2 text-center py-12">
                    <p className="text-neutral-600">Loading commissions...</p>
                  </div>
                ) : filteredCommissions.length === 0 ? (
                  <div className="col-span-2 text-center py-12">
                    <Card>
                      <CardContent className="p-8">
                        <PenTool className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-neutral-800 mb-2">No commissions found</h3>
                        <p className="text-neutral-600">
                          {commissionSearchTerm 
                            ? `No commissions matching "${commissionSearchTerm}". Try adjusting your search.`
                            : "No commission requests available at the moment. Check back soon!"
                          }
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                ) : filteredCommissions.map((commission: Commission) => (
                  <Card key={commission.id} className="hover:shadow-lg transition-shadow" data-testid={`commission-card-${commission.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2 mb-2">
                          {getCategoryIcon(commission.category)}
                          <Badge variant="secondary">{getCategoryLabel(commission.category)}</Badge>
                          <Badge 
                            variant={commission.status === 'open' ? 'default' : 'outline'}
                          >
                            {commission.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" data-testid="save-commission">
                            <Heart className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid="share-commission">
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <CardTitle className="text-xl">{commission.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-neutral-600 mb-4 line-clamp-3">
                        {commission.description}
                      </p>
                      
                      {commission.style && (
                        <div className="mb-4">
                          <h4 className="font-medium text-sm text-neutral-700 mb-1">Style Preference:</h4>
                          <p className="text-sm text-neutral-600">{commission.style}</p>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-green-500" />
                          <span className="font-medium">{commission.budget}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-500" />
                          <span>{commission.timeline}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-purple-500" />
                          <span>0 applications</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-orange-500" />
                          <span>Remote</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div>
                          <p className="text-sm text-neutral-500">Posted by {commission.clientName}</p>
                          <p className="text-xs text-neutral-400">{new Date(commission.createdAt || new Date()).toLocaleDateString()}</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setSelectedCommission(commission)}
                          data-testid="view-commission-details"
                        >
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Call to Action for Non-authenticated Users */}
        {!isAuthenticated && (
          <Card className="mt-8 bg-gradient-to-r from-primary/5 to-secondary/5 border-0" data-testid="cta-section">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-inter font-bold text-neutral-800 mb-4">
                Ready to Find Your Next Creative Opportunity?
              </h3>
              <p className="text-lg text-neutral-600 mb-6 max-w-2xl mx-auto">
                Join thousands of creative professionals who have found their perfect job through ArtConnect.
                Create your profile and start applying today!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={() => window.location.href = "/api/login"}>
                  Get Started Today
                </Button>
                <Button size="lg" variant="outline" onClick={() => setLocation("#featured")}>
                  Learn More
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
            <DialogTitle>Apply for {selectedJob?.title}</DialogTitle>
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

              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-md">
                <h4 className="font-semibold mb-2">Job Details</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <strong>Company:</strong> {selectedJob?.company}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <strong>Location:</strong> {selectedJob?.location || "Not specified"}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <strong>Type:</strong> {selectedJob?.jobType}
                </p>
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
                  className="bg-emerald-600 hover:bg-emerald-700"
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