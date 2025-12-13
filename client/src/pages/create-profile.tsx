import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useAuthErrorHandler } from "@/hooks/useAuthErrorHandler";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertArtistProfileSchema, insertPortfolioItemSchema } from "@shared/schema";
import { z } from "zod";
import { X, Plus, Upload, Loader2, Camera, User } from "lucide-react";
import { MediaUploader } from "@/components/MediaUploader";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const createProfileSchema = insertArtistProfileSchema.extend({
  skills: z.array(z.string()).optional(),
  socialLinks: z.record(z.string()).optional(),
});

const portfolioItemSchema = insertPortfolioItemSchema.pick({
  title: true,
  description: true,
  category: true,
});

type CreateProfileForm = z.infer<typeof createProfileSchema>;
type PortfolioItemForm = z.infer<typeof portfolioItemSchema>;

// Portfolio file interface for display
interface PortfolioFileDisplay {
  portfolioFileId?: string;
  id?: string;
  fileName?: string;
  name?: string;
  fileSize?: number;
  fileType?: string;
  type?: string;
  fileUrl?: string;
  url?: string;
}

export default function CreateProfile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const { handleAuthError } = useAuthErrorHandler();
  const queryClient = useQueryClient();
  const [currentSkill, setCurrentSkill] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});
  const [newSocialPlatform, setNewSocialPlatform] = useState("");
  const [newSocialUrl, setNewSocialUrl] = useState("");
  const [showPortfolioUploader, setShowPortfolioUploader] = useState(false);
  const [showAvatarUploader, setShowAvatarUploader] = useState(false);
  const [currentPortfolioId, setCurrentPortfolioId] = useState<string | null>(null);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItemForm[]>([]);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        setLocation("/");
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch existing artist profile
  const { data: existingProfile } = useQuery({
    queryKey: ["/api/artist-profiles", user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/artist-profiles/${user?.id}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
    retry: false,
    enabled: !!user?.id,
  });

  // Fetch user's portfolios
  const { data: portfolios = [] } = useQuery<Array<{ id: string; name: string; description: string; userId: string }>>({
    queryKey: ["/api/portfolios"],
    enabled: !!user?.id,
  });

  // Set currentPortfolioId when portfolios load
  useEffect(() => {
    if (portfolios.length > 0 && !currentPortfolioId) {
      setCurrentPortfolioId(portfolios[0].id);
    }
  }, [portfolios, currentPortfolioId]);

  // Fetch portfolio files for display
  const { data: portfolioFiles = [], refetch: refetchPortfolioFiles } = useQuery({
    queryKey: ["/api/portfolios", currentPortfolioId, "files"],
    queryFn: async () => {
      if (!currentPortfolioId) return [];
      const res = await fetch(`/api/portfolios/${currentPortfolioId}/files`, {
        credentials: 'include'
      });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!currentPortfolioId,
  });

  // Get or create a default portfolio for this user
  const createPortfolioMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/portfolios", {
        name: "Profile Portfolio",
        description: "Portfolio for artist profile"
      });
      return await response.json(); // Parse JSON here and return the parsed object
    },
    onSuccess: (newPortfolio) => {
      queryClient.invalidateQueries({ queryKey: ["/api/portfolios"] });
      // Set the current portfolio ID when a new portfolio is created
      setCurrentPortfolioId(newPortfolio.id);
    }
  });

  // Get portfolio ID - either existing or create new
  const getPortfolioId = async (): Promise<string> => {
    if (portfolios.length > 0) {
      const portfolioId = portfolios[0].id;
      setCurrentPortfolioId(portfolioId);
      return portfolioId;
    }
    
    const newPortfolio = await createPortfolioMutation.mutateAsync();
    setCurrentPortfolioId(newPortfolio.id);
    return newPortfolio.id;
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CreateProfileForm>({
    resolver: zodResolver(createProfileSchema),
    defaultValues: {
      displayName: "",
      specialty: "",
      bio: "",
      location: "",
      experience: "",
      hourlyRate: "",
      availability: "",
      userId: user?.id || "", // Add userId to default values
    },
  });

  // Update form when existing profile loads
  useEffect(() => {
    if (existingProfile) {
      setValue("displayName", existingProfile.displayName || "");
      setValue("specialty", existingProfile.specialty || "");
      setValue("bio", existingProfile.bio || "");
      setValue("location", existingProfile.location || "");
      setValue("experience", existingProfile.experience || "");
      setValue("hourlyRate", existingProfile.hourlyRate || "");
      setValue("availability", existingProfile.availability || "");
      
      if (existingProfile.skills) {
        setSkills(existingProfile.skills);
      }
      
      if (existingProfile.socialLinks) {
        setSocialLinks(existingProfile.socialLinks);
      }
    }
  }, [existingProfile, setValue]);

  const createProfileMutation = useMutation({
    mutationFn: async (data: CreateProfileForm) => {
      const payload = {
        ...data,
        skills,
        socialLinks,
        userId: user?.id,
      };

      // Profile save initiated
      
      if (existingProfile) {
        return await apiRequest("PATCH", `/api/artist-profiles/${user?.id}`, payload);
      } else {
        return await apiRequest("POST", "/api/artist-profiles", payload);
      }
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Profile saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/artist-profiles", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolios"] });
    },
    onError: (error) => {
      if (handleAuthError(error)) return;
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addSkill = () => {
    if (currentSkill.trim() && !skills.includes(currentSkill.trim())) {
      setSkills([...skills, currentSkill.trim()]);
      setCurrentSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const addSocialLink = () => {
    if (newSocialPlatform.trim() && newSocialUrl.trim()) {
      setSocialLinks({
        ...socialLinks,
        [newSocialPlatform.trim()]: newSocialUrl.trim(),
      });
      setNewSocialPlatform("");
      setNewSocialUrl("");
    }
  };

  const removeSocialLink = (platform: string) => {
    const newLinks = { ...socialLinks };
    delete newLinks[platform];
    setSocialLinks(newLinks);
  };

  // Profile image upload handler
  const handleAvatarUploadComplete = async () => {
    setShowAvatarUploader(false);
    
    // Refresh user data to get any updates
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    queryClient.invalidateQueries({ queryKey: ["/api/artist-profiles", user?.id] });
    
    toast({
      title: "Upload Complete",
      description: "Profile picture uploaded successfully!",
    });
  };

  // Handle file selection for profile picture
  const handleProfilePictureUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select an image smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('profileImage', file);

      const response = await fetch(`/api/users/${user?.id}/profile-image`, {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      
      // Update the user data immediately
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/artist-profiles", user?.id] });
      
      toast({
        title: "Success",
        description: "Profile picture updated successfully!",
      });

    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to upload profile picture. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // Portfolio file upload handler using MediaUploader
  const handlePortfolioUploadComplete = async () => {
    setShowPortfolioUploader(false);
    
    try {
      // Use currentPortfolioId instead of portfolios[0] to avoid race conditions
      if (currentPortfolioId) {
        // Invalidate queries to trigger refetch of portfolio files
        queryClient.invalidateQueries({ queryKey: ["/api/portfolios", currentPortfolioId, "files"] });
        queryClient.invalidateQueries({ queryKey: ["/api/portfolios"] });
        // Also trigger a direct refetch for immediate UI update
        refetchPortfolioFiles();
      }
      
      toast({
        title: "Success",
        description: "Portfolio files uploaded successfully!",
      });
    } catch (error) {
      toast({
        title: "Warning",
        description: "Files uploaded but couldn't refresh the list",
        variant: "destructive",
      });
    }
  };

  const removePortfolioItem = async (index: number) => {
    const fileToRemove = portfolioFiles[index];
    if (fileToRemove && fileToRemove.id && currentPortfolioId) {
      try {
        const response = await fetch(`/api/portfolios/${currentPortfolioId}/files/${fileToRemove.id}`, {
          method: 'DELETE',
          credentials: 'include'
        });
        if (response.ok) {
          // Refetch files after deletion
          queryClient.invalidateQueries({ queryKey: ["/api/portfolios", currentPortfolioId, "files"] });
          refetchPortfolioFiles();
          toast({
            title: "Success",
            description: "File removed successfully",
          });
        } else {
          throw new Error('Failed to delete file');
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to remove file",
          variant: "destructive",
        });
      }
    }
    setPortfolioItems(portfolioItems.filter((_, i) => i !== index));
  };

  const updatePortfolioItem = (index: number, field: keyof PortfolioItemForm, value: string) => {
    const updated = [...portfolioItems];
    updated[index] = { ...updated[index], [field]: value };
    setPortfolioItems(updated);
  };

  const onSubmit = async (data: CreateProfileForm) => {
    // Remove portfolioUrls since it's not part of the artist profile schema
    // Portfolio files are managed separately via the MediaUploader
    const profileData = {
      ...data,
      userId: user?.id || '',
    };
    
    createProfileMutation.mutate(profileData);
  };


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

  const experienceLevels = [
    "beginner",
    "intermediate",
    "expert"
  ];

  const availabilityOptions = [
    "full_time",
    "part_time",
    "project_based"
  ];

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

  if (!user.userTypes?.includes('artist')) {
    return (
      <div className="min-h-screen bg-neutral-50" data-testid="create-profile-page">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12" data-testid="not-artist-message">
            <h3 className="text-lg font-semibold text-neutral-800 mb-2">Artist Profile Only</h3>
            <p className="text-neutral-600 mb-4">Only artists can create artist profiles.</p>
            <Button onClick={() => setLocation("/")} data-testid="back-home-button">
              Back to Home
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="create-profile-page">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8" data-testid="page-header">
          <h1 className="text-3xl font-inter font-bold text-neutral-800 mb-2" data-testid="page-title">
            {existingProfile ? "Edit Profile" : "Create Artist Profile"}
          </h1>
          <p className="text-lg text-neutral-600" data-testid="page-subtitle">
            {existingProfile ? "Update your information and portfolio" : "Set up your professional artist profile"}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" data-testid="profile-form">
          {/* Profile Picture */}
          <Card data-testid="profile-picture-card">
            <CardHeader>
              <CardTitle>Profile Picture</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={user?.profileImageUrl || undefined} alt="Profile picture" />
                  <AvatarFallback className="text-lg">{getUserInitials()}</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAvatarUploader(true)}
                    data-testid="upload-avatar-button"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    {user?.profileImageUrl ? 'Change Picture' : 'Upload Picture'}
                  </Button>
                  <p className="text-sm text-neutral-500">
                    Upload a profile picture to help clients recognize you
                  </p>
                </div>
              </div>
              
              {showAvatarUploader && (
                <div className="mt-4 p-4 border rounded-lg bg-blue-50 border-blue-200">
                  <h4 className="font-medium text-blue-900 mb-2">Upload Profile Picture</h4>
                  <p className="text-sm text-blue-800 mb-4">
                    Choose a professional photo that represents you. Max file size: 10MB.
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePictureUpload}
                    className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <div className="flex space-x-2 mt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowAvatarUploader(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Basic Information */}
          <Card data-testid="basic-info-card">
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div data-testid="display-name-field">
                  <Label htmlFor="displayName">Display Name *</Label>
                  <Input
                    id="displayName"
                    {...register("displayName")}
                    placeholder="Your professional name"
                    data-testid="display-name-input"
                  />
                  {errors.displayName && (
                    <p className="text-sm text-destructive mt-1" data-testid="display-name-error">
                      {errors.displayName.message}
                    </p>
                  )}
                </div>

                <div data-testid="specialty-field">
                  <Label htmlFor="specialty">Specialty *</Label>
                  <Select onValueChange={(value) => setValue("specialty", value)} value={watch("specialty")}>
                    <SelectTrigger data-testid="specialty-select">
                      <SelectValue placeholder="Select your specialty" />
                    </SelectTrigger>
                    <SelectContent>
                      {specialties.map((specialty) => (
                        <SelectItem key={specialty} value={specialty} data-testid={`specialty-option-${specialty}`}>
                          {specialty.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.specialty && (
                    <p className="text-sm text-destructive mt-1" data-testid="specialty-error">
                      {errors.specialty.message}
                    </p>
                  )}
                </div>
              </div>

              <div data-testid="bio-field">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  {...register("bio")}
                  placeholder="Tell potential clients about your experience and style..."
                  rows={4}
                  data-testid="bio-textarea"
                />
                {errors.bio && (
                  <p className="text-sm text-destructive mt-1" data-testid="bio-error">
                    {errors.bio.message}
                  </p>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div data-testid="location-field">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    {...register("location")}
                    placeholder="City, Country"
                    data-testid="location-input"
                  />
                </div>

                <div data-testid="experience-field">
                  <Label htmlFor="experience">Experience Level</Label>
                  <Select onValueChange={(value) => setValue("experience", value)} value={watch("experience") || undefined}>
                    <SelectTrigger data-testid="experience-select">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      {experienceLevels.map((level) => (
                        <SelectItem key={level} value={level} data-testid={`experience-option-${level}`}>
                          {level.charAt(0).toUpperCase() + level.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div data-testid="availability-field">
                  <Label htmlFor="availability">Availability</Label>
                  <Select onValueChange={(value) => setValue("availability", value)} value={watch("availability") || undefined}>
                    <SelectTrigger data-testid="availability-select">
                      <SelectValue placeholder="Select availability" />
                    </SelectTrigger>
                    <SelectContent>
                      {availabilityOptions.map((option) => (
                        <SelectItem key={option} value={option} data-testid={`availability-option-${option}`}>
                          {option.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div data-testid="hourly-rate-field">
                <Label htmlFor="hourlyRate">Hourly Rate (USD)</Label>
                <Input
                  id="hourlyRate"
                  {...register("hourlyRate")}
                  placeholder="50.00"
                  type="number"
                  step="0.01"
                  data-testid="hourly-rate-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* Skills */}
          <Card data-testid="skills-card">
            <CardHeader>
              <CardTitle>Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    value={currentSkill}
                    onChange={(e) => setCurrentSkill(e.target.value)}
                    placeholder="Add a skill"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    data-testid="skill-input"
                  />
                  <Button type="button" onClick={addSkill} data-testid="add-skill-button">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="flex flex-wrap gap-2" data-testid="skills-list">
                  {skills.map((skill, index) => (
                    <Badge key={index} variant="outline" className="flex items-center space-x-1" data-testid={`skill-${index}`}>
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="ml-1 hover:text-destructive"
                        data-testid={`remove-skill-${index}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card data-testid="social-links-card">
            <CardHeader>
              <CardTitle>Social Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid md:grid-cols-3 gap-2">
                  <Input
                    value={newSocialPlatform}
                    onChange={(e) => setNewSocialPlatform(e.target.value)}
                    placeholder="Platform (e.g., website, instagram)"
                    data-testid="social-platform-input"
                  />
                  <Input
                    value={newSocialUrl}
                    onChange={(e) => setNewSocialUrl(e.target.value)}
                    placeholder="URL (e.g., https://your-website.com)"
                    data-testid="social-url-input"
                  />
                  <Button type="button" onClick={addSocialLink} data-testid="add-social-button">
                    Add Link
                  </Button>
                </div>
                
                <div className="text-sm text-neutral-600 bg-blue-50 p-3 rounded-lg">
                  <p className="font-medium mb-1">💡 Tip for secure links:</p>
                  <p>Include "https://" at the start of your URLs (e.g., "https://yoursite.com") to ensure secure connections. If a website shows "connection is not private", it means that site doesn't have proper security certificates - not an issue with your profile.</p>
                </div>
                
                <div className="space-y-2" data-testid="social-links-list">
                  {Object.entries(socialLinks).map(([platform, url], index) => (
                    <div key={platform} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg" data-testid={`social-link-${index}`}>
                      <div>
                        <span className="font-medium capitalize">{platform}: </span>
                        <a 
                          href={url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          {url}
                        </a>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSocialLink(platform)}
                        data-testid={`remove-social-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Portfolio Upload */}
          <Card data-testid="portfolio-card">
            <CardHeader>
              <CardTitle>Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
                  <p className="text-neutral-600 mb-2">Upload your portfolio images</p>
                  <p className="text-sm text-neutral-500 mb-4">Supported formats: JPG, PNG, GIF, WebP (up to 10MB each)</p>
                  
                  <Button 
                    type="button"
                    onClick={async () => {
                      try {
                        const portfolioId = await getPortfolioId();
                        setCurrentPortfolioId(portfolioId);
                        setShowPortfolioUploader(true);
                      } catch (error) {
                        toast({
                          title: "Error",
                          description: "Failed to prepare portfolio. Please try again.",
                          variant: "destructive",
                        });
                      }
                    }}
                    className="bg-neutral-600 hover:bg-neutral-700"
                    disabled={createPortfolioMutation.isPending}
                  >
                    {createPortfolioMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4 mr-2" />
                    )}
                    Upload Portfolio Files
                  </Button>
                </div>

                {portfolioFiles.length > 0 && (
                  <div className="space-y-4" data-testid="portfolio-items">
                    <h4 className="font-medium text-neutral-800">
                      Uploaded Files ({portfolioFiles.length})
                    </h4>
                    {portfolioFiles.map((file: PortfolioFileDisplay, index: number) => (
                      <div key={file.portfolioFileId || index} className="p-4 border border-neutral-200 rounded-lg" data-testid={`portfolio-item-${index}`}>
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-medium">{file.fileName || file.name}</h4>
                            <p className="text-sm text-neutral-500">
                              {file.fileSize ? Math.round(file.fileSize / 1024) : 0} KB • {file.fileType || file.type}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removePortfolioItem(index)}
                            data-testid={`remove-portfolio-${index}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        {(file.fileUrl || file.url) && (
                          <div className="mt-2">
                            {(file.fileType || file.type)?.startsWith('image/') && (
                              <img 
                                src={file.fileUrl || file.url} 
                                alt={file.fileName || file.name}
                                className="w-24 h-24 object-cover rounded border"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end space-x-4" data-testid="form-actions">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setLocation("/")}
              data-testid="cancel-button"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createProfileMutation.isPending}
              data-testid="save-profile-button"
            >
              {createProfileMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {existingProfile ? "Update Profile" : "Create Profile"}
            </Button>
          </div>
        </form>
      </main>

      {/* Portfolio Media Uploader Modal */}
      {showPortfolioUploader && currentPortfolioId && (
        <MediaUploader
          portfolioId={currentPortfolioId}
          onClose={() => setShowPortfolioUploader(false)}
          onUploadComplete={handlePortfolioUploadComplete}
        />
      )}
      
      <AIAssistant />
    </div>
  );
}
