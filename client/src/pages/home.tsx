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
import { MediaUploader } from "@/components/MediaUploader";
import { BadgeDisplay } from "@/components/BadgeDisplay";
import { PremiumBanner } from "@/components/PremiumBanner";
import { SubscriptionTier } from "@/components/SubscriptionTier";
import { FeaturedPromotionSlot } from "@/components/FeaturedPromotionSlot";
import { PremiumContentSlot } from "@/components/PremiumContentSlot";
import { Palette, Briefcase, MessageSquare, TrendingUp, Star, Users, Clock, Save, Search, Image, Upload, Eye, EyeOff, Trash2, Download, Plus, Video, Music, FileText, UserCheck, Settings, CheckCircle, ShoppingCart, Crown } from "lucide-react";

// Subscription Status Card Component
function SubscriptionStatusCard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  // Import subscription utilities
  const { data: subscriptionInfo } = useQuery({
    queryKey: ['subscription-info', user?.id],
    queryFn: async () => {
      const tier = user?.subscriptionTier?.toLowerCase() || 'free';
      // Import dynamically to avoid circular dependencies
      const { getArtworkLimit, getTierName, getTierPrice } = await import('@shared/subscriptions');
      return {
        tier,
        tierName: getTierName(tier),
        limit: getArtworkLimit(tier),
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

  const publicFilesCount = portfolioFiles.filter((f: any) => f.isPublic).length;
  const limit = subscriptionInfo?.limit || 1;
  const usagePercent = Math.min((publicFilesCount / limit) * 100, 100);
  
  const getUsageColor = () => {
    if (usagePercent >= 100) return 'text-red-600';
    if (usagePercent >= 75) return 'text-yellow-600';
    return 'text-emerald-600';
  };

  const getProgressColor = () => {
    if (usagePercent >= 100) return 'bg-red-500';
    if (usagePercent >= 75) return 'bg-yellow-500';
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
        {/* Usage Stats */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Public Artwork Usage
            </span>
            <span className={`text-sm font-bold ${getUsageColor()}`}>
              {publicFilesCount} / {limit}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-full ${getProgressColor()} transition-all duration-300`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          {usagePercent >= 100 && (
            <p className="text-sm text-red-600 mt-2">
              ⚠️ You've reached your limit. Upgrade to add more public artwork.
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

// Role Switcher Component
function RoleSwitcher() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState(false);

  const updateRoleMutation = useMutation({
    mutationFn: async (newRole: string) => {
      const response = await apiRequest("PATCH", "/api/user/role", { userType: newRole });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: "Role Updated",
        description: "Your account role has been successfully changed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update your role. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleRoleChange = async (newRole: string) => {
    if (newRole === user?.userType) return;
    
    setIsUpdating(true);
    try {
      await updateRoleMutation.mutateAsync(newRole);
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

  return (
    <Card className="mb-8" data-testid="role-switcher">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Account Role</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="role-select" className="text-sm font-medium">
            Current Role: <span className="capitalize font-semibold text-primary">{user?.userType}</span>
          </Label>
          <Select 
            value={user?.userType || 'client'} 
            onValueChange={handleRoleChange}
            disabled={isUpdating}
          >
            <SelectTrigger className="w-full" data-testid="role-select">
              <SelectValue placeholder="Select your role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="artist">
                <div className="flex items-center space-x-2">
                  <Palette className="w-4 h-4" />
                  <span>Artist</span>
                </div>
              </SelectItem>
              <SelectItem value="client">
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span>Client</span>
                </div>
              </SelectItem>
              <SelectItem value="employer">
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-4 h-4" />
                  <span>Employer</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {user?.userType && (
          <div className="p-3 bg-neutral-50 rounded-lg border">
            <div className="flex items-start space-x-3">
              {(() => {
                const IconComponent = getRoleIcon(user.userType);
                return <IconComponent className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />;
              })()}
              <div>
                <h4 className="font-medium text-neutral-800 capitalize">{user.userType} Account</h4>
                <p className="text-sm text-neutral-600">{getRoleDescription(user.userType)}</p>
              </div>
            </div>
          </div>
        )}
        
        <div className="text-xs text-neutral-500">
          <strong>Note:</strong> You can change your role anytime. Your profile and portfolio will remain the same.
        </div>
      </CardContent>
    </Card>
  );
}

// User Gallery Component for the profile page
function UserGallerySection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [, setLocation] = useLocation();

  // Get or create user's portfolio atomically
  const { data: portfolio, isLoading: portfolioLoading } = useQuery<any>({
    queryKey: ['portfolio', user?.id],  // Unique per user
    queryFn: async () => {
      const response = await fetch('/api/portfolios/current');
      if (!response.ok) throw new Error('Failed to fetch portfolio');
      return response.json();
    },
    enabled: !!user?.id
  });

  // Fetch user's media files from their portfolio
  const defaultPortfolioId = portfolio?.id;
  const { data: mediaFiles = [], isLoading: filesLoading } = useQuery({
    queryKey: ['portfolio-files', user?.id, defaultPortfolioId],  // Unique per user
    queryFn: async () => {
      const response = await fetch(`/api/portfolios/${defaultPortfolioId}/files`);
      if (!response.ok) throw new Error('Failed to fetch files');
      return response.json();
    },
    enabled: !!defaultPortfolioId && !!user?.id
  });

  const deleteFileMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await fetch(`/api/portfolios/${defaultPortfolioId}/files/${fileId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete file');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['portfolio-files', user?.id, defaultPortfolioId]
      });
    }
  });

  const toggleVisibilityMutation = useMutation({
    mutationFn: async ({ fileId, isPublic }: { fileId: string; isPublic: boolean }) => {
      const response = await fetch(`/api/portfolios/${defaultPortfolioId}/files/${fileId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isPublic })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update visibility');
      }
      return response.json();
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({
        queryKey: ['portfolio-files', user?.id, defaultPortfolioId]
      });
      toast({
        title: "Success",
        description: "Artwork visibility updated",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update visibility",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const toggleSoldMutation = useMutation({
    mutationFn: async ({ fileId, isSold }: { fileId: string, isSold: boolean }) => {
      const response = await fetch(`/api/portfolio-files/${fileId}/sold`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isSold })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update sold status');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['portfolio-files', user?.id, defaultPortfolioId]
      });
    }
  });

  const categories = [
    { value: "all", label: "All", icon: FileText },
    { value: "image", label: "Images", icon: Image },
    { value: "video", label: "Videos", icon: Video },
    { value: "audio", label: "Audio", icon: Music },
  ];

  const filteredFiles = selectedCategory === "all" 
    ? (mediaFiles as any[] || []) 
    : (mediaFiles as any[] || []).filter((file: any) => file.fileType?.startsWith(selectedCategory));
  
  // Debug logging
  if (filteredFiles.length > 0) {
    console.log('[Gallery Debug] Files:', filteredFiles.map(f => ({ 
      title: f.title || f.fileName, 
      isPublic: f.isPublic,
      type: typeof f.isPublic 
    })));
  }

  const getFileIcon = (fileType: string) => {
    if (fileType?.startsWith('image/')) return Image;
    if (fileType?.startsWith('video/')) return Video;
    if (fileType?.startsWith('audio/')) return Music;
    return FileText;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryLabel = (category: string) => {
    const categoryMap: { [key: string]: string } = {
      'digital_art': 'Digital Art',
      'traditional_art': 'Traditional Art',
      'photography': 'Photography',
      'video': 'Video/Animation',
      'music': 'Music/Audio',
      'sculpture': 'Sculpture',
      'illustration': 'Illustration',
      'graphic_design': 'Graphic Design',
      'concept_art': 'Concept Art',
      'mixed_media': 'Mixed Media'
    };
    return categoryMap[category] || category;
  };

  return (
    <div className="space-y-4">
      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <Button
              key={category.value}
              variant={selectedCategory === category.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.value)}
              className="flex items-center space-x-2"
            >
              <Icon className="w-3 h-3" />
              <span>{category.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Media Grid */}
      {filesLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="aspect-[4/3] bg-gray-200 rounded-t-lg"></div>
              <CardContent className="p-3">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredFiles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFiles.map((file: any) => {
            const FileIcon = getFileIcon(file.fileType);
            
            return (
              <Card key={file.id} className="group hover:shadow-md transition-shadow">
                <div className="relative">
                  {file.fileType?.startsWith('image/') ? (
                    <div className="relative w-full aspect-[4/3] overflow-hidden rounded-t-lg">
                      <img 
                        src={file.fileUrl} 
                        alt={file.fileName}
                        className="w-full h-full object-cover bg-gray-50"
                      />
                    </div>
                  ) : file.fileType?.startsWith('video/') ? (
                    <div className="relative w-full aspect-video overflow-hidden rounded-t-lg">
                      <video 
                        src={file.fileUrl}
                        className="w-full h-full object-cover bg-gray-50"
                        controls
                      />
                    </div>
                  ) : (
                    <div className="w-full aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-lg flex items-center justify-center">
                      <FileIcon className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  
                </div>
                
                <CardContent className="p-3">
                  <h3 className="font-medium text-gray-900 mb-1 truncate text-sm">
                    {file.title || file.fileName}
                  </h3>
                  {file.category && (
                    <div className="mb-1">
                      <Badge variant="secondary" className="text-xs">
                        {getCategoryLabel(file.category)}
                      </Badge>
                    </div>
                  )}
                  <p className="text-xs text-gray-600 mb-2">
                    {formatFileSize(file.fileSize)} • {new Date(file.uploadedAt).toLocaleDateString()}
                  </p>
                  
                  {/* Price Display */}
                  {file.price && (
                    <div className="mb-2">
                      <Badge variant="secondary" className="text-sm font-semibold bg-emerald-100 text-emerald-700">
                        ${parseFloat(file.price).toFixed(2)}
                      </Badge>
                    </div>
                  )}
                  
                  {/* Metadata Display */}
                  {file.metadata && file.description && (
                    <div className="mb-2 p-2 bg-gray-50 rounded text-xs">
                      <p className="text-gray-600 line-clamp-2">
                        {file.description}
                      </p>
                    </div>
                  )}
                  
                  {/* Action buttons */}
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex flex-wrap gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className={`h-7 px-2 text-xs ${file.isPublic ? 'bg-green-50 border-green-300 text-green-700' : 'bg-gray-50'}`}
                        onClick={() => toggleVisibilityMutation.mutate({
                          fileId: file.id,
                          isPublic: !file.isPublic
                        })}
                        title={file.isPublic ? 'Click to make private' : 'Click to make public'}
                      >
                        {file.isPublic ? <Eye className="w-3 h-3 mr-1" /> : <EyeOff className="w-3 h-3 mr-1" />}
                        {file.isPublic ? 'Public' : 'Private'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs"
                        onClick={() => toggleSoldMutation.mutate({ 
                          fileId: file.id, 
                          isSold: !file.isSold 
                        })}
                        disabled={toggleSoldMutation.isPending}
                        title={file.isSold ? 'Mark as available' : 'Mark as sold'}
                      >
                        {file.isSold ? (
                          <CheckCircle className="w-3 h-3 mr-1 text-green-600" />
                        ) : (
                          <ShoppingCart className="w-3 h-3 mr-1" />
                        )}
                        {file.isSold ? 'Sold' : 'Available'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs"
                        onClick={() => setLocation("/user-gallery")}
                      >
                        Edit
                      </Button>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 w-7 p-0 text-red-600 hover:text-red-700"
                      onClick={() => deleteFileMutation.mutate(file.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="text-center py-8 border-dashed">
          <CardContent>
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Image className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">
              No {selectedCategory === 'all' ? 'media files' : selectedCategory + ' files'} yet
            </h3>
            <p className="text-xs text-gray-600">
              Upload your creative work to start building your gallery
            </p>
          </CardContent>
        </Card>
      )}

      {/* View All Link */}
      {filteredFiles.length > 6 && (
        <div className="text-center">
          <Button variant="outline" onClick={() => setLocation("/user-gallery")}>
            View All Files ({filteredFiles.length})
          </Button>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [bio, setBio] = useState("");
  const [showUploader, setShowUploader] = useState(false);
  const [, setLocation] = useLocation();

  // Get or create user's portfolio atomically
  const { data: portfolio, isLoading: portfolioLoading } = useQuery<any>({
    queryKey: ['portfolio', user?.id],  // Unique per user
    queryFn: async () => {
      const response = await fetch('/api/portfolios/current');
      if (!response.ok) throw new Error('Failed to fetch portfolio');
      return response.json();
    },
    enabled: !!user?.id
  });
  
  const userPortfolioId = portfolio?.id;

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
            {user.userType === 'artist' && !user.isVerified && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-600" data-testid="verification-status">
                Verification Pending
              </Badge>
            )}
          </div>
        </div>

        {/* Role Switcher */}
        <RoleSwitcher />

        {/* Subscription Status (Artists Only) */}
        {user.userType === 'artist' && (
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

        {/* My Gallery Section */}
        <div className="mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Image className="w-5 h-5" />
                <span>My Gallery</span>
              </CardTitle>
              <Button 
                size="sm" 
                onClick={() => setShowUploader(true)}
                disabled={!userPortfolioId || portfolioLoading}
                className="bg-purple-600 hover:bg-purple-700"
                data-testid="button-upload-media"
              >
                <Plus className="w-4 h-4 mr-2" />
                {portfolioLoading ? "Loading..." : "Upload Media"}
              </Button>
            </CardHeader>
            <CardContent>
              <UserGallerySection />
            </CardContent>
          </Card>
        </div>

        {/* Media Upload Modal */}
        {showUploader && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowUploader(false)}>
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Upload Media</h2>
                <Button variant="ghost" size="sm" onClick={() => setShowUploader(false)}>
                  ✕
                </Button>
              </div>
              <MediaUploader
                portfolioId={userPortfolioId || ''}
                onUploadComplete={() => {
                  setShowUploader(false);
                  queryClient.invalidateQueries({
                    queryKey: ['/api/portfolios', 'files']
                  });
                }}
                onClose={() => setShowUploader(false)}
              />
            </div>
          </div>
        )}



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
