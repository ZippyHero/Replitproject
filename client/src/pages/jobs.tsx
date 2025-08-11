import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { UserDropdown } from "@/components/UserDropdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Lightbulb
} from "lucide-react";
import { Link } from "wouter";

export default function Jobs() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [careerSearchQuery, setCareerSearchQuery] = useState("");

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

  const creativeFields = [
    {
      title: "Digital Art & Design",
      genre: "Digital Art & Design",
      icon: <Palette className="w-8 h-8 text-purple-600" />,
      description: "Create visual content for digital platforms, games, and media",
      roles: ["UI/UX Designer", "Graphic Designer", "Digital Illustrator", "Concept Artist"],
      averageSalary: "$45K - $85K",
      growthRate: "+13%",
      skills: ["Adobe Creative Suite", "Figma", "Procreate", "3D Modeling"],
      education: "Bachelor's in Design or self-taught portfolio",
      dailyTasks: ["Creating visual mockups", "Collaborating with development teams", "User research and testing", "Brand identity development"]
    },
    {
      title: "Music & Audio Production",
      genre: "Traditional & Fine Arts",
      icon: <Music className="w-8 h-8 text-blue-600" />,
      description: "Compose, produce, and engineer audio for various media projects",
      roles: ["Sound Designer", "Music Producer", "Audio Engineer", "Composer"],
      averageSalary: "$35K - $75K",
      growthRate: "+8%",
      skills: ["Pro Tools", "Logic Pro", "Ableton Live", "Sound Design"],
      education: "Music degree or extensive portfolio and experience",
      dailyTasks: ["Recording and mixing audio", "Creating original compositions", "Sound editing and mastering", "Client consultations"]
    },
    {
      title: "Video & Animation",
      genre: "Digital Art & Design", 
      icon: <Video className="w-8 h-8 text-red-600" />,
      description: "Create moving visuals for entertainment, advertising, and education",
      roles: ["Animator", "Video Editor", "Motion Graphics Artist", "VFX Artist"],
      averageSalary: "$40K - $80K",
      growthRate: "+16%",
      skills: ["After Effects", "Premiere Pro", "Blender", "Cinema 4D"],
      education: "Film/Animation degree or strong demo reel",
      dailyTasks: ["Storyboarding sequences", "Creating animations and effects", "Video editing and color correction", "Project planning and timelines"]
    },
    {
      title: "Photography & Visual Arts",
      genre: "Traditional & Fine Arts",
      icon: <Camera className="w-8 h-8 text-green-600" />,
      description: "Capture and create visual stories through photography and traditional arts",
      roles: ["Photographer", "Photo Editor", "Art Director", "Visual Artist"],
      averageSalary: "$30K - $70K",
      growthRate: "+5%",
      skills: ["Photography", "Lightroom", "Photoshop", "Studio Lighting"],
      education: "Photography degree or professional portfolio",
      dailyTasks: ["Photo shoots and direction", "Image editing and retouching", "Client meetings and planning", "Equipment maintenance"]
    },
    {
      title: "Traditional Painting & Drawing",
      genre: "Traditional & Fine Arts",
      icon: <Palette className="w-8 h-8 text-amber-600" />,
      description: "Create original artwork using traditional mediums like oil, watercolor, charcoal, and pencil",
      roles: ["Fine Artist", "Portrait Artist", "Muralist", "Art Teacher"],
      averageSalary: "$25K - $60K",
      growthRate: "+4%",
      skills: ["Oil Painting", "Watercolor", "Drawing", "Color Theory"],
      education: "Fine Arts degree or extensive portfolio and training",
      dailyTasks: ["Creating original artwork", "Commissioning portraits", "Teaching art classes", "Preparing for exhibitions"]
    },
    {
      title: "Sculpture & 3D Arts",
      genre: "Traditional & Fine Arts",
      icon: <Award className="w-8 h-8 text-stone-600" />,
      description: "Create three-dimensional artworks using various materials and techniques",
      roles: ["Sculptor", "Installation Artist", "Ceramic Artist", "Art Fabricator"],
      averageSalary: "$30K - $65K", 
      growthRate: "+6%",
      skills: ["Clay Modeling", "Stone Carving", "Metal Working", "3D Design"],
      education: "Fine Arts degree with sculpture focus or apprenticeship",
      dailyTasks: ["Sculpting and modeling", "Material preparation", "Gallery installations", "Commission work"]
    }
  ];

  // Filter jobs based on search query
  const filteredJobs = useMemo(() => {
    if (!searchQuery.trim()) {
      return displayJobs;
    }

    const query = searchQuery.toLowerCase();
    return displayJobs.filter((job: any) => 
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query) ||
      job.description.toLowerCase().includes(query) ||
      job.jobType.toLowerCase().includes(query) ||
      job.skills?.some((skill: string) => skill.toLowerCase().includes(query)) ||
      job.requirements?.some((req: string) => req.toLowerCase().includes(query))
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
      {/* AI Assistant Widget */}
      <AIAssistant />
      
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8" data-testid="jobs-header">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-inter font-bold text-neutral-800 mb-2" data-testid="jobs-title">
                Creative Careers Hub
              </h1>
              <p className="text-lg text-neutral-600" data-testid="jobs-subtitle">
                Explore opportunities and learn about creative career paths
              </p>
            </div>
            
            {isAuthenticated && (
              <div className="mt-4 lg:mt-0">
                <Link href="/post-job">
                  <Button className="flex items-center space-x-2" data-testid="post-job-button">
                    <Briefcase className="w-4 h-4" />
                    <span>Post a Job</span>
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Tabs for Job Seekers vs Career Education */}
          <Tabs defaultValue="learn" className="w-full" data-testid="career-tabs">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="learn" className="flex items-center space-x-2" data-testid="learn-tab">
                <GraduationCap className="w-4 h-4" />
                <span>Explore Careers</span>
              </TabsTrigger>
              <TabsTrigger value="jobs" className="flex items-center space-x-2" data-testid="jobs-tab">
                <Briefcase className="w-4 h-4" />
                <span>Find Jobs</span>
              </TabsTrigger>
            </TabsList>

            {/* Career Education Tab */}
            <TabsContent value="learn" className="space-y-6" data-testid="career-education">
              {/* Intro Section */}
              <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <Lightbulb className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-neutral-800 mb-2">
                        Discover Your Creative Path
                      </h2>
                      <p className="text-neutral-600 mb-4">
                        The creative industry offers diverse career opportunities beyond traditional art. 
                        Explore different fields, understand job requirements, and learn what it takes to succeed in creative professions.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="bg-purple-100 text-purple-800">Career Planning</Badge>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">Skill Development</Badge>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">Industry Insights</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Filters for Creative Careers */}
              <Card className="border-2 border-emerald-200 bg-emerald-50">
                <CardContent className="p-4">
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3">
                      <span className="text-sm font-medium text-neutral-700">Quick Filters - Popular Creative Careers:</span>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("UI UX Design")}
                          className="hover:bg-purple-50 hover:border-purple-300"
                          data-testid="career-filter-ui-ux"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          UI/UX Design
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Graphic Design")}
                          className="hover:bg-blue-50 hover:border-blue-300"
                          data-testid="career-filter-graphic-design"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          Graphic Design
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Illustration")}
                          className="hover:bg-green-50 hover:border-green-300"
                          data-testid="career-filter-illustration"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          Illustration
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Video Animation")}
                          className="hover:bg-red-50 hover:border-red-300"
                          data-testid="career-filter-video-animation"
                        >
                          <Video className="w-3 h-3 mr-1" />
                          Video & Animation
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Photography")}
                          className="hover:bg-yellow-50 hover:border-yellow-300"
                          data-testid="career-filter-photography"
                        >
                          <Camera className="w-3 h-3 mr-1" />
                          Photography
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("3D Arts")}
                          className="hover:bg-indigo-50 hover:border-indigo-300"
                          data-testid="career-filter-3d-arts"
                        >
                          <Award className="w-3 h-3 mr-1" />
                          3D Arts
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Music Audio Production")}
                          className="hover:bg-teal-50 hover:border-teal-300"
                          data-testid="career-filter-music-audio"
                        >
                          <Music className="w-3 h-3 mr-1" />
                          Music & Audio
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Traditional Fine Arts")}
                          className="hover:bg-amber-50 hover:border-amber-300"
                          data-testid="career-filter-traditional-arts"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          Traditional Arts
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("Digital Art")}
                          className="hover:bg-pink-50 hover:border-pink-300"
                          data-testid="career-filter-digital-art"
                        >
                          <Lightbulb className="w-3 h-3 mr-1" />
                          Digital Art
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCareerSearchQuery("")}
                          className="hover:bg-gray-50 hover:border-gray-300"
                          data-testid="career-filter-clear-all"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Clear All
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Career Search Bar */}
              <Card className="border-2 border-dashed border-neutral-200">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <Input
                        type="text"
                        placeholder="Search by genre, field, role, or skill... (e.g., 'Traditional & Fine Arts', 'Digital Art & Design', 'photography')"
                        value={careerSearchQuery}
                        onChange={(e) => setCareerSearchQuery(e.target.value)}
                        className="pl-10 pr-4"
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
                  <div className="mt-3">
                    {/* Genre Filter Buttons */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="text-sm font-medium text-neutral-700 mr-2 self-center">Quick Filters:</span>
                      {genres.map((genre) => (
                        <Button
                          key={genre}
                          variant={careerSearchQuery.toLowerCase() === genre.toLowerCase() ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCareerSearchQuery(genre)}
                          className="text-xs"
                          data-testid={`genre-filter-${genre.replace(/\s+/g, '-').toLowerCase()}`}
                        >
                          {genre}
                        </Button>
                      ))}
                      {careerSearchQuery && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCareerSearchQuery("")}
                          className="text-xs"
                          data-testid="clear-all-filters"
                        >
                          Clear All
                        </Button>
                      )}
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

                      {/* Common Roles */}
                      <div>
                        <h4 className="font-medium text-neutral-800 mb-2 flex items-center">
                          <Award className="w-4 h-4 mr-2" />
                          Popular Roles
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {field.roles.map((role, roleIndex) => (
                            <Badge key={roleIndex} variant="outline" className="text-xs">
                              {role}
                            </Badge>
                          ))}
                        </div>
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

                      {/* Education Path */}
                      <div className="bg-neutral-50 p-3 rounded-lg">
                        <h4 className="font-medium text-neutral-800 mb-1 flex items-center">
                          <GraduationCap className="w-4 h-4 mr-2" />
                          How to Get Started
                        </h4>
                        <p className="text-sm text-neutral-600">{field.education}</p>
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
              {/* For Job Seekers - Quick Access */}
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
                    <Briefcase className="w-12 h-12 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              {/* Search and Filter Bar */}
              <Card className="mb-6" data-testid="filter-bar">
                <CardContent className="p-4">
                  <div className="space-y-4">
                    {/* Quick Filters for Creative Jobs */}
                    <div className="flex flex-col gap-3">
                      <span className="text-sm font-medium text-neutral-700">Quick Filters - Popular Creative Jobs:</span>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("UI UX Designer")}
                          className="hover:bg-purple-50 hover:border-purple-300"
                          data-testid="filter-ui-ux"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          UI/UX Designer
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("Graphic Designer")}
                          className="hover:bg-blue-50 hover:border-blue-300"
                          data-testid="filter-graphic-design"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          Graphic Designer
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("Illustrator")}
                          className="hover:bg-green-50 hover:border-green-300"
                          data-testid="filter-illustrator"
                        >
                          <Palette className="w-3 h-3 mr-1" />
                          Illustrator
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("Motion Graphics")}
                          className="hover:bg-red-50 hover:border-red-300"
                          data-testid="filter-motion-graphics"
                        >
                          <Video className="w-3 h-3 mr-1" />
                          Motion Graphics
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("Video Editor")}
                          className="hover:bg-orange-50 hover:border-orange-300"
                          data-testid="filter-video-editor"
                        >
                          <Video className="w-3 h-3 mr-1" />
                          Video Editor
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("Photographer")}
                          className="hover:bg-yellow-50 hover:border-yellow-300"
                          data-testid="filter-photographer"
                        >
                          <Camera className="w-3 h-3 mr-1" />
                          Photographer
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("3D Artist")}
                          className="hover:bg-indigo-50 hover:border-indigo-300"
                          data-testid="filter-3d-artist"
                        >
                          <Award className="w-3 h-3 mr-1" />
                          3D Artist
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("Brand Designer")}
                          className="hover:bg-pink-50 hover:border-pink-300"
                          data-testid="filter-brand-designer"
                        >
                          <Lightbulb className="w-3 h-3 mr-1" />
                          Brand Designer
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("Music Producer")}
                          className="hover:bg-teal-50 hover:border-teal-300"
                          data-testid="filter-music-producer"
                        >
                          <Music className="w-3 h-3 mr-1" />
                          Music Producer
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("Art Director")}
                          className="hover:bg-emerald-50 hover:border-emerald-300"
                          data-testid="filter-art-director"
                        >
                          <Lightbulb className="w-3 h-3 mr-1" />
                          Art Director
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchQuery("")}
                          className="hover:bg-gray-50 hover:border-gray-300"
                          data-testid="filter-clear-all"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Clear All
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
                      {/* Search Section */}
                      <div className="flex-1 w-full lg:max-w-md">
                        {isSearchOpen ? (
                          <div className="flex items-center space-x-2">
                            <div className="relative flex-1">
                              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                              <Input
                                type="text"
                                placeholder="Search jobs, companies, skills..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4"
                                data-testid="job-search-input"
                                autoFocus
                              />
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setIsSearchOpen(false);
                                setSearchQuery("");
                              }}
                              data-testid="close-search-button"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            onClick={() => setIsSearchOpen(true)}
                            className="flex items-center space-x-2"
                            data-testid="open-search-button"
                          >
                            <Search className="w-4 h-4" />
                            <span>Search Jobs</span>
                          </Button>
                        )}
                      </div>

                      {/* Traditional Filter Tags */}
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-sm font-medium text-neutral-700 mr-2">Filters:</span>
                        <Badge variant="outline" className="cursor-pointer hover:bg-neutral-100">
                          <Filter className="w-3 h-3 mr-1" />
                          All Types
                        </Badge>
                        <Badge variant="outline" className="cursor-pointer hover:bg-neutral-100">
                          <MapPin className="w-3 h-3 mr-1" />
                          All Locations
                        </Badge>
                        <Badge variant="outline" className="cursor-pointer hover:bg-neutral-100">
                          <DollarSign className="w-3 h-3 mr-1" />
                          Any Salary
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Search Results Info */}
                  {searchQuery && (
                    <div className="mt-3 pt-3 border-t border-neutral-200">
                      <span className="text-sm text-neutral-600" data-testid="search-results-info">
                        {filteredJobs.length === 0 
                          ? `No jobs found for "${searchQuery}"` 
                          : `Found ${filteredJobs.length} job${filteredJobs.length !== 1 ? 's' : ''} for "${searchQuery}"`
                        }
                      </span>
                      {searchQuery && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => setSearchQuery("")}
                          className="ml-2 p-0 h-auto text-sm"
                          data-testid="clear-search-button"
                        >
                          Clear search
                        </Button>
                      )}
                    </div>
                  )}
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
                                <span className="flex items-center" data-testid={`job-location-${index}`}>
                                  <MapPin className="w-4 h-4 mr-1" />
                                  {job.location}
                                </span>
                                <span className="flex items-center" data-testid={`job-salary-${index}`}>
                                  <DollarSign className="w-4 h-4 mr-1" />
                                  {formatSalary(job.salaryMin, job.salaryMax, job.jobType)}
                                </span>
                              </div>

                              <p className="text-neutral-700 mb-4 line-clamp-2" data-testid={`job-description-${index}`}>
                                {job.description}
                              </p>

                              <div className="flex flex-wrap gap-2 mb-4">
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
                                    {job.applicationsCount} applicants
                                  </span>
                                  <span className="flex items-center" data-testid={`job-posted-${index}`}>
                                    <Calendar className="w-4 h-4 mr-1" />
                                    Posted {new Date(job.postedDate).toLocaleDateString()}
                                  </span>
                                </div>
                                <Button 
                                  size="sm" 
                                  className="bg-primary hover:bg-primary/90"
                                  data-testid={`apply-button-${index}`}
                                >
                                  Apply Now
                                </Button>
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
                <Button size="lg" variant="outline" onClick={() => window.location.href = "#featured"}>
                  Learn More
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}