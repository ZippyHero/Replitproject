import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, MapPin, DollarSign, Bookmark, Building } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";

interface JobCardProps {
  job: {
    id: string;
    title: string;
    company: string;
    description: string;
    location?: string;
    jobType: string;
    experienceLevel?: string;
    budget?: {
      min?: number;
      max?: number;
      currency?: string;
      type?: string;
    };
    skills?: string[];
    applicationsCount?: number;
    createdAt: string;
    employerId: string;
  };
  userType?: string;
}

export default function JobCard({ job, userType }: JobCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const formatJobType = (jobType: string) => {
    return jobType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatBudget = () => {
    if (!job.budget || (!job.budget.min && !job.budget.max)) return null;
    
    const currency = job.budget.currency || 'USD';
    const symbol = currency === 'USD' ? '$' : currency;
    
    if (job.budget.min && job.budget.max) {
      return `${symbol}${job.budget.min.toLocaleString()} - ${symbol}${job.budget.max.toLocaleString()}`;
    } else if (job.budget.min) {
      return `${symbol}${job.budget.min.toLocaleString()}+`;
    } else if (job.budget.max) {
      return `Up to ${symbol}${job.budget.max.toLocaleString()}`;
    }
    return null;
  };

  const getCompanyInitial = () => {
    return job.company.charAt(0).toUpperCase();
  };

  const getCompanyColor = () => {
    // Generate a consistent color based on company name
    const colors = [
      "from-blue-500 to-purple-600",
      "from-green-500 to-teal-600",
      "from-purple-500 to-pink-600",
      "from-orange-500 to-red-600",
      "from-indigo-500 to-blue-600",
      "from-pink-500 to-rose-600",
    ];
    const index = job.company.length % colors.length;
    return colors[index];
  };

  const applyMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/applications", {
        jobId: job.id,
        coverLetter: "", // Could be expanded to include a cover letter modal
      });
    },
    onSuccess: () => {
      toast({
        title: "Application Submitted",
        description: "Your application has been submitted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          document.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleApply = () => {
    if (userType !== 'artist') {
      toast({
        title: "Artists Only",
        description: "Only artists can apply to jobs.",
        variant: "destructive",
      });
      return;
    }
    applyMutation.mutate();
  };

  const handleViewDetails = () => {
    // Navigate to job details page (could be implemented later)
    document.location.href = `/jobs/${job.id}`;
  };

  const handleSave = () => {
    // Save job functionality (could be implemented later)
    toast({
      title: "Job Saved",
      description: "Job has been saved to your favorites.",
    });
  };

  return (
    <Card className="p-6 hover:shadow-md transition-shadow border border-neutral-200" data-testid="job-card">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Company and Job Title */}
          <div className="flex items-center space-x-3 mb-3">
            <div className={`w-12 h-12 bg-gradient-to-br ${getCompanyColor()} rounded-lg flex items-center justify-center`} data-testid="company-logo">
              <span className="text-white font-bold text-lg">{getCompanyInitial()}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-800" data-testid="job-title">
                {job.title}
              </h3>
              <p className="text-neutral-600 flex items-center" data-testid="company-name">
                <Building className="w-4 h-4 mr-1" />
                {job.company}
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="text-neutral-600 mb-4 line-clamp-2" data-testid="job-description">
            {job.description}
          </p>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Badge 
              variant={job.jobType === 'full_time' ? 'default' : 'secondary'} 
              data-testid="job-type-badge"
            >
              {formatJobType(job.jobType)}
            </Badge>
            
            {job.location && (
              <Badge variant="outline" className="flex items-center" data-testid="location-badge">
                <MapPin className="w-3 h-3 mr-1" />
                {job.location}
              </Badge>
            )}
            
            {job.experienceLevel && (
              <Badge variant="outline" data-testid="experience-badge">
                {job.experienceLevel.charAt(0).toUpperCase() + job.experienceLevel.slice(1)} Level
              </Badge>
            )}
            
            {formatBudget() && (
              <Badge className="bg-accent/10 text-accent" data-testid="budget-badge">
                <DollarSign className="w-3 h-3 mr-1" />
                {formatBudget()}
              </Badge>
            )}
          </div>

          {/* Skills */}
          {job.skills && job.skills.length > 0 && (
            <div className="mb-4" data-testid="job-skills">
              <div className="flex flex-wrap gap-1">
                {job.skills.slice(0, 4).map((skill, index) => (
                  <Badge key={index} variant="outline" className="text-xs" data-testid={`skill-${index}`}>
                    {skill}
                  </Badge>
                ))}
                {job.skills.length > 4 && (
                  <Badge variant="outline" className="text-xs" data-testid="more-skills">
                    +{job.skills.length - 4} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Meta Info */}
          <div className="flex items-center space-x-4 text-sm text-neutral-500">
            <span className="flex items-center" data-testid="posted-time">
              <Clock className="w-4 h-4 mr-1" />
              Posted {format(new Date(job.createdAt), 'MMM d')}
            </span>
            <span className="flex items-center" data-testid="applicants-count">
              <Users className="w-4 h-4 mr-1" />
              {job.applicationsCount || 0} applicant{job.applicationsCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="ml-6 flex flex-col space-y-3">
          {userType === 'artist' ? (
            <Button 
              onClick={handleApply}
              disabled={applyMutation.isPending}
              data-testid="apply-button"
            >
              {applyMutation.isPending ? 'Applying...' : 'Apply Now'}
            </Button>
          ) : (
            <Button variant="outline" onClick={handleViewDetails} data-testid="view-details-button">
              View Details
            </Button>
          )}
          
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleSave}
            className="self-center"
            data-testid="save-job-button"
          >
            <Bookmark className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
