import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { Briefcase, MapPin, Clock, DollarSign, Users, Trash2, Edit, Loader2, FileText, Mail, User } from "lucide-react";

interface Job {
  id: string;
  title: string;
  description: string;
  company: string;
  location?: string;
  jobType: string;
  category?: string;
  experienceLevel?: string;
  budget?: {
    min?: number;
    max?: number;
    currency: string;
    type: string;
  };
  skills?: string[];
  requirements?: string;
  isActive: boolean;
  applicationsCount: number;
  createdAt: string;
}

interface Application {
  id: string;
  jobId: string;
  artistId: string;
  coverLetter: string;
  proposedRate?: string;
  status: string;
  createdAt: string;
  artistName?: string;
  artistEmail?: string;
}

export default function MyJobs() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<string | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [jobToEdit, setJobToEdit] = useState<Job | null>(null);
  const [applicationsDialogOpen, setApplicationsDialogOpen] = useState(false);
  const [selectedJobForApplications, setSelectedJobForApplications] = useState<Job | null>(null);

  const { data: jobs, isLoading } = useQuery<Job[]>({
    queryKey: ['/api/jobs/my-jobs'],
    enabled: isAuthenticated,
  });

  const { data: applications, isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ['/api/jobs', selectedJobForApplications?.id, 'applications'],
    enabled: !!selectedJobForApplications?.id,
  });

  const deleteMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return await apiRequest("DELETE", `/api/jobs/${jobId}`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Job deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/my-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      setDeleteDialogOpen(false);
      setJobToDelete(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ jobId, data }: { jobId: string; data: Partial<Job> }) => {
      return await apiRequest("PUT", `/api/jobs/${jobId}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Job updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/my-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      setEditDialogOpen(false);
      setJobToEdit(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (jobId: string) => {
    setJobToDelete(jobId);
    setDeleteDialogOpen(true);
  };

  const handleEditClick = (job: Job) => {
    setJobToEdit(job);
    setEditDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (jobToDelete) {
      deleteMutation.mutate(jobToDelete);
    }
  };

  const handleEditSave = () => {
    if (jobToEdit) {
      updateMutation.mutate({
        jobId: jobToEdit.id,
        data: {
          title: jobToEdit.title,
          description: jobToEdit.description,
          company: jobToEdit.company,
          location: jobToEdit.location,
          jobType: jobToEdit.jobType,
          category: jobToEdit.category,
          experienceLevel: jobToEdit.experienceLevel,
          requirements: jobToEdit.requirements,
          budget: jobToEdit.budget,
          skills: jobToEdit.skills,
        },
      });
    }
  };

  const handleViewApplications = (job: Job) => {
    setSelectedJobForApplications(job);
    setApplicationsDialogOpen(true);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
        <AIAssistant />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Please Log In</CardTitle>
              <CardDescription>You need to be logged in to view your posted jobs.</CardDescription>
            </CardHeader>
          </Card>
        </div>
        <AIAssistant />
      </div>
    );
  }

  const formatJobType = (type: string) => {
    const types: Record<string, string> = {
      full_time: "Full-time",
      part_time: "Part-time",
      contract: "Contract",
      project_based: "Project Based",
    };
    return types[type] || type;
  };

  const formatExperienceLevel = (level?: string) => {
    if (!level) return null;
    const levels: Record<string, string> = {
      entry: "Entry Level",
      mid: "Mid Level",
      senior: "Senior Level",
    };
    return levels[level] || level;
  };

  const formatBudget = (budget?: Job['budget']) => {
    if (!budget) return null;
    
    const { min, max, currency, type } = budget;
    const symbol = currency === 'USD' ? '$' : currency;
    
    if (min && max) {
      return `${symbol}${min.toLocaleString()} - ${symbol}${max.toLocaleString()} ${type === 'hourly' ? '/hr' : ''}`;
    } else if (min) {
      return `${symbol}${min.toLocaleString()}+ ${type === 'hourly' ? '/hr' : ''}`;
    } else if (max) {
      return `Up to ${symbol}${max.toLocaleString()} ${type === 'hourly' ? '/hr' : ''}`;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 text-slate-900 dark:text-white" data-testid="text-page-title">
              My Job Postings
            </h1>
            <p className="text-slate-600 dark:text-slate-400" data-testid="text-page-description">
              Manage and view all your job postings
            </p>
          </div>

          {/* Post New Job Button */}
          <div className="mb-6">
            <Button 
              onClick={() => setLocation('/post-job')}
              className="bg-emerald-600 hover:bg-emerald-700"
              data-testid="button-post-new-job"
            >
              <Briefcase className="mr-2 h-4 w-4" />
              Post New Job
            </Button>
          </div>

          {/* Jobs List */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64 w-full" data-testid={`skeleton-job-${i}`} />
              ))}
            </div>
          ) : !jobs || jobs.length === 0 ? (
            <Card data-testid="card-no-jobs">
              <CardHeader>
                <CardTitle>No Jobs Posted Yet</CardTitle>
                <CardDescription>
                  You haven't posted any jobs yet. Click the "Post New Job" button to create your first job posting.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="space-y-6">
              {jobs.map((job) => (
                <Card 
                  key={job.id} 
                  className="hover:shadow-lg transition-shadow duration-200"
                  data-testid={`card-job-${job.id}`}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle className="text-2xl" data-testid={`text-job-title-${job.id}`}>
                            {job.title}
                          </CardTitle>
                          <Badge 
                            variant={job.isActive ? "default" : "secondary"}
                            className={job.isActive ? "bg-emerald-600" : ""}
                            data-testid={`badge-job-status-${job.id}`}
                          >
                            {job.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <CardDescription data-testid={`text-job-company-${job.id}`}>
                          {job.company}
                        </CardDescription>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Users className="h-4 w-4" />
                        <span data-testid={`text-applications-count-${job.id}`}>
                          {job.applicationsCount} {job.applicationsCount === 1 ? 'application' : 'applications'}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {/* Job Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      {job.location && (
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                          <MapPin className="h-4 w-4" />
                          <span className="text-sm" data-testid={`text-job-location-${job.id}`}>{job.location}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <Clock className="h-4 w-4" />
                        <span className="text-sm" data-testid={`text-job-type-${job.id}`}>{formatJobType(job.jobType)}</span>
                      </div>
                      
                      {formatBudget(job.budget) && (
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                          <DollarSign className="h-4 w-4" />
                          <span className="text-sm" data-testid={`text-job-budget-${job.id}`}>{formatBudget(job.budget)}</span>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-slate-700 dark:text-slate-300 mb-4 line-clamp-2" data-testid={`text-job-description-${job.id}`}>
                      {job.description}
                    </p>

                    {/* Skills */}
                    {job.skills && job.skills.length > 0 && (
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {job.skills.map((skill, index) => (
                            <Badge 
                              key={index} 
                              variant="outline"
                              data-testid={`badge-skill-${job.id}-${index}`}
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Experience Level */}
                    {formatExperienceLevel(job.experienceLevel) && (
                      <div className="mb-4">
                        <Badge variant="secondary" data-testid={`badge-experience-${job.id}`}>
                          {formatExperienceLevel(job.experienceLevel)}
                        </Badge>
                      </div>
                    )}

                    {/* Posted Date */}
                    <div className="text-sm text-slate-500 dark:text-slate-500 mt-4">
                      Posted on {new Date(job.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditClick(job)}
                        data-testid={`button-edit-job-${job.id}`}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDeleteClick(job.id)}
                        data-testid={`button-delete-job-${job.id}`}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewApplications(job)}
                        data-testid={`button-view-applications-${job.id}`}
                      >
                        <Users className="h-4 w-4 mr-2" />
                        View Applications ({job.applicationsCount})
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Job Posting?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your job posting and remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Job Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Job Posting</DialogTitle>
          </DialogHeader>
          
          {jobToEdit && (
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="edit-title">Job Title</Label>
                <Input
                  id="edit-title"
                  value={jobToEdit.title}
                  onChange={(e) => setJobToEdit({ ...jobToEdit, title: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="edit-company">Company</Label>
                <Input
                  id="edit-company"
                  value={jobToEdit.company}
                  onChange={(e) => setJobToEdit({ ...jobToEdit, company: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={jobToEdit.description}
                  onChange={(e) => setJobToEdit({ ...jobToEdit, description: e.target.value })}
                  rows={6}
                />
              </div>
              
              <div>
                <Label htmlFor="edit-location">Location</Label>
                <Input
                  id="edit-location"
                  value={jobToEdit.location || ''}
                  onChange={(e) => setJobToEdit({ ...jobToEdit, location: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="edit-category">Category</Label>
                <Select
                  value={jobToEdit.category || ''}
                  onValueChange={(value) => setJobToEdit({ ...jobToEdit, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="illustration">Illustration</SelectItem>
                    <SelectItem value="logo_design">Logo Design</SelectItem>
                    <SelectItem value="character_design">Character Design</SelectItem>
                    <SelectItem value="concept_art">Concept Art</SelectItem>
                    <SelectItem value="3d_modeling">3D Modeling</SelectItem>
                    <SelectItem value="animation">Animation</SelectItem>
                    <SelectItem value="motion_graphics">Motion Graphics</SelectItem>
                    <SelectItem value="photography">Photography</SelectItem>
                    <SelectItem value="music">Music</SelectItem>
                    <SelectItem value="video_editing">Video Editing</SelectItem>
                    <SelectItem value="web_design">Web Design</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="edit-jobType">Job Type</Label>
                <Select
                  value={jobToEdit.jobType}
                  onValueChange={(value) => setJobToEdit({ ...jobToEdit, jobType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full_time">Full-time</SelectItem>
                    <SelectItem value="part_time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="project_based">Project Based</SelectItem>
                    <SelectItem value="freelance">Freelance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="edit-experienceLevel">Experience Level</Label>
                <Select
                  value={jobToEdit.experienceLevel || ''}
                  onValueChange={(value) => setJobToEdit({ ...jobToEdit, experienceLevel: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entry">Entry Level</SelectItem>
                    <SelectItem value="mid">Mid Level</SelectItem>
                    <SelectItem value="senior">Senior Level</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="edit-requirements">Requirements</Label>
                <Textarea
                  id="edit-requirements"
                  value={jobToEdit.requirements || ''}
                  onChange={(e) => setJobToEdit({ ...jobToEdit, requirements: e.target.value })}
                  rows={4}
                />
              </div>

              {/* Budget Fields */}
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="edit-budget-type">Budget Type</Label>
                  <Select
                    value={jobToEdit.budget?.type || 'project'}
                    onValueChange={(value) => setJobToEdit({ 
                      ...jobToEdit, 
                      budget: { 
                        ...jobToEdit.budget, 
                        type: value as 'hourly' | 'project',
                        currency: jobToEdit.budget?.currency || 'USD',
                        min: jobToEdit.budget?.min,
                        max: jobToEdit.budget?.max,
                      } 
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="project">Project Budget</SelectItem>
                      <SelectItem value="hourly">Hourly Rate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="edit-budget-min">Min Budget ($)</Label>
                  <Input
                    id="edit-budget-min"
                    type="number"
                    step="0.01"
                    value={jobToEdit.budget?.min || ''}
                    onChange={(e) => setJobToEdit({ 
                      ...jobToEdit, 
                      budget: { 
                        ...jobToEdit.budget, 
                        min: e.target.value ? Number(e.target.value) : undefined,
                        currency: jobToEdit.budget?.currency || 'USD',
                        type: jobToEdit.budget?.type || 'project',
                        max: jobToEdit.budget?.max,
                      } 
                    })}
                    placeholder="5000"
                  />
                </div>

                <div>
                  <Label htmlFor="edit-budget-max">Max Budget ($)</Label>
                  <Input
                    id="edit-budget-max"
                    type="number"
                    step="0.01"
                    value={jobToEdit.budget?.max || ''}
                    onChange={(e) => setJobToEdit({ 
                      ...jobToEdit, 
                      budget: { 
                        ...jobToEdit.budget, 
                        max: e.target.value ? Number(e.target.value) : undefined,
                        currency: jobToEdit.budget?.currency || 'USD',
                        type: jobToEdit.budget?.type || 'project',
                        min: jobToEdit.budget?.min,
                      } 
                    })}
                    placeholder="10000"
                  />
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSave}
              disabled={updateMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Applications Dialog */}
      <Dialog open={applicationsDialogOpen} onOpenChange={setApplicationsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Applications for {selectedJobForApplications?.title}
            </DialogTitle>
            <DialogDescription>
              Review and manage applications for this job posting
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {applicationsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : !applications || applications.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  No Applications Yet
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  This job hasn't received any applications yet. Check back later!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((application) => (
                  <Card key={application.id} className="border-slate-200 dark:border-slate-800">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <User className="h-4 w-4 text-slate-500" />
                            <CardTitle className="text-lg">
                              {application.artistName || "Unknown Artist"}
                            </CardTitle>
                            <Badge
                              variant={
                                application.status === 'pending' ? 'secondary' :
                                application.status === 'accepted' ? 'default' :
                                application.status === 'rejected' ? 'destructive' :
                                'outline'
                              }
                              className={
                                application.status === 'accepted' ? 'bg-emerald-600' : ''
                              }
                            >
                              {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                            </Badge>
                          </div>
                          {application.artistEmail && (
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                              <Mail className="h-3 w-3" />
                              {application.artistEmail}
                            </div>
                          )}
                        </div>
                        <div className="text-sm text-slate-500">
                          {new Date(application.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Cover Letter */}
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="h-4 w-4 text-slate-500" />
                            <Label className="text-sm font-semibold">Cover Letter</Label>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-slate-50 dark:bg-slate-900 p-3 rounded-md">
                            {application.coverLetter}
                          </p>
                        </div>

                        {/* Proposed Rate */}
                        {application.proposedRate && (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <DollarSign className="h-4 w-4 text-slate-500" />
                              <Label className="text-sm font-semibold">Proposed Rate</Label>
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-300">
                              ${parseFloat(application.proposedRate).toLocaleString()} USD
                            </p>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              toast({
                                title: "Feature Coming Soon",
                                description: "Application status management will be available soon.",
                              });
                            }}
                          >
                            View Artist Profile
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setApplicationsDialogOpen(false);
                setSelectedJobForApplications(null);
              }}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AIAssistant />
    </div>
  );
}
