import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { Briefcase, MapPin, Clock, DollarSign, Users } from "lucide-react";

interface Job {
  id: string;
  title: string;
  description: string;
  company: string;
  location?: string;
  jobType: string;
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

export default function MyJobs() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: jobs, isLoading } = useQuery<Job[]>({
    queryKey: ['/api/jobs/my-jobs'],
    enabled: isAuthenticated,
  });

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
                        onClick={() => {
                          toast({
                            title: "Coming Soon",
                            description: "Edit functionality will be available soon.",
                          });
                        }}
                        data-testid={`button-edit-job-${job.id}`}
                      >
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          toast({
                            title: "Coming Soon",
                            description: "View applications functionality will be available soon.",
                          });
                        }}
                        data-testid={`button-view-applications-${job.id}`}
                      >
                        View Applications
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <AIAssistant />
    </div>
  );
}
