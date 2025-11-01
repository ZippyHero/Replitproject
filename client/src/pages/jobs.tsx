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
  const [careerSearchQuery, setCareerSearchQuery] = useState("");
  const [expandedFields, setExpandedFields] = useState<Set<number>>(new Set());
  const [editingField, setEditingField] = useState<number | null>(null);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [customJobTitles, setCustomJobTitles] = useState<{[key: number]: string[]}>({});
  const [location, setLocation] = useLocation();
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  
  // Commission-related state
  const [commissionSearchTerm, setCommissionSearchTerm] = useState("");
  const [selectedCommissionCategory, setSelectedCommissionCategory] = useState<string>("all");
  const [selectedCommission, setSelectedCommission] = useState<any | null>(null);
  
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
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit application",
        variant: "destructive",
      });
    },
  });

  const handleApplyClick = (job: any) => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to apply for jobs",
      });
      setLocation("/signin");
      return;
    }

    if (user?.userType !== 'artist') {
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

  const filteredCommissions = commissions.filter((commission: any) => {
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

  const creativeFields = [
    {
      title: "Traditional & Fine Arts",
      genre: "Traditional & Fine Arts",
      icon: <Palette className="w-8 h-8 text-amber-600" />,
      description: "Classical artistic techniques and mediums with timeless appeal and personal expression",
      roles: ["Portrait Painter ($30-80K)", "Landscape Painter ($25-70K)", "Abstract Artist ($20-90K)", "Muralist ($35-85K)", "Commissioned Fine Artist ($25-100K)", "Watercolor Illustrator ($30-75K)", "Oil Painter ($25-85K)", "Acrylic Painter ($25-75K)", "Mixed Media Artist ($30-80K)", "Printmaker ($28-65K)", "Charcoal Artist ($25-60K)", "Pastel Artist ($30-70K)", "Art Exhibition Artist ($25-120K)", "Still Life Painter ($25-65K)", "Urban Sketcher ($20-55K)", "Figure Drawing Artist ($25-70K)", "Plein Air Painter ($25-75K)", "Calligrapher ($30-65K)", "Book Illustrator ($35-85K)", "Children's Book Illustrator ($40-90K)"],
      averageSalary: "$20K - $120K",
      growthRate: "Steady",
      skills: ["Drawing", "Painting", "Art History", "Color Theory", "Composition", "Traditional Media"],
      education: "Fine Arts degree or extensive portfolio and training",
      dailyTasks: ["Creating original artwork", "Commissioning portraits", "Teaching art classes", "Preparing for exhibitions"]
    },
    {
      title: "Digital Art & Design",
      genre: "Digital Art & Design",
      icon: <Palette className="w-8 h-8 text-purple-600" />,
      description: "Modern digital creation with cutting-edge tools and technology integration",
      roles: ["UI/UX Designer ($48-192K)", "Digital Painter ($45-95K)", "Graphic Designer ($37-103K)", "Web Designer ($50-100K)", "Digital Matte Painter ($70-140K)", "Vector Artist ($40-85K)", "Pixel Artist ($35-80K)", "Mobile Game Artist ($55-120K)", "Motion Graphics Artist ($65-125K)", "VR/AR Artist ($70-160K)", "NFT Artist ($30-210K)", "Video Game Texture Artist ($50-110K)", "Game Environment Artist ($60-140K)", "Game Prop Artist ($50-105K)", "Logo Designer ($40-90K)", "Emote/Sticker Artist ($25-75K)", "Social Media Content Illustrator ($35-85K)", "Digital Children's Book Illustrator ($45-95K)"],
      averageSalary: "$25K - $210K",
      growthRate: "Very High",
      skills: ["Adobe Creative Suite", "Figma", "Digital Painting", "Typography", "AI Tools", "3D Software"],
      education: "Bachelor's in Design or self-taught portfolio",
      dailyTasks: ["Creating visual mockups", "Collaborating with development teams", "User research and testing", "Brand identity development"]
    },
    {
      title: "Illustration & Concept Design",
      genre: "Digital Art & Design",
      icon: <Lightbulb className="w-8 h-8 text-green-600" />,
      description: "Visual storytelling and creative concept development for various media",
      roles: ["Character Designer ($50-120K)", "Creature Designer ($55-125K)", "Concept Artist - Video Games ($60-140K)", "Concept Artist - Film ($65-150K)", "Storyboard Artist ($55-130K)", "Comic Book Artist ($30-100K)", "Graphic Novel Illustrator ($35-95K)", "Manga Artist ($25-85K)", "Fantasy Map Illustrator ($30-80K)", "Editorial Illustrator ($40-90K)", "Medical Illustrator ($60-130K)", "Scientific Illustrator ($50-110K)", "Botanical Illustrator ($35-85K)", "Product Illustrator ($45-95K)", "Advertising Illustrator ($50-110K)", "Packaging Illustrator ($45-100K)", "Fashion Illustrator ($40-95K)", "Infographic Illustrator ($45-100K)", "Coloring Book Artist ($25-65K)", "Caricature Artist ($20-60K)"],
      averageSalary: "$20K - $150K",
      growthRate: "High Growth",
      skills: ["Concept Development", "Storytelling", "Character Design", "Digital Illustration", "Traditional Drawing"],
      education: "Art degree or strong portfolio",
      dailyTasks: ["Concept development", "Character design", "Storyboarding", "Client collaboration"]
    },
    {
      title: "3D Art & Sculpture",
      genre: "Traditional & Fine Arts",
      icon: <Award className="w-8 h-8 text-stone-600" />,
      description: "Three-dimensional creation from traditional sculpture to digital modeling",
      roles: ["Clay Sculptor ($30-85K)", "Stone Sculptor ($35-90K)", "Metal Sculptor ($40-95K)", "Wood Sculptor ($30-80K)", "Glass Artist ($35-90K)", "Ceramics/Pottery Artist ($25-70K)", "Resin Sculptor ($30-75K)", "3D Modeler - Games/Film ($55-140K)", "3D Character Artist ($60-150K)", "3D Environment Artist ($65-145K)", "Stop-Motion Puppet Maker ($45-100K)", "Miniature Model Maker ($35-85K)", "Toy Designer ($45-105K)", "Prop Fabricator ($40-95K)", "Jewelry Designer ($35-90K)", "Mask Maker ($30-75K)", "Figurine Painter ($25-65K)", "Architectural Model Maker ($45-100K)", "Set Designer ($50-120K)", "Themed Sculpture Installer ($40-95K)"],
      averageSalary: "$25K - $150K",
      growthRate: "High Growth",
      skills: ["3D Modeling", "Sculpting", "Maya", "Blender", "ZBrush", "Material Knowledge", "Fabrication"],
      education: "Fine Arts degree with sculpture focus or apprenticeship",
      dailyTasks: ["Sculpting and modeling", "Material preparation", "Gallery installations", "Commission work"]
    },
    {
      title: "Animation & Motion Graphics",
      genre: "Digital Art & Design", 
      icon: <Video className="w-8 h-8 text-red-600" />,
      description: "Bringing art to life through movement, storytelling, and visual effects",
      roles: ["2D Animator ($50-110K)", "Special Effects Artist ($57-175K)", "Motion Graphics Designer ($65-125K)", "Video Editor ($37-146K)", "VFX Artist ($70-150K)", "2D Cutout Animation Artist ($45-105K)", "Stop-Motion Animator ($50-120K)", "Character Animator ($55-130K)", "Technical Animator ($65-145K)", "Compositing Artist ($60-135K)"],
      averageSalary: "$37K - $175K",
      growthRate: "Very High",
      skills: ["After Effects", "Maya", "Cinema 4D", "Storytelling", "Animation Principles", "Compositing"],
      education: "Film/Animation degree or strong demo reel",
      dailyTasks: ["Storyboarding sequences", "Creating animations and effects", "Video editing and color correction", "Project planning and timelines"]
    },
    {
      title: "Photography & Video",
      genre: "Traditional & Fine Arts",
      icon: <Camera className="w-8 h-8 text-green-600" />,
      description: "Capturing and creating visual stories through advanced imaging and editing",
      roles: ["Commercial Photographer ($40-120K)", "Video Editor ($39-146K)", "Cinematographer ($55-140K)", "Photo Retoucher ($35-85K)", "Wedding Photographer ($30-100K)", "Product Photographer ($40-95K)", "Portrait Photographer ($30-85K)", "Event Photographer ($25-75K)", "Documentary Filmmaker ($35-120K)", "Drone Photographer ($40-90K)"],
      averageSalary: "$25K - $146K",
      growthRate: "Moderate Growth",
      skills: ["Camera Operation", "Lightroom", "Premiere Pro", "Lighting", "Composition", "Color Grading"],
      education: "Photography degree or professional portfolio",
      dailyTasks: ["Photo shoots and direction", "Image editing and retouching", "Client meetings and planning", "Equipment maintenance"]
    },
    {
      title: "Music & Audio Production",
      genre: "Traditional & Fine Arts",
      icon: <Music className="w-8 h-8 text-blue-600" />,
      description: "Creating and producing sonic experiences, compositions, and audio content",
      roles: ["Music Producer ($25-200K)", "Sound Designer ($45-110K)", "Audio Engineer ($40-95K)", "Composer ($35-150K)", "Mixing Engineer ($40-120K)", "Mastering Engineer ($45-130K)", "Podcast Producer ($35-85K)", "Foley Artist ($40-90K)", "Music Supervisor ($50-140K)", "Jingle Writer ($30-100K)"],
      averageSalary: "$25K - $200K",
      growthRate: "Growing",
      skills: ["DAW Software", "Mixing", "Music Theory", "Sound Engineering", "Audio Post-Production"],
      education: "Music degree or extensive portfolio and experience",
      dailyTasks: ["Recording and mixing audio", "Creating original compositions", "Sound editing and mastering", "Client consultations"]
    },
    {
      title: "Game Development Arts",
      genre: "Digital Art & Design",
      icon: <Award className="w-8 h-8 text-indigo-600" />,
      description: "Creating immersive visual experiences for interactive entertainment and VR",
      roles: ["Game Artist ($55-130K)", "Environment Artist ($60-140K)", "Character Designer ($50-120K)", "UI Designer - Games ($65-135K)", "Technical Artist ($70-150K)", "Lighting Artist ($60-130K)", "Concept Artist - Games ($60-140K)", "Texture Artist ($50-110K)", "VFX Artist - Games ($65-145K)", "Level Designer ($55-125K)"],
      averageSalary: "$50K - $150K",
      growthRate: "Very High",
      skills: ["Unity", "Unreal Engine", "3D Modeling", "Concept Art", "Game Design", "Technical Implementation"],
      education: "Game development degree or strong portfolio",
      dailyTasks: ["Asset creation", "Environment design", "Character modeling", "Technical implementation"]
    },
    {
      title: "Applied & Commercial Arts",
      genre: "Digital Art & Design",
      icon: <Lightbulb className="w-8 h-8 text-teal-600" />,
      description: "Artistic skills applied to commercial products and custom client work",
      roles: ["Tattoo Artist ($30-100K)", "Henna Artist ($20-60K)", "T-shirt Graphic Artist ($25-70K)", "Poster Designer ($35-85K)", "Album Cover Artist ($40-95K)", "Book Cover Artist ($35-90K)", "Custom Sneaker Artist ($25-75K)", "Vehicle Wrap Designer ($40-90K)", "Wall Decal Illustrator ($30-75K)", "Merchandise Illustrator ($35-80K)", "Greeting Card Artist ($25-65K)", "Stationery Designer ($30-75K)", "Board Game Illustrator ($35-85K)", "Trading Card Artist ($40-95K)", "Puzzle Artwork Creator ($30-70K)", "Menu Illustrator ($25-60K)", "Festival Art Vendor ($20-80K)", "Custom Portrait Artist ($25-85K)", "Sign Painter ($30-75K)", "Live Event Painter ($40-120K)"],
      averageSalary: "$20K - $120K",
      growthRate: "Steady Growth",
      skills: ["Custom Design", "Client Relations", "Brand Design", "Production Techniques", "Marketing"],
      education: "Art training or portfolio-based experience",
      dailyTasks: ["Custom design work", "Client consultations", "Production coordination", "Marketing and promotion"]
    },
    {
      title: "Emerging Creative Tech",
      genre: "Digital Art & Design",
      icon: <Lightbulb className="w-8 h-8 text-pink-600" />,
      description: "Cutting-edge creative roles integrating AI, blockchain, and new technologies",
      roles: ["AI Prompt Engineer - Creative ($60-140K)", "Content Creator/Strategist ($50-120K)", "Social Media Designer ($40-90K)", "UX Content Strategist ($55-125K)", "VR Experience Designer ($70-160K)", "AR Content Creator ($65-150K)", "Blockchain Artist ($40-180K)", "Digital Fashion Designer ($50-130K)", "Metaverse Content Creator ($55-140K)", "Interactive Media Artist ($60-135K)"],
      averageSalary: "$40K - $180K",
      growthRate: "Explosive Growth",
      skills: ["AI Tools", "Emerging Tech", "Digital Platforms", "Blockchain", "Creative Strategy", "Innovation"],
      education: "Adaptable learning and portfolio focus",
      dailyTasks: ["Technology integration", "Creative strategy", "Platform optimization", "Innovation research"]
    }
  ];

  // Filter jobs based on search query
  const filteredJobs = useMemo(() => {
    if (!searchQuery.trim()) {
      return displayJobs;
    }

    const query = searchQuery.toLowerCase();
    return displayJobs.filter((job: any) => 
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

  // Filter creative fields based on career search query
  const filteredCreativeFields = useMemo(() => {
    if (!careerSearchQuery.trim()) {
      return creativeFields;
    }

    const query = careerSearchQuery.toLowerCase();
    return creativeFields.filter((field) => 
      field.title.toLowerCase().includes(query) ||
      field.genre.toLowerCase().includes(query) ||
      field.description.toLowerCase().includes(query) ||
      field.roles.some((role) => role.toLowerCase().includes(query)) ||
      field.skills.some((skill) => skill.toLowerCase().includes(query)) ||
      field.dailyTasks.some((task) => task.toLowerCase().includes(query))
    );
  }, [creativeFields, careerSearchQuery]);

  // Get unique genres for filter suggestions
  const genres = useMemo(() => {
    return Array.from(new Set(creativeFields.map(field => field.genre)));
  }, [creativeFields]);

  // Get unique categories that have job postings
  const availableCategories = useMemo(() => {
    if (!displayJobs || displayJobs.length === 0) return [];
    
    const categories = displayJobs
      .map((job: any) => job.category)
      .filter((category: string | undefined) => category) as string[];
    
    return Array.from(new Set(categories));
  }, [displayJobs]);

  // Category configuration for icons and colors
  const categoryConfig: Record<string, { icon: any; color: string; label: string }> = {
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

          {/* Understanding Jobs vs Commissions vs Explore Careers */}
          {isOpportunitiesRoute && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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

              <Card className="border-2 border-emerald-200 bg-emerald-50" data-testid="careers-explanation">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-emerald-600" />
                    <CardTitle className="text-lg">Explore Careers</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-700 mb-3">
                    Learn about different creative career paths and what it takes to succeed. Research salaries, skills, and job titles across the creative industry.
                  </p>
                  <div className="space-y-1 text-xs text-neutral-600">
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Salary ranges & career info</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Required skills & education</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-600" />
                      <span>Industry insights</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Tabs for Job Seekers vs Career Education */}
          <Tabs defaultValue="jobs" className="w-full" data-testid="career-tabs">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="jobs" className="flex items-center space-x-2" data-testid="jobs-tab">
                <Briefcase className="w-4 h-4" />
                <span>Find Jobs</span>
              </TabsTrigger>
              <TabsTrigger value="commissions" className="flex items-center space-x-2" data-testid="commissions-tab">
                <PenTool className="w-4 h-4" />
                <span>Commissions</span>
              </TabsTrigger>
              <TabsTrigger value="learn" className="flex items-center space-x-2" data-testid="learn-tab">
                <GraduationCap className="w-4 h-4" />
                <span>Explore Careers</span>
              </TabsTrigger>
            </TabsList>

            {/* Career Education Tab */}
            <TabsContent value="learn" className="space-y-6" data-testid="career-education">
              {/* Intro Section */}
              <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Lightbulb className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-lg font-semibold text-neutral-800 mb-1">
                        Discover Your Creative Path
                      </h2>
                      <p className="text-neutral-600 text-sm mb-3">
                        Explore diverse creative career opportunities and learn what it takes to succeed.
                      </p>
                      <div className="flex flex-wrap gap-2 items-center">
                        <Badge variant="secondary" className="bg-purple-100 text-purple-800 text-xs">Career Planning</Badge>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">Skill Development</Badge>
                        <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">Industry Insights</Badge>
                        <Link href="/sources">
                          <Button variant="link" size="sm" className="text-purple-600 hover:text-purple-700 p-0 h-auto text-xs">
                            <Database className="w-3 h-3 mr-1" />
                            View Data Sources
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Combined Search Bar and Quick Filters */}
              <Card className="border-2 border-emerald-200 bg-emerald-50">
                <CardContent className="p-3">
                  <div className="space-y-3">
                    {/* Search Bar */}
                    <div className="flex items-center space-x-3">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <Input
                          type="text"
                          placeholder="Search careers, roles, or skills..."
                          value={careerSearchQuery}
                          onChange={(e) => setCareerSearchQuery(e.target.value)}
                          className="pl-10 pr-4 bg-white text-sm"
                          data-testid="career-search-input"
                        />
                      </div>
                      {careerSearchQuery && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCareerSearchQuery("")}
                          data-testid="clear-career-search"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    {/* Quick Filters */}
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-medium text-neutral-700">Quick Filters:</span>
                      <div className="flex flex-wrap gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("UI UX Design")}
                          className="hover:bg-purple-50 hover:border-purple-300 bg-white"
                          data-testid="career-filter-ui-ux"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          UI/UX Design
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Graphic Design")}
                          className="hover:bg-blue-50 hover:border-blue-300 bg-white"
                          data-testid="career-filter-graphic-design"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          Graphic Design
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Illustration")}
                          className="hover:bg-green-50 hover:border-green-300 bg-white"
                          data-testid="career-filter-illustration"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          Illustration
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Video Animation")}
                          className="hover:bg-red-50 hover:border-red-300 bg-white"
                          data-testid="career-filter-video-animation"
                        >
                          <Video className="w-3 h-3 mr-1" />
                          Video & Animation
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Photography")}
                          className="hover:bg-yellow-50 hover:border-yellow-300 bg-white"
                          data-testid="career-filter-photography"
                        >
                          <Camera className="w-3 h-3 mr-1" />
                          Photography
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("3D Arts")}
                          className="hover:bg-indigo-50 hover:border-indigo-300 bg-white"
                          data-testid="career-filter-3d-arts"
                        >
                          <Award className="w-3 h-3 mr-1" />
                          3D Arts
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Music Audio Production")}
                          className="hover:bg-teal-50 hover:border-teal-300 bg-white"
                          data-testid="career-filter-music-audio"
                        >
                          <Music className="w-3 h-3 mr-1" />
                          Music & Audio
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Traditional Fine Arts")}
                          className="hover:bg-amber-50 hover:border-amber-300 bg-white"
                          data-testid="career-filter-traditional-arts"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          Traditional Arts
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Digital Art")}
                          className="hover:bg-pink-50 hover:border-pink-300 bg-white"
                          data-testid="career-filter-digital-art"
                        >
                          <Lightbulb className="w-3 h-3 mr-1" />
                          Digital Art
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("")}
                          className="hover:bg-gray-50 hover:border-gray-300 bg-white"
                          data-testid="career-filter-clear-all"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Clear All
                        </Button>
                      </div>
                    </div>

                    {/* Search Results Info */}
                    {careerSearchQuery && (
                      <div className="pt-3 border-t border-neutral-200">
                        <span className="text-sm text-neutral-600" data-testid="career-search-results">
                          {filteredCreativeFields.length === 0 
                            ? `No career fields found for "${careerSearchQuery}"` 
                            : `Found ${filteredCreativeFields.length} career field${filteredCreativeFields.length !== 1 ? 's' : ''} matching "${careerSearchQuery}"`
                          }
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Creative Fields Grid */}
              {filteredCreativeFields.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                {filteredCreativeFields.map((field, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow duration-300" data-testid={`career-field-${index}`}>
                    <CardHeader>
                      <div className="flex items-center space-x-3 mb-3">
                        {field.icon}
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <CardTitle className="text-lg">{field.title}</CardTitle>
                            <Badge variant="secondary" className="text-xs">
                              {field.genre}
                            </Badge>
                          </div>
                          <p className="text-sm text-neutral-600">{field.description}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Key Stats */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-green-50 p-3 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-medium">Average Salary</span>
                          </div>
                          <p className="text-lg font-semibold text-green-700">{field.averageSalary}</p>
                        </div>
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <TrendingUp className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium">Job Growth</span>
                          </div>
                          <p className="text-lg font-semibold text-blue-700">{field.growthRate}</p>
                        </div>
                      </div>

                      {/* Popular Roles - Simple Clickable Titles with Edit Feature */}
                      <div>
                        <h4 className="font-medium text-neutral-800 mb-3 flex items-center justify-between">
                          <div className="flex items-center">
                            <Award className="w-4 h-4 mr-2" />
                            Popular Roles - Click to Learn More
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingField(editingField === index ? null : index);
                              setNewJobTitle("");
                            }}
                            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 p-1 h-auto"
                            data-testid={`edit-roles-${index}`}
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            Add Role
                          </Button>
                        </h4>
                        
                        {/* Add New Job Title Form */}
                        {editingField === index && (
                          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-md">
                            <div className="flex items-center gap-2 mb-2">
                              <Input
                                type="text"
                                placeholder="Enter new job title..."
                                value={newJobTitle}
                                onChange={(e) => setNewJobTitle(e.target.value)}
                                className="flex-1 text-sm"
                                data-testid={`new-job-input-${index}`}
                              />
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  if (newJobTitle.trim()) {
                                    const currentCustom = customJobTitles[index] || [];
                                    setCustomJobTitles({
                                      ...customJobTitles,
                                      [index]: [...currentCustom, newJobTitle.trim()]
                                    });
                                    setNewJobTitle("");
                                    setEditingField(null);
                                  }
                                }}
                                className="text-green-600 hover:text-green-700 hover:bg-green-50 p-1"
                                data-testid={`add-job-confirm-${index}`}
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingField(null);
                                  setNewJobTitle("");
                                }}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1"
                                data-testid={`add-job-cancel-${index}`}
                              >
                                <CloseIcon className="w-4 h-4" />
                              </Button>
                            </div>
                            <p className="text-xs text-emerald-700">
                              Add custom job titles that users can explore. Type a job title and click the checkmark to add it.
                            </p>
                          </div>
                        )}

                        <div className="space-y-1">
                          {/* Display original roles */}
                          {(expandedFields.has(index) ? field.roles : field.roles.slice(0, 6)).map((role, roleIndex) => {
                            const roleTitle = role.split(' (')[0]; // Extract title before salary
                            const salaryMatch = role.match(/\(([^)]+)\)/);
                            const salary = salaryMatch ? salaryMatch[1] : '';
                            
                            return (
                              <div key={roleIndex} className="flex items-center justify-between">
                                <Link 
                                  href={`/jobs/${encodeURIComponent(roleTitle)}`}
                                  className="text-blue-600 hover:text-blue-800 hover:underline font-medium text-sm cursor-pointer"
                                  data-testid={`job-role-${roleIndex}`}
                                >
                                  {roleTitle}
                                </Link>
                                {salary && (
                                  <span className="text-xs text-green-600 font-medium ml-2">
                                    {salary}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                          
                          {/* Display custom added roles */}
                          {customJobTitles[index]?.map((customRole, customIndex) => (
                            <div key={`custom-${customIndex}`} className="flex items-center justify-between bg-emerald-50 px-2 py-1 rounded">
                              <Link 
                                href={`/jobs/${encodeURIComponent(customRole)}`}
                                className="text-emerald-700 hover:text-emerald-800 hover:underline font-medium text-sm cursor-pointer"
                                data-testid={`custom-job-role-${customIndex}`}
                              >
                                {customRole}
                              </Link>
                              <span className="text-xs text-emerald-600 font-medium ml-2">
                                User Added
                              </span>
                            </div>
                          ))}
                        </div>
                        
                        {field.roles.length > 6 && (
                          <div className="mt-3">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const newExpanded = new Set(expandedFields);
                                if (expandedFields.has(index)) {
                                  newExpanded.delete(index);
                                } else {
                                  newExpanded.add(index);
                                }
                                setExpandedFields(newExpanded);
                              }}
                              className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-0 h-auto font-medium"
                              data-testid={`expand-roles-${index}`}
                            >
                              {expandedFields.has(index) 
                                ? `Show Less` 
                                : `+${field.roles.length - 6} more roles available - Show More`
                              }
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Required Skills */}
                      <div>
                        <h4 className="font-medium text-neutral-800 mb-2 flex items-center">
                          <BookOpen className="w-4 h-4 mr-2" />
                          Key Skills
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {field.skills.map((skill, skillIndex) => (
                            <Badge key={skillIndex} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Daily Tasks */}
                      <div>
                        <h4 className="font-medium text-neutral-800 mb-2">What You'll Do Daily:</h4>
                        <ul className="text-sm text-neutral-600 space-y-1">
                          {field.dailyTasks.slice(0, 3).map((task, taskIndex) => (
                            <li key={taskIndex} className="flex items-start">
                              <span className="w-1 h-1 bg-neutral-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                              {task}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Education Path - Smaller */}
                      <div className="bg-neutral-50 p-2 rounded-lg">
                        <h4 className="font-medium text-neutral-800 text-sm flex items-center mb-1">
                          <GraduationCap className="w-3 h-3 mr-1" />
                          How to Get Started
                        </h4>
                        <p className="text-xs text-neutral-600">{field.education}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                </div>
              ) : (
                <Card className="text-center py-12">
                  <CardContent>
                    <Search className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-2">No career fields found</h3>
                    <p className="text-neutral-600 mb-4">
                      No career fields match your search for "{careerSearchQuery}". Try searching by genre like "Traditional & Fine Arts" or "Digital Art & Design", or use keywords like "music", "video", or "photography".
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => setCareerSearchQuery("")}
                      data-testid="clear-career-search-no-results"
                    >
                      Clear Search
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Call to Action */}
              <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                    Ready to Start Your Creative Journey?
                  </h3>
                  <p className="text-neutral-600 mb-4">
                    Browse available positions and connect with employers looking for creative talent.
                  </p>
                  <Button size="lg" className="mr-3">
                    View Job Listings
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <Link href="/browse-artists">Browse Artist Profiles</Link>
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Job Listings Tab */}
            <TabsContent value="jobs" className="space-y-6" data-testid="job-listings">
              {/* For Job Seekers - Quick Access with Post Job Button */}
              {user?.userType === 'employer' && (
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
                    {filteredJobs.map((job: any, index: number) => (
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
                                      : formatSalary(job.salaryMin, job.salaryMax, job.jobType)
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
                                    Posted {new Date(job.createdAt || job.postedDate).toLocaleDateString()}
                                  </span>
                                </div>
                                {user?.userType === 'artist' ? (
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
                ) : filteredCommissions.map((commission: any) => (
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
                          <span>{commission.applications || 0} applications</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-orange-500" />
                          <span>Remote</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div>
                          <p className="text-sm text-neutral-500">Posted by {commission.clientName}</p>
                          <p className="text-xs text-neutral-400">{new Date(commission.createdAt).toLocaleDateString()}</p>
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