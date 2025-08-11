import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Palette, Briefcase, MessageSquare, TrendingUp, Star, Users, Clock, Save, Search, FileText, Upload } from "lucide-react";
import { ObjectUploader } from "@/components/ObjectUploader";

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [bio, setBio] = useState("");

  // Load existing bio from user profile
  useEffect(() => {
    if (user && user.id) {
      fetch(`/api/artist-profiles/${user.id}`)
        .then(res => res.ok ? res.json() : null)
        .then(profile => {
          if (profile && profile.bio) {
            setBio(profile.bio);
          }
        })
        .catch(() => {}); // Ignore errors for non-artists
    }
  }, [user]);

  // Mutation to save bio
  const saveBioMutation = useMutation({
    mutationFn: async (newBio: string) => {
      return await apiRequest('PATCH', `/api/artist-profiles/${user?.id}`, { bio: newBio });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/artist-profiles'] });
      toast({
        title: "Bio Updated",
        description: "Your bio has been saved successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Save Failed", 
        description: "Could not save your bio. Please try again.",
        variant: "destructive",
      });
    },
  });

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

  const { data: recentJobs, isLoading: jobsLoading } = useQuery({
    queryKey: ["/api/jobs"],
    queryFn: async () => {
      const res = await fetch("/api/jobs?limit=5");
      if (!res.ok) throw new Error("Failed to fetch jobs");
      return res.json();
    },
    retry: false,
  });

  const { data: featuredArtists, isLoading: artistsLoading } = useQuery({
    queryKey: ["/api/artist-profiles"],
    queryFn: async () => {
      const res = await fetch("/api/artist-profiles?limit=6");
      if (!res.ok) throw new Error("Failed to fetch artists");
      return res.json();
    },
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null; // Will redirect to login
  }

  const getDashboardContent = () => {
    switch (user.userType) {
      case 'artist':
        return {
          title: "Welcome back, Artist!",
          subtitle: "Manage your portfolio and find new opportunities",
          quickActions: [
            { icon: Palette, label: "Update Portfolio", href: "/create-profile" },
            { icon: Briefcase, label: "Browse Jobs", href: "/browse-jobs" },
            { icon: MessageSquare, label: "Messages", href: "/messages" },
          ]
        };
      case 'employer':
        return {
          title: "Welcome back, Employer!",
          subtitle: "Find talented artists and manage your job postings",
          quickActions: [
            { icon: Briefcase, label: "Post New Job", href: "/post-job" },
            { icon: Palette, label: "Browse Artists", href: "/browse-artists" },
            { icon: MessageSquare, label: "Messages", href: "/messages" },
          ]
        };
      case 'client':
        return {
          title: "Welcome back, Client!",
          subtitle: "Commission custom artwork and collaborate with artists",
          quickActions: [
            { icon: Briefcase, label: "Browse Jobs", href: "/browse-jobs" },
          ]
        };
      default:
        return {
          title: "Welcome to ArtConnect!",
          subtitle: "Get started by setting up your profile",
          quickActions: [
            { icon: Palette, label: "Browse Artists", href: "/browse-artists" },
            { icon: Briefcase, label: "View Jobs", href: "/browse-jobs" },
            { icon: MessageSquare, label: "Messages", href: "/messages" },
          ]
        };
    }
  };

  const dashboardContent = getDashboardContent();

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="home-page">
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
        {/* Welcome Section */}
        <div className="mb-8" data-testid="welcome-section">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-inter font-bold text-neutral-800 mb-2" data-testid="welcome-title">
                {dashboardContent.title}
              </h1>
              <p className="text-lg text-neutral-600" data-testid="welcome-subtitle">
                {dashboardContent.subtitle}
              </p>
            </div>
            {user.userType === 'artist' && !user.isVerified && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-600" data-testid="verification-status">
                Verification Pending
              </Badge>
            )}
          </div>
        </div>

        {/* Bio Section */}
        <div className="mb-8" data-testid="bio-section">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>Write Your Bio</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="bio" className="text-sm font-medium text-neutral-700">
                    Tell us about yourself and your creative work
                  </Label>
                  <Textarea
                    id="bio"
                    placeholder="Share your story, skills, experience, and what makes your creative work unique..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="mt-2 min-h-[120px] resize-none"
                    data-testid="bio-textarea"
                  />
                </div>
                <div className="flex justify-end">
                  <Button 
                    onClick={() => saveBioMutation.mutate(bio)}
                    disabled={saveBioMutation.isPending}
                    className="flex items-center space-x-2"
                    data-testid="save-bio-button"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saveBioMutation.isPending ? "Saving..." : "Save Bio"}</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* File Upload Section */}
        <div className="mb-8" data-testid="file-upload-section">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Upload Files</span>
              </CardTitle>
              <p className="text-sm text-neutral-600 mt-2">
                Upload your portfolio, documents, media files, and other creative work. 
                Supported formats: Images, Videos, Audio, Documents, Archives, and more.
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center">
                  <ObjectUploader
                    maxNumberOfFiles={10}
                    maxFileSize={104857600} // 100MB
                    onGetUploadParameters={async () => {
                      const response = await apiRequest('/api/objects/upload', {
                        method: 'POST',
                      });
                      return {
                        method: 'PUT' as const,
                        url: response.uploadURL,
                      };
                    }}
                    onComplete={(result) => {
                      if (result.successful.length > 0) {
                        // Process each uploaded file
                        result.successful.forEach(async (file) => {
                          try {
                            await apiRequest('/api/user-files', {
                              method: 'PUT',
                              body: JSON.stringify({
                                fileURL: file.uploadURL,
                              }),
                              headers: {
                                'Content-Type': 'application/json',
                              },
                            });
                          } catch (error) {
                            console.error('Error setting file metadata:', error);
                          }
                        });
                        toast({
                          title: "Files uploaded successfully",
                          description: `${result.successful.length} file(s) uploaded and saved.`,
                        });
                      }
                      if (result.failed.length > 0) {
                        toast({
                          title: "Some files failed to upload",
                          description: `${result.failed.length} file(s) failed to upload.`,
                          variant: "destructive",
                        });
                      }
                    }}
                    buttonClassName="w-full bg-blue-600 hover:bg-blue-700 text-white py-6"
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <Upload className="w-8 h-8" />
                      <span className="text-lg font-medium">Upload Files</span>
                      <span className="text-sm opacity-80">
                        Documents, Images, Videos, Audio, Archives & More
                      </span>
                    </div>
                  </ObjectUploader>
                </div>
                
                <div className="text-xs text-neutral-500" data-testid="file-upload-info">
                  <p><strong>Supported file types:</strong></p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                    <div>
                      <strong>Documents:</strong> .txt, .doc, .docx, .pdf, .xls, .xlsx, .ppt, .pptx
                    </div>
                    <div>
                      <strong>Images:</strong> .jpg, .jpeg, .png, .gif, .bmp, .tiff
                    </div>
                    <div>
                      <strong>Media:</strong> .mp3, .wav, .mp4, .avi, .mov
                    </div>
                    <div>
                      <strong>Archives:</strong> .zip, .rar, .7z, .tar, .gz
                    </div>
                  </div>
                  <p className="mt-2">Maximum file size: 100MB per file • Maximum 10 files at once</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8" data-testid="quick-actions">
          {dashboardContent.quickActions.map((action, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer" data-testid={`quick-action-${index}`}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <action.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-neutral-800" data-testid={`action-label-${index}`}>
                      {action.label}
                    </h3>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => window.location.href = action.href} data-testid={`action-button-${index}`}>
                    →
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Jobs */}
          <Card data-testid="recent-jobs-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2" data-testid="recent-jobs-title">
                <Briefcase className="w-5 h-5" />
                <span>Recent Opportunities</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {jobsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse" data-testid={`job-skeleton-${i}`}>
                      <div className="h-4 bg-neutral-200 rounded mb-2"></div>
                      <div className="h-3 bg-neutral-200 rounded w-3/4"></div>
                    </div>
                  ))}
                </div>
              ) : recentJobs && recentJobs.length > 0 ? (
                <div className="space-y-4">
                  {recentJobs.slice(0, 3).map((job: any, index: number) => (
                    <div key={job.id} className="border-b border-neutral-100 pb-4 last:border-b-0" data-testid={`job-item-${index}`}>
                      <h4 className="font-semibold text-neutral-800 mb-1" data-testid={`job-title-${index}`}>
                        {job.title}
                      </h4>
                      <p className="text-sm text-neutral-600 mb-2" data-testid={`job-company-${index}`}>
                        {job.company}
                      </p>
                      <div className="flex items-center space-x-3 text-xs text-neutral-500">
                        <span data-testid={`job-type-${index}`}>{job.jobType}</span>
                        <span data-testid={`job-location-${index}`}>{job.location}</span>
                        <span className="flex items-center" data-testid={`job-applicants-${index}`}>
                          <Users className="w-3 h-3 mr-1" />
                          {job.applicationsCount || 0}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-500 text-center py-8" data-testid="no-jobs-message">
                  No recent jobs available
                </p>
              )}
              <Button variant="outline" className="w-full mt-4" onClick={() => window.location.href = "/browse-jobs"} data-testid="view-all-jobs">
                View All Jobs
              </Button>
            </CardContent>
          </Card>

          {/* Featured Artists */}
          <Card data-testid="featured-artists-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2" data-testid="featured-artists-title">
                <Star className="w-5 h-5" />
                <span>Featured Artists</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {artistsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse flex space-x-3" data-testid={`artist-skeleton-${i}`}>
                      <div className="w-10 h-10 bg-neutral-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-neutral-200 rounded mb-2"></div>
                        <div className="h-3 bg-neutral-200 rounded w-2/3"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : featuredArtists && featuredArtists.length > 0 ? (
                <div className="space-y-4">
                  {featuredArtists.slice(0, 3).map((artist: any, index: number) => (
                    <div key={artist.id} className="flex items-center space-x-3 border-b border-neutral-100 pb-4 last:border-b-0" data-testid={`artist-item-${index}`}>
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center" data-testid={`artist-avatar-${index}`}>
                        <span className="text-primary font-semibold text-sm">
                          {artist.displayName?.charAt(0) || 'A'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-neutral-800" data-testid={`artist-name-${index}`}>
                          {artist.displayName}
                        </h4>
                        <p className="text-sm text-neutral-600" data-testid={`artist-specialty-${index}`}>
                          {artist.specialty}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => window.location.href = `/artist/${artist.userId}`} data-testid={`artist-view-${index}`}>
                        View Profile
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-500 text-center py-8" data-testid="no-artists-message">
                  No featured artists available
                </p>
              )}
              <Button variant="outline" className="w-full mt-4" onClick={() => window.location.href = "/browse-artists"} data-testid="view-all-artists">
                Browse All Artists
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Platform Stats */}
        <Card className="mt-8 bg-gradient-to-r from-primary/5 to-secondary/5 border-0" data-testid="platform-stats">
          <CardContent className="p-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div data-testid="stat-verified-artists">
                <div className="text-2xl font-inter font-bold text-primary mb-1">10,000+</div>
                <div className="text-sm text-neutral-600">Verified Artists</div>
              </div>
              <div data-testid="stat-active-jobs">
                <div className="text-2xl font-inter font-bold text-secondary mb-1">500+</div>
                <div className="text-sm text-neutral-600">Active Jobs</div>
              </div>
              <div data-testid="stat-projects-completed">
                <div className="text-2xl font-inter font-bold text-accent mb-1">50,000+</div>
                <div className="text-sm text-neutral-600">Projects Completed</div>
              </div>
              <div data-testid="stat-satisfaction">
                <div className="text-2xl font-inter font-bold text-neutral-800 mb-1">98%</div>
                <div className="text-sm text-neutral-600">Satisfaction Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
