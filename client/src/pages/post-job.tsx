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
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertJobSchema, insertCommissionSchema } from "@shared/schema";
import { z } from "zod";
import { X, Plus, Loader2, Briefcase, Palette } from "lucide-react";

const jobFormSchema = insertJobSchema.omit({
  employerId: true,
}).extend({
  skills: z.array(z.string()).optional(),
  budget: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
    currency: z.string().default("USD"),
    type: z.enum(["hourly", "project"]).default("project"),
  }).optional(),
});

const commissionFormSchema = insertCommissionSchema.extend({
  budget: z.object({
    amount: z.number(),
    currency: z.string().default("USD"),
  }).optional(),
});

type JobForm = z.infer<typeof jobFormSchema>;
type CommissionForm = z.infer<typeof commissionFormSchema>;

export default function PostJob() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const { handleAuthError } = useAuthErrorHandler();
  const queryClient = useQueryClient();
  const [postType, setPostType] = useState<"job" | "commission">("job");
  const [currentSkill, setCurrentSkill] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [, setLocation] = useLocation();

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

  // Set default post type based on user type
  useEffect(() => {
    if (user?.userTypes?.includes('client')) {
      setPostType('commission');
    } else if (user?.userTypes?.includes('employer')) {
      setPostType('job');
    }
  }, [user?.userTypes]);

  const {
    register: registerJob,
    handleSubmit: handleSubmitJob,
    formState: { errors: jobErrors },
    setValue: setJobValue,
    watch: watchJob,
    reset: resetJob,
  } = useForm<JobForm>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      title: "",
      description: "",
      company: "",
      location: "",
      workLocation: "",
      jobType: "project_based",
      category: "",
      experienceLevel: "",
      requirements: "",
      budget: {
        min: undefined,
        max: undefined,
        currency: "USD",
        type: "project",
      },
    },
  });

  const {
    register: registerCommission,
    handleSubmit: handleSubmitCommission,
    formState: { errors: commissionErrors },
    setValue: setCommissionValue,
    watch: watchCommission,
    reset: resetCommission,
  } = useForm<CommissionForm>({
    resolver: zodResolver(commissionFormSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      budget: {
        amount: undefined,
        currency: "USD",
      },
      timeline: "",
    },
  });

  const createJobMutation = useMutation({
    mutationFn: async (data: JobForm) => {
      const payload = {
        ...data,
        skills,
      };
      return await apiRequest("POST", "/api/jobs", payload);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Job posted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/my-jobs"] });
      resetJob();
      setSkills([]);
      setLocation("/my-jobs");
    },
    onError: (error) => {
      if (handleAuthError(error)) return;
      toast({
        title: "Error",
        description: "Failed to post job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createCommissionMutation = useMutation({
    mutationFn: async (data: CommissionForm) => {
      const payload = {
        ...data,
        clientId: user?.id,
      };
      return await apiRequest("POST", "/api/commissions", payload);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Commission request posted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
      resetCommission();
      setLocation("/browse-artists");
    },
    onError: (error) => {
      if (handleAuthError(error)) return;
      toast({
        title: "Error",
        description: "Failed to post commission. Please try again.",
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

  const onSubmitJob = async (data: JobForm) => {
    createJobMutation.mutate(data);
  };

  const onSubmitCommission = async (data: CommissionForm) => {
    createCommissionMutation.mutate(data);
  };

  const jobTypes = [
    "full_time",
    "part_time",
    "contract",
    "project_based",
    "freelance"
  ];

  const workLocations = [
    "remote",
    "on_site",
    "hybrid"
  ];

  const experienceLevels = [
    "entry",
    "mid",
    "senior"
  ];

  const jobCategories = [
    "illustration",
    "logo_design",
    "character_design",
    "concept_art",
    "3d_modeling",
    "animation",
    "motion_graphics",
    "photography",
    "music",
    "video_editing",
    "web_design",
    "other"
  ];

  const commissionCategories = [
    "illustration",
    "logo_design",
    "character_design",
    "concept_art",
    "3d_modeling",
    "animation",
    "photography",
    "music",
    "video_editing",
    "web_design",
    "other"
  ];

  const formatLabel = (value: string) => {
    return value
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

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

  if (!user.userTypes?.includes('employer')) {
    return (
      <div className="min-h-screen bg-neutral-50" data-testid="post-job-page">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12" data-testid="not-allowed-message">
            <h3 className="text-lg font-semibold text-neutral-800 mb-2">Employers Only</h3>
            <p className="text-neutral-600 mb-4">Only employers can post job opportunities. Switch to an employer account to post jobs.</p>
            <Button onClick={() => setLocation("/browse-jobs")} data-testid="browse-jobs-button">
              Browse Jobs Instead
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="post-job-page">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8" data-testid="page-header">
          <h1 className="text-3xl font-inter font-bold text-neutral-800 mb-2" data-testid="page-title">
            {postType === 'job' ? 'Post a Job' : 'Request a Commission'}
          </h1>
          <p className="text-lg text-neutral-600" data-testid="page-subtitle">
            {postType === 'job' 
              ? 'Find talented artists for your project or company'
              : 'Request custom artwork from verified artists'
            }
          </p>
        </div>

        {/* Post Type Selector */}
        {user.userTypes?.includes('employer') && (
          <Card className="mb-8" data-testid="post-type-selector">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <Button
                  variant={postType === 'job' ? 'default' : 'outline'}
                  className="h-auto p-6 flex flex-col items-center space-y-2"
                  onClick={() => setPostType('job')}
                  data-testid="job-type-button"
                >
                  <Briefcase className="w-6 h-6" />
                  <span className="font-semibold">Post a Job</span>
                  <span className="text-sm opacity-80">Hire for ongoing work or employment</span>
                </Button>
                <Button
                  variant={postType === 'commission' ? 'default' : 'outline'}
                  className="h-auto p-6 flex flex-col items-center space-y-2"
                  onClick={() => setPostType('commission')}
                  data-testid="commission-type-button"
                >
                  <Palette className="w-6 h-6" />
                  <span className="font-semibold">Request Commission</span>
                  <span className="text-sm opacity-80">Get custom artwork for a specific project</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Job Form */}
        {postType === 'job' && (
          <form onSubmit={handleSubmitJob(onSubmitJob)} className="space-y-8" data-testid="job-form">
            <Card data-testid="job-basic-info">
              <CardHeader>
                <CardTitle>Job Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div data-testid="job-title-field">
                    <Label htmlFor="jobTitle">Job Title *</Label>
                    <Input
                      id="jobTitle"
                      {...registerJob("title")}
                      placeholder="e.g. Senior UI/UX Designer"
                      data-testid="job-title-input"
                    />
                    {jobErrors.title && (
                      <p className="text-sm text-destructive mt-1" data-testid="job-title-error">
                        {jobErrors.title.message}
                      </p>
                    )}
                  </div>

                  <div data-testid="company-field">
                    <Label htmlFor="company">Company *</Label>
                    <Input
                      id="company"
                      {...registerJob("company")}
                      placeholder="Your company name"
                      data-testid="company-input"
                    />
                    {jobErrors.company && (
                      <p className="text-sm text-destructive mt-1" data-testid="company-error">
                        {jobErrors.company.message}
                      </p>
                    )}
                  </div>
                </div>

                <div data-testid="job-description-field">
                  <Label htmlFor="jobDescription">Job Description *</Label>
                  <Textarea
                    id="jobDescription"
                    {...registerJob("description")}
                    placeholder="Describe the role, responsibilities, and what you're looking for..."
                    rows={6}
                    data-testid="job-description-textarea"
                  />
                  {jobErrors.description && (
                    <p className="text-sm text-destructive mt-1" data-testid="job-description-error">
                      {jobErrors.description.message}
                    </p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div data-testid="job-category-field">
                    <Label htmlFor="category">Category *</Label>
                    <Select onValueChange={(value) => setJobValue("category", value)} value={watchJob("category")}>
                      <SelectTrigger data-testid="job-category-select">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {jobCategories.map((category) => (
                          <SelectItem key={category} value={category} data-testid={`job-category-option-${category}`}>
                            {formatLabel(category)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {jobErrors.category && (
                      <p className="text-sm text-destructive mt-1" data-testid="job-category-error">
                        {jobErrors.category.message}
                      </p>
                    )}
                  </div>

                  <div data-testid="job-type-field">
                    <Label htmlFor="jobType">Job Type *</Label>
                    <Select onValueChange={(value) => setJobValue("jobType", value)} value={watchJob("jobType")}>
                      <SelectTrigger data-testid="job-type-select">
                        <SelectValue placeholder="Select job type" />
                      </SelectTrigger>
                      <SelectContent>
                        {jobTypes.map((type) => (
                          <SelectItem key={type} value={type} data-testid={`job-type-option-${type}`}>
                            {formatLabel(type)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div data-testid="experience-level-field">
                    <Label htmlFor="experienceLevel">Experience Level</Label>
                    <Select onValueChange={(value) => setJobValue("experienceLevel", value)} value={watchJob("experienceLevel") || undefined}>
                      <SelectTrigger data-testid="experience-level-select">
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {experienceLevels.map((level) => (
                          <SelectItem key={level} value={level} data-testid={`experience-level-option-${level}`}>
                            {formatLabel(level)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div data-testid="location-field">
                    <Label htmlFor="jobLocation">Location</Label>
                    <Input
                      id="jobLocation"
                      {...registerJob("location")}
                      placeholder="e.g. New York, Los Angeles, London"
                      data-testid="job-location-input"
                    />
                  </div>

                  <div data-testid="work-location-field">
                    <Label htmlFor="workLocation">Work Type</Label>
                    <Select onValueChange={(value) => setJobValue("workLocation", value)} value={watchJob("workLocation") || ""}>
                      <SelectTrigger data-testid="work-location-select">
                        <SelectValue placeholder="Select work type" />
                      </SelectTrigger>
                      <SelectContent>
                        {workLocations.map((type) => (
                          <SelectItem key={type} value={type} data-testid={`work-location-option-${type}`}>
                            {formatLabel(type)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div data-testid="requirements-field">
                  <Label htmlFor="requirements">Requirements</Label>
                  <Textarea
                    id="requirements"
                    {...registerJob("requirements")}
                    placeholder="List specific requirements, qualifications, or must-have skills..."
                    rows={3}
                    data-testid="requirements-textarea"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Budget */}
            <Card data-testid="job-budget-card">
              <CardHeader>
                <CardTitle>Budget</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div data-testid="budget-type-field">
                    <Label>Budget Type</Label>
                    <Select onValueChange={(value) => setJobValue("budget.type", value as "hourly" | "project")} value={watchJob("budget.type")}>
                      <SelectTrigger data-testid="budget-type-select">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="project" data-testid="budget-type-project">Project Budget</SelectItem>
                        <SelectItem value="hourly" data-testid="budget-type-hourly">Hourly Rate</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div data-testid="budget-min-field">
                    <Label htmlFor="budgetMin">Minimum Budget (USD)</Label>
                    <Input
                      id="budgetMin"
                      type="number"
                      step="0.01"
                      value={watchJob("budget.min") ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setJobValue("budget.min", raw === "" ? undefined : Number(raw));
                      }}
                      data-testid="budget-min-input"
                    />
                  </div>

                  <div data-testid="budget-max-field">
                    <Label htmlFor="budgetMax">Maximum Budget (USD)</Label>
                    <Input
                      id="budgetMax"
                      type="number"
                      step="0.01"
                      value={watchJob("budget.max") ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setJobValue("budget.max", raw === "" ? undefined : Number(raw));
                      }}
                      data-testid="budget-max-input"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card data-testid="job-skills-card">
              <CardHeader>
                <CardTitle>Required Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex space-x-2">
                    <Input
                      value={currentSkill}
                      onChange={(e) => setCurrentSkill(e.target.value)}
                      placeholder="Add a required skill"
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

            <div className="flex justify-end space-x-4" data-testid="job-form-actions">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setLocation("/")}
                data-testid="cancel-job-button"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createJobMutation.isPending}
                data-testid="post-job-button"
              >
                {createJobMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Post Job
              </Button>
            </div>
          </form>
        )}

        {/* Commission Form */}
        {postType === 'commission' && (
          <form onSubmit={handleSubmitCommission(onSubmitCommission as any)} className="space-y-8" data-testid="commission-form">
            <Card data-testid="commission-basic-info">
              <CardHeader>
                <CardTitle>Commission Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div data-testid="commission-title-field">
                    <Label htmlFor="commissionTitle">Commission Title *</Label>
                    <Input
                      id="commissionTitle"
                      {...registerCommission("title")}
                      placeholder="e.g. Character Design for Game"
                      data-testid="commission-title-input"
                    />
                    {commissionErrors.title && (
                      <p className="text-sm text-destructive mt-1" data-testid="commission-title-error">
                        {commissionErrors.title.message}
                      </p>
                    )}
                  </div>

                  <div data-testid="commission-category-field">
                    <Label htmlFor="category">Category *</Label>
                    <Select onValueChange={(value) => setCommissionValue("category", value)} value={watchCommission("category")}>
                      <SelectTrigger data-testid="commission-category-select">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {commissionCategories.map((category) => (
                          <SelectItem key={category} value={category} data-testid={`commission-category-option-${category}`}>
                            {formatLabel(category)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {commissionErrors.category && (
                      <p className="text-sm text-destructive mt-1" data-testid="commission-category-error">
                        {commissionErrors.category.message}
                      </p>
                    )}
                  </div>
                </div>

                <div data-testid="commission-description-field">
                  <Label htmlFor="commissionDescription">Project Description *</Label>
                  <Textarea
                    id="commissionDescription"
                    {...registerCommission("description")}
                    placeholder="Describe your project in detail. Include style preferences, dimensions, intended use, and any specific requirements..."
                    rows={6}
                    data-testid="commission-description-textarea"
                  />
                  {commissionErrors.description && (
                    <p className="text-sm text-destructive mt-1" data-testid="commission-description-error">
                      {commissionErrors.description.message}
                    </p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div data-testid="commission-budget-field">
                    <Label htmlFor="commissionBudget">Budget (USD)</Label>
                    <Input
                      id="commissionBudget"
                      type="number"
                      step="0.01"
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        setCommissionValue("budget.amount", isNaN(value) ? 0 : value);
                      }}
                      placeholder="500"
                      data-testid="commission-budget-input"
                    />
                  </div>

                  <div data-testid="commission-deadline-field">
                    <Label htmlFor="deadline">Deadline</Label>
                    <Input
                      id="deadline"
                      type="date"
                      {...registerCommission("timeline")}
                      data-testid="commission-deadline-input"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end space-x-4" data-testid="commission-form-actions">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setLocation("/")}
                data-testid="cancel-commission-button"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createCommissionMutation.isPending}
                data-testid="post-commission-button"
              >
                {createCommissionMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Post Commission
              </Button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
