import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  X
} from "lucide-react";
import { Link } from "wouter";

export default function Jobs() {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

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
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8" data-testid="jobs-header">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-inter font-bold text-neutral-800 mb-2" data-testid="jobs-title">
                Creative Job Opportunities
              </h1>
              <p className="text-lg text-neutral-600" data-testid="jobs-subtitle">
                Discover exciting opportunities in the creative industry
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

          {/* Search and Filter Bar */}
          <Card className="mb-6" data-testid="filter-bar">
            <CardContent className="p-4">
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

                {/* Filter Tags */}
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
        </div>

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
                          <span className="flex items-center" data-testid={`job-posted-${index}`}>
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(job.postedDate).toLocaleDateString()}
                          </span>
                        </div>

                        <p className="text-neutral-700 mb-4 line-clamp-2" data-testid={`job-description-${index}`}>
                          {job.description}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {job.skills?.slice(0, 4).map((skill: string, skillIndex: number) => (
                            <Badge key={skillIndex} variant="outline" className="text-xs" data-testid={`job-skill-${index}-${skillIndex}`}>
                              {skill}
                            </Badge>
                          ))}
                          {job.skills?.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{job.skills.length - 4} more
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <Badge 
                              className={`${getJobTypeColor(job.jobType)} border`}
                              data-testid={`job-type-${index}`}
                            >
                              <Clock className="w-3 h-3 mr-1" />
                              {job.jobType}
                            </Badge>
                            
                            {job.salaryMin && job.salaryMax && (
                              <span className="flex items-center text-sm font-medium text-neutral-700" data-testid={`job-salary-${index}`}>
                                <DollarSign className="w-4 h-4 mr-1" />
                                {formatSalary(job.salaryMin, job.salaryMax, job.jobType)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-4">
                            <span className="flex items-center text-sm text-neutral-500" data-testid={`job-applicants-${index}`}>
                              <Users className="w-4 h-4 mr-1" />
                              {job.applicationsCount || 0} applicants
                            </span>
                            
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                if (!isAuthenticated) {
                                  window.location.href = "/api/login";
                                } else {
                                  // Handle job application logic
                                  console.log("Apply to job:", job.id);
                                }
                              }}
                              data-testid={`job-apply-${index}`}
                            >
                              {isAuthenticated ? "Apply Now" : "Sign In to Apply"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12" data-testid="no-jobs-message">
              <CardContent>
                <Briefcase className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-800 mb-2">
                  {searchQuery ? "No Jobs Match Your Search" : "No Jobs Available"}
                </h3>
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