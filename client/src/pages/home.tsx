import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { UserDropdown } from "@/components/UserDropdown";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BadgeDisplay } from "@/components/BadgeDisplay";
import { PremiumBanner } from "@/components/PremiumBanner";
import { SubscriptionTier } from "@/components/SubscriptionTier";
import { FeaturedPromotionSlot } from "@/components/FeaturedPromotionSlot";
import { PremiumContentSlot } from "@/components/PremiumContentSlot";
import { getArtworkLimit, getTotalArtworkLimit, getTierName, getTierPrice } from "@shared/subscriptions";
import { Palette, Briefcase, MessageSquare, TrendingUp, Star, Users, Clock, Save, Search, Image, Upload, Eye, EyeOff, Trash2, Download, Plus, Video, Music, FileText, UserCheck, Settings, CheckCircle, ShoppingCart, Crown } from "lucide-react";

// Subscription Status Card Component
function SubscriptionStatusCard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  // Get subscription tier information
  const { data: subscriptionInfo } = useQuery({
    queryKey: ['subscription-info', user?.id],
    queryFn: async () => {
      const tier = user?.subscriptionTier?.toLowerCase() || 'free';
      return {
        tier,
        tierName: getTierName(tier),
        publicLimit: getArtworkLimit(tier),
        totalLimit: getTotalArtworkLimit(tier),
        price: getTierPrice(tier)
      };
    },
    enabled: !!user
  });

  // Get user's portfolio to count public artwork
  const { data: portfolio } = useQuery<any>({
    queryKey: ['portfolio', user?.id],
    queryFn: async () => {
      const response = await fetch('/api/portfolios/current');
      if (!response.ok) throw new Error('Failed to fetch portfolio');
      return response.json();
    },
    enabled: !!user
  });

  const { data: portfolioFiles = [] } = useQuery<any[]>({
    queryKey: ['portfolio-files', user?.id, portfolio?.id],
    queryFn: async () => {
      if (!portfolio?.id) return [];
      const response = await fetch(`/api/portfolios/${portfolio.id}/files`);
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!portfolio?.id
  });

  const totalFilesCount = portfolioFiles.length;
  const publicFilesCount = portfolioFiles.filter((f: any) => f.isPublic).length;
  const publicLimit = subscriptionInfo?.publicLimit || 1;
  const totalLimit = subscriptionInfo?.totalLimit || 10;
  const publicUsagePercent = Math.min((publicFilesCount / publicLimit) * 100, 100);
  const totalUsagePercent = Math.min((totalFilesCount / totalLimit) * 100, 100);
  
  const getUsageColor = (percent: number) => {
    if (percent >= 100) return 'text-red-600';
    if (percent >= 75) return 'text-yellow-600';
    return 'text-emerald-600';
  };

  const getProgressColor = (percent: number) => {
    if (percent >= 100) return 'bg-red-500';
    if (percent >= 75) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  return (
    <Card className="mb-8 border-purple-200 bg-gradient-to-br from-purple-50 to-white" data-testid="subscription-status">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Crown className="w-5 h-5 text-purple-600" />
            <span>Subscription: {subscriptionInfo?.tierName || 'Free'}</span>
          </CardTitle>
          {subscriptionInfo?.price === 0 ? (
            <Badge className="bg-gray-100 text-gray-700">
              Free Plan
            </Badge>
          ) : (
            <Badge className="bg-purple-600 text-white">
              ${subscriptionInfo?.price}/mo
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Total Artwork Usage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Total Artworks
            </span>
            <span className={`text-sm font-bold ${getUsageColor(totalUsagePercent)}`}>
              {totalFilesCount} / {totalLimit}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-full ${getProgressColor(totalUsagePercent)} transition-all duration-300`}
              style={{ width: `${totalUsagePercent}%` }}
            />
          </div>
          {totalUsagePercent >= 100 && (
            <p className="text-sm text-red-600 mt-2">
              ⚠️ You've reached your total artwork limit. Upgrade to add more.
            </p>
          )}
        </div>

        {/* Public Artwork Usage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Public Artworks
            </span>
            <span className={`text-sm font-bold ${getUsageColor(publicUsagePercent)}`}>
              {publicFilesCount} / {publicLimit}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-full ${getProgressColor(publicUsagePercent)} transition-all duration-300`}
              style={{ width: `${publicUsagePercent}%` }}
            />
          </div>
          {publicUsagePercent >= 100 && (
            <p className="text-sm text-red-600 mt-2">
              ⚠️ You've reached your public artwork limit. Upgrade or make some artworks private.
            </p>
          )}
        </div>

        {/* Upgrade Button */}
        <Button 
          onClick={() => setLocation('/subscription')}
          className="w-full bg-purple-600 hover:bg-purple-700"
          data-testid="button-upgrade-subscription"
        >
          <Crown className="w-4 h-4 mr-2" />
          {subscriptionInfo?.tier === 'pro' ? 'View Plans' : 'Upgrade Your Plan'}
        </Button>
      </CardContent>
    </Card>
  );
}

// Role Manager Component - Allows Multiple Roles
function RoleManager() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>(user?.userTypes || []);

  useEffect(() => {
    if (user?.userTypes) {
      setSelectedRoles(user.userTypes);
    }
  }, [user?.userTypes]);

  const updateRolesMutation = useMutation({
    mutationFn: async (newRoles: string[]) => {
      const response = await apiRequest("PATCH", "/api/user/role", { userTypes: newRoles });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: "Roles Updated",
        description: "Your account roles have been successfully updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update your roles. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleRoleToggle = (role: string) => {
    const newRoles = selectedRoles.includes(role)
      ? selectedRoles.filter(r => r !== role)
      : [...selectedRoles, role];
    
    if (newRoles.length === 0) {
      toast({
        title: "At least one role required",
        description: "You must have at least one role selected.",
        variant: "destructive",
      });
      return;
    }
    
    setSelectedRoles(newRoles);
  };

  const handleSaveRoles = async () => {
    if (selectedRoles.length === 0) return;
    
    setIsUpdating(true);
    try {
      await updateRolesMutation.mutateAsync(selectedRoles);
    } finally {
      setIsUpdating(false);
    }
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'artist':
        return 'Showcase your work, apply to jobs, and sell your creative services';
      case 'client':
        return 'Commission custom artwork and hire artists for personal projects';
      case 'employer':
        return 'Post job listings and hire artists for business projects';
      default:
        return '';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'artist':
        return Palette;
      case 'client':
        return Users;
      case 'employer':
        return Briefcase;
      default:
        return UserCheck;
    }
  };

  const roleOptions = [
    { value: 'artist', label: 'Artist', icon: Palette },
    { value: 'client', label: 'Client', icon: Users },
    { value: 'employer', label: 'Employer', icon: Briefcase },
  ];

  return (
    <Card className="mb-8" data-testid="role-manager">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Account Roles</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <Label className="text-sm font-medium">
            Select your roles (you can select multiple):
          </Label>
          
          {roleOptions.map(({ value, label, icon: Icon }) => (
            <div key={value} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-neutral-50 cursor-pointer" onClick={() => handleRoleToggle(value)}>
              <input
                type="checkbox"
                checked={selectedRoles.includes(value)}
                onChange={() => handleRoleToggle(value)}
                className="mt-1 h-4 w-4 rounded border-neutral-300 text-primary focus:ring-primary"
                data-testid={`role-checkbox-${value}`}
              />
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <Icon className="w-4 h-4 text-primary" />
                  <span className="font-medium capitalize">{label}</span>
                </div>
                <p className="text-sm text-neutral-600 mt-1">{getRoleDescription(value)}</p>
              </div>
            </div>
          ))}
        </div>

        <Button 
          onClick={handleSaveRoles} 
          disabled={isUpdating || selectedRoles.length === 0}
          className="w-full"
          data-testid="save-roles-button"
        >
          {isUpdating ? 'Saving...' : 'Save Roles'}
        </Button>
        
        <div className="text-xs text-neutral-500">
          <strong>Note:</strong> You can have multiple roles. Your profile and portfolio will remain the same.
        </div>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [bio, setBio] = useState("");
  const [, setLocation] = useLocation();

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
    const roles = user?.userTypes || [];
    const rolesText = roles.length > 1 ? roles.join(', ') : roles[0] || 'User';
    
    return {
      title: `Welcome back, ${rolesText.split(',')[0]}!`,
      subtitle: roles.includes('artist') 
        ? "Manage your portfolio and find new opportunities"
        : roles.includes('employer')
        ? "Find talented artists and manage your job postings"
        : "Commission custom artwork and collaborate with artists",
      quickActions: [
        ...(roles.includes('artist') ? [{ icon: Palette, label: "Update Portfolio", href: "/create-profile" }] : []),
        ...(roles.includes('employer') ? [{ icon: Briefcase, label: "Post New Job", href: "/post-job" }] : []),
        { icon: Palette, label: "Browse Artists", href: "/browse-artists" },
        { icon: Briefcase, label: "Browse Jobs", href: "/browse-jobs" },
        { icon: MessageSquare, label: "Messages", href: "/messages" },
      ].slice(0, 3)
    };
  };

  const dashboardContent = getDashboardContent();

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="home-page">
      {/* AI Assistant Widget */}
      <AIAssistant />
      
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Revenue Template Spaces */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <PremiumBanner hasAccess={false} />
          <FeaturedPromotionSlot isFeatured={false} creditsRemaining={0} />
        </div>

        {/* Welcome Section */}
        <div className="mb-8" data-testid="welcome-section">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-3xl font-inter font-bold text-neutral-800" data-testid="welcome-title">
                  {dashboardContent.title}
                </h1>
                <SubscriptionTier tier="free" />
              </div>
              <p className="text-lg text-neutral-600 mb-3" data-testid="welcome-subtitle">
                {dashboardContent.subtitle}
              </p>
              <BadgeDisplay badges={[]} maxDisplay={3} />
            </div>
            {user.userTypes?.includes('artist') && !user.isVerified && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-600" data-testid="verification-status">
                Verification Pending
              </Badge>
            )}
          </div>
        </div>

        {/* Role Manager */}
        <RoleManager />

        {/* Subscription Status (Artists Only) */}
        {user.userTypes?.includes('artist') && (
          <SubscriptionStatusCard />
        )}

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

        {/* My Artwork Section */}
        <div className="mb-8" data-testid="my-artwork-section">
          <Card className="border-2 border-primary/20 bg-gradient-to-br from-white to-primary/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Palette className="w-5 h-5 text-primary" />
                  <span>My Artwork</span>
                </CardTitle>
                <Button 
                  onClick={() => setLocation("/user-gallery")}
                  variant="outline"
                  size="sm"
                  data-testid="manage-gallery-button"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Gallery
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-white/50 rounded-lg p-4 border border-primary/10">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-neutral-800">Upload Your Creative Work</h3>
                    <p className="text-sm text-neutral-600 mt-1">
                      Share your artwork, photography, music, videos, and more. Make your work public to appear in the gallery!
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-3 rounded-lg text-center">
                    <Image className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                    <p className="text-xs font-medium text-neutral-700">Images</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-lg text-center">
                    <Video className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                    <p className="text-xs font-medium text-neutral-700">Videos</p>
                  </div>
                  <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-3 rounded-lg text-center">
                    <Music className="w-6 h-6 mx-auto mb-2 text-pink-600" />
                    <p className="text-xs font-medium text-neutral-700">Audio</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-lg text-center">
                    <FileText className="w-6 h-6 mx-auto mb-2 text-green-600" />
                    <p className="text-xs font-medium text-neutral-700">Documents</p>
                  </div>
                </div>

                <Button 
                  onClick={() => setLocation("/user-gallery")}
                  className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                  size="lg"
                  data-testid="upload-artwork-button"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Upload New Artwork
                </Button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 rounded-full p-2">
                    <Eye className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-blue-900 mb-1">Make Your Work Public</h4>
                    <p className="text-sm text-blue-700">
                      After uploading, mark your artwork as "Public" in the gallery to showcase it to everyone. 
                      Public artwork appears on the main <strong>Gallery</strong> page where clients and employers can discover your talent!
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-neutral-600">
                <span>Need help? Visit your gallery to upload and manage your portfolio.</span>
                <Button 
                  variant="link" 
                  onClick={() => setLocation("/user-gallery")}
                  data-testid="view-my-gallery-link"
                  className="text-primary"
                >
                  View My Gallery →
                </Button>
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
                  <Button variant="ghost" size="sm" onClick={() => setLocation(action.href)} data-testid={`action-button-${index}`}>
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
              <Button variant="outline" className="w-full mt-4" onClick={() => setLocation("/browse-jobs")} data-testid="view-all-jobs">
                View All Jobs
              </Button>
            </CardContent>
          </Card>

          {/* Want to promote yourself? */}
          <Card data-testid="promote-yourself-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2" data-testid="promote-yourself-title">
                <TrendingUp className="w-5 h-5" />
                <span>Want to promote yourself?</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-neutral-600" data-testid="promote-yourself-description">
                Stand out from the crowd and showcase your creative talents to potential clients and employers.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3" data-testid="promotion-tip-1">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Palette className="w-3 h-3 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-neutral-800 text-sm">Complete Your Profile</h4>
                    <p className="text-xs text-neutral-600">Add a compelling bio, showcase your skills, and upload your best work</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3" data-testid="promotion-tip-2">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Star className="w-3 h-3 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-neutral-800 text-sm">Build Your Portfolio</h4>
                    <p className="text-xs text-neutral-600">Upload high-quality samples of your creative work and keep it updated</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3" data-testid="promotion-tip-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MessageSquare className="w-3 h-3 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-neutral-800 text-sm">Stay Active</h4>
                    <p className="text-xs text-neutral-600">Apply to jobs, respond to messages, and engage with the community</p>
                  </div>
                </div>
              </div>

              <Button className="w-full mt-4" onClick={() => setLocation("/create-profile")} data-testid="enhance-profile">
                Enhance Your Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Premium Content Section */}
        <div className="mt-8">
          <PremiumContentSlot hasContent={false} contentItems={[]} />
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
