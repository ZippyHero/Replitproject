import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { 
  ArrowLeft, 
  Edit, 
  Save, 
  X, 
  DollarSign, 
  TrendingUp, 
  GraduationCap, 
  CheckCircle2,
  Briefcase,
  Users,
  Clock,
  Plus,
  Lock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { jobDatabase, findJobByTitle, type JobDetail } from "@shared/jobData";

export default function JobDetailPage() {
  const [location, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [jobDetail, setJobDetail] = useState<JobDetail | null>(null);
  const [editedJob, setEditedJob] = useState<JobDetail | null>(null);

  // Extract job title from URL
  const jobTitle = decodeURIComponent(location.split('/jobs/')[1] || '');

  useEffect(() => {
    if (jobTitle) {
      const foundJob = findJobByTitle(jobTitle);
      if (foundJob) {
        setJobDetail(foundJob);
        setEditedJob(foundJob);
      }
    }
  }, [jobTitle]);

  const handleSave = () => {
    if (editedJob) {
      setJobDetail(editedJob);
      setIsEditing(false);
      toast({
        title: "Job Updated",
        description: "Job details have been successfully updated.",
      });
      // In production, this would make an API call to save changes
    }
  };

  const handleCancel = () => {
    setEditedJob(jobDetail);
    setIsEditing(false);
  };

  const updateField = (field: keyof JobDetail, value: string | string[]) => {
    if (editedJob) {
      setEditedJob({ ...editedJob, [field]: value });
    }
  };

  const isAdminOrModerator = user?.role === 'admin' || user?.role === 'moderator';
  const canCreateJob = user && isAdminOrModerator;

  if (!jobDetail) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          <Card>
            <CardContent className="p-8 text-center">
              <h1 className="text-2xl font-bold text-neutral-800 mb-4">Job Not Found</h1>
              <p className="text-neutral-600 mb-6">The requested job details could not be found.</p>
              <Button onClick={() => navigate('/jobs')} data-testid="back-to-jobs">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Explore Careers
              </Button>
            </CardContent>
          </Card>

          {/* Create Job Box */}
          <Card className="border-2 border-dashed border-purple-300 bg-purple-50">
            <CardContent className="p-8 text-center">
              <div className="flex justify-center mb-4">
                {canCreateJob ? (
                  <Plus className="w-12 h-12 text-purple-600" />
                ) : (
                  <Lock className="w-12 h-12 text-neutral-400" />
                )}
              </div>
              <h2 className="text-xl font-bold text-neutral-800 mb-2">Don't see your Job?</h2>
              <p className="text-neutral-600 mb-6">
                {canCreateJob 
                  ? "Help us grow our career database by adding this job with verified information."
                  : user 
                    ? "Only administrators can create new job entries. Contact an admin if you'd like this job added."
                    : "Sign in as an administrator to create new job entries."}
              </p>
              {canCreateJob ? (
                <Button 
                  onClick={() => navigate(`/jobs/create?title=${encodeURIComponent(jobTitle)}`)}
                  className="bg-purple-600 hover:bg-purple-700"
                  data-testid="create-job-button"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create it here
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  disabled
                  className="cursor-not-allowed"
                  data-testid="create-job-disabled"
                >
                  <Lock className="w-4 h-4 mr-2" />
                  Admin Access Required
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
        <AIAssistant />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/jobs')}
            className="mb-4"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Explore Careers
          </Button>

          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-neutral-800 mb-2" data-testid="job-title">
                {jobDetail.title}
              </h1>
              <Badge variant="secondary" className="mb-4">
                {jobDetail.genre}
              </Badge>
            </div>
            
            {isAdminOrModerator && (
              <div className="flex space-x-2">
                {!isEditing ? (
                  <Button onClick={() => setIsEditing(true)} data-testid="edit-button">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Job
                  </Button>
                ) : (
                  <>
                    <Button onClick={handleSave} data-testid="save-button">
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                    <Button variant="outline" onClick={handleCancel} data-testid="cancel-button">
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Job Overview */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Briefcase className="w-5 h-5 mr-2" />
              Job Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={editedJob?.description || ''}
                  onChange={(e) => updateField('description', e.target.value)}
                  className="mt-2"
                  rows={4}
                  data-testid="edit-description"
                />
              </div>
            ) : (
              <p className="text-neutral-700 leading-relaxed" data-testid="job-description">
                {jobDetail.description}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center mb-2">
                <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                <h3 className="font-semibold">Average Salary</h3>
              </div>
              {isEditing ? (
                <Input
                  value={editedJob?.averageSalary || ''}
                  onChange={(e) => updateField('averageSalary', e.target.value)}
                  data-testid="edit-salary"
                />
              ) : (
                <p className="text-2xl font-bold text-green-600" data-testid="job-salary">
                  {jobDetail.averageSalary}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="font-semibold">Growth Rate</h3>
              </div>
              {isEditing ? (
                <Input
                  value={editedJob?.growthRate || ''}
                  onChange={(e) => updateField('growthRate', e.target.value)}
                  data-testid="edit-growth"
                />
              ) : (
                <p className="text-2xl font-bold text-blue-600" data-testid="job-growth">
                  {jobDetail.growthRate}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center mb-2">
                <GraduationCap className="w-5 h-5 text-purple-600 mr-2" />
                <h3 className="font-semibold">Education</h3>
              </div>
              {isEditing ? (
                <Textarea
                  value={editedJob?.education || ''}
                  onChange={(e) => updateField('education', e.target.value)}
                  rows={2}
                  data-testid="edit-education"
                />
              ) : (
                <p className="text-sm text-neutral-700" data-testid="job-education">
                  {jobDetail.education}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Job Roles & Opportunities */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Job Roles & Salary Ranges
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <div>
                <Label>Job Roles (one per line)</Label>
                <Textarea
                  value={editedJob?.roles.join('\n') || ''}
                  onChange={(e) => updateField('roles', e.target.value.split('\n').filter(role => role.trim()))}
                  rows={8}
                  className="mt-2"
                  data-testid="edit-roles"
                />
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-2">
                {jobDetail.roles.map((role, index) => (
                  <div key={index} className="flex items-center p-2 bg-neutral-50 rounded" data-testid={`role-${index}`}>
                    <CheckCircle2 className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    <span className="text-sm">{role}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Skills & Daily Tasks */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Required Skills</CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div>
                  <Label>Skills (comma separated)</Label>
                  <Input
                    value={editedJob?.skills.join(', ') || ''}
                    onChange={(e) => updateField('skills', e.target.value.split(',').map(s => s.trim()).filter(s => s))}
                    className="mt-2"
                    data-testid="edit-skills"
                  />
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {jobDetail.skills.map((skill, index) => (
                    <Badge key={index} variant="outline" data-testid={`skill-${index}`}>
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Daily Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div>
                  <Label>Daily Tasks (one per line)</Label>
                  <Textarea
                    value={editedJob?.dailyTasks.join('\n') || ''}
                    onChange={(e) => updateField('dailyTasks', e.target.value.split('\n').filter(task => task.trim()))}
                    rows={4}
                    className="mt-2"
                    data-testid="edit-tasks"
                  />
                </div>
              ) : (
                <ul className="space-y-2">
                  {jobDetail.dailyTasks.map((task, index) => (
                    <li key={index} className="flex items-start" data-testid={`task-${index}`}>
                      <CheckCircle2 className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{task}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Career Path & Work Environment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Career Path & Work Environment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-semibold mb-2">Typical Career Progression</h4>
              {isEditing ? (
                <div>
                  <Label>Career Path (comma separated)</Label>
                  <Input
                    value={editedJob?.careerPath?.join(', ') || ''}
                    onChange={(e) => updateField('careerPath', e.target.value.split(',').map(s => s.trim()).filter(s => s))}
                    className="mt-2"
                    data-testid="edit-career-path"
                  />
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {jobDetail.careerPath?.map((stage, index) => (
                    <Badge key={index} variant="secondary" data-testid={`career-stage-${index}`}>
                      {stage}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold mb-2">Work Environment</h4>
              {isEditing ? (
                <Input
                  value={editedJob?.workEnvironment || ''}
                  onChange={(e) => updateField('workEnvironment', e.target.value)}
                  data-testid="edit-work-environment"
                />
              ) : (
                <p className="text-neutral-700" data-testid="work-environment">
                  {jobDetail.workEnvironment}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Market Trends */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Job Market Trends</CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <div>
                <Label htmlFor="market-trends">Market Trends</Label>
                <Textarea
                  id="market-trends"
                  value={editedJob?.jobMarketTrends || ''}
                  onChange={(e) => updateField('jobMarketTrends', e.target.value)}
                  rows={3}
                  className="mt-2"
                  data-testid="edit-market-trends"
                />
              </div>
            ) : (
              <p className="text-neutral-700" data-testid="market-trends">
                {jobDetail.jobMarketTrends}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Challenges & Rewards */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-red-600">Challenges</CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div>
                  <Label>Challenges (one per line)</Label>
                  <Textarea
                    value={editedJob?.challenges?.join('\n') || ''}
                    onChange={(e) => updateField('challenges', e.target.value.split('\n').filter(c => c.trim()))}
                    rows={4}
                    className="mt-2"
                    data-testid="edit-challenges"
                  />
                </div>
              ) : (
                <ul className="space-y-2">
                  {jobDetail.challenges?.map((challenge, index) => (
                    <li key={index} className="flex items-start" data-testid={`challenge-${index}`}>
                      <X className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{challenge}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-green-600">Rewards</CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div>
                  <Label>Rewards (one per line)</Label>
                  <Textarea
                    value={editedJob?.rewards?.join('\n') || ''}
                    onChange={(e) => updateField('rewards', e.target.value.split('\n').filter(r => r.trim()))}
                    rows={4}
                    className="mt-2"
                    data-testid="edit-rewards"
                  />
                </div>
              ) : (
                <ul className="space-y-2">
                  {jobDetail.rewards?.map((reward, index) => (
                    <li key={index} className="flex items-start" data-testid={`reward-${index}`}>
                      <CheckCircle2 className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{reward}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Source Reference */}
        {jobDetail.source && (
          <Card className="mb-6 bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5" />
                </div>
                <div className="text-sm">
                  <p className="font-medium text-blue-900">Data Source & Reference</p>
                  <p className="text-blue-700 mt-1">
                    Statistics sourced from: <span className="font-medium">{jobDetail.source}</span>
                    {jobDetail.lastUpdated && (
                      <span className="ml-2 text-blue-600">• Last updated: {jobDetail.lastUpdated}</span>
                    )}
                  </p>
                  {jobDetail.sourceUrl && (
                    <a 
                      href={jobDetail.sourceUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline mt-1 inline-block"
                      data-testid="source-link"
                    >
                      View official source →
                    </a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <h3 className="text-xl font-semibold">Ready to Start Your Career?</h3>
              <p className="text-neutral-600">Explore opportunities and connect with professionals in this field.</p>
              <div className="flex justify-center space-x-4">
                <Button onClick={() => navigate('/browse-artists')} data-testid="find-professionals">
                  Find Professionals
                </Button>
                <Button variant="outline" onClick={() => navigate('/jobs')} data-testid="explore-more">
                  Explore More Careers
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <AIAssistant />
    </div>
  );
}