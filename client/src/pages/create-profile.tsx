import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useAuthErrorHandler } from "@/hooks/useAuthErrorHandler";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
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
import { X, Plus, Upload, Loader2 } from "lucide-react";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from "@uppy/core";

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
  const [portfolioFiles, setPortfolioFiles] = useState<File[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItemForm[]>([]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        document.location.href = "/";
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

      console.log('🔄 Frontend: Saving profile...', { 
        isUpdate: !!existingProfile, 
        userId: user?.id, 
        portfolioFiles: portfolioFiles.length
      });
      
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
      queryClient.invalidateQueries({ queryKey: ["/api/artist-profiles"] });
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

  // Portfolio file upload handlers using ObjectUploader
  const handlePortfolioUploadParameters = async () => {
    try {
      const response = await apiRequest("POST", "/api/objects/upload");
      return {
        method: "PUT" as const,
        url: response.uploadURL,
      };
    } catch (error) {
      console.error('Failed to get upload parameters:', error);
      toast({
        title: "Error",
        description: "Failed to prepare file upload. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handlePortfolioUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    console.log('🔄 Frontend: Portfolio upload completed!', result);
    
    if (result.successful && result.successful.length > 0) {
      const uploadedFiles = result.successful;
      
      // Create portfolio items for uploaded files  
      const newItems: PortfolioItemForm[] = uploadedFiles.map((file) => ({
        title: (file.meta?.name as string)?.split('.')[0] || "Uploaded File",
        description: "",
        category: "artwork",
      }));

      // Store the uploaded file URLs
      const fileUrls = uploadedFiles.map(file => file.uploadURL);
      
      setPortfolioItems([...portfolioItems, ...newItems]);
      setPortfolioFiles(fileUrls as any); // Store URLs instead of File objects
      
      toast({
        title: "Success",
        description: `${uploadedFiles.length} file(s) uploaded successfully!`,
      });
      
      console.log('🔄 Frontend: Portfolio files uploaded to object storage:', fileUrls);
    } else {
      toast({
        title: "Error", 
        description: "File upload failed. Please try again.",
        variant: "destructive",
      });
    }
  };

  const removePortfolioItem = (index: number) => {
    setPortfolioFiles(portfolioFiles.filter((_, i) => i !== index));
    setPortfolioItems(portfolioItems.filter((_, i) => i !== index));
  };

  const updatePortfolioItem = (index: number, field: keyof PortfolioItemForm, value: string) => {
    const updated = [...portfolioItems];
    updated[index] = { ...updated[index], [field]: value };
    setPortfolioItems(updated);
  };

  const onSubmit = async (data: CreateProfileForm) => {
    console.log('🔄 Frontend: Form submission triggered!', { 
      portfolioFilesCount: portfolioFiles.length
    });
    
    // Add userId and portfolio data to form data before mutation
    const dataWithUserId = {
      ...data,
      userId: user?.id,
      portfolioUrls: portfolioFiles // Include uploaded file URLs
    };
    
    // Portfolio files are uploaded to object storage via ObjectUploader
    createProfileMutation.mutate(dataWithUserId);
  };

  // Form validation debugging
  console.log('🔍 Frontend: Form validation state:', {
    hasErrors: Object.keys(errors).length > 0,
    errorFields: Object.keys(errors)
  });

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

  if (user.userType !== 'artist') {
    return (
      <div className="min-h-screen bg-neutral-50" data-testid="create-profile-page">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12" data-testid="not-artist-message">
            <h3 className="text-lg font-semibold text-neutral-800 mb-2">Artist Profile Only</h3>
            <p className="text-neutral-600 mb-4">Only artists can create artist profiles.</p>
            <Button onClick={() => document.location.href = "/"} data-testid="back-home-button">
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
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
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
                    placeholder="URL"
                    data-testid="social-url-input"
                  />
                  <Button type="button" onClick={addSocialLink} data-testid="add-social-button">
                    Add Link
                  </Button>
                </div>
                
                <div className="space-y-2" data-testid="social-links-list">
                  {Object.entries(socialLinks).map(([platform, url], index) => (
                    <div key={platform} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg" data-testid={`social-link-${index}`}>
                      <div>
                        <span className="font-medium capitalize">{platform}: </span>
                        <span className="text-neutral-600">{url}</span>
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
                  
                  <ObjectUploader
                    maxNumberOfFiles={5}
                    maxFileSize={10485760} // 10MB
                    onGetUploadParameters={handlePortfolioUploadParameters}
                    onComplete={handlePortfolioUploadComplete}
                    buttonClassName="bg-neutral-600 hover:bg-neutral-700"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Portfolio Files
                  </ObjectUploader>
                </div>

                {portfolioFiles.length > 0 && (
                  <div key={portfolioFiles.length} className="space-y-4" data-testid="portfolio-items">
                    {portfolioFiles.map((file, index) => (
                      <div key={index} className="p-4 border border-neutral-200 rounded-lg" data-testid={`portfolio-item-${index}`}>
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="font-medium">{file.name}</h4>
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
                        
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label>Title</Label>
                            <Input
                              value={portfolioItems[index]?.title || ""}
                              onChange={(e) => updatePortfolioItem(index, "title", e.target.value)}
                              data-testid={`portfolio-title-${index}`}
                            />
                          </div>
                          <div>
                            <Label>Category</Label>
                            <Input
                              value={portfolioItems[index]?.category || ""}
                              onChange={(e) => updatePortfolioItem(index, "category", e.target.value)}
                              data-testid={`portfolio-category-${index}`}
                            />
                          </div>
                        </div>
                        
                        <div className="mt-4">
                          <Label>Description</Label>
                          <Textarea
                            value={portfolioItems[index]?.description || ""}
                            onChange={(e) => updatePortfolioItem(index, "description", e.target.value)}
                            rows={2}
                            data-testid={`portfolio-description-${index}`}
                          />
                        </div>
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
              onClick={() => document.location.href = "/"}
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
    </div>
  );
}
