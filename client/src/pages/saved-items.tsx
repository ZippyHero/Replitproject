import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import SaveButton from "@/components/save-button";
import { Bookmark, Briefcase, User, MapPin, DollarSign } from "lucide-react";
import { Link } from "wouter";
import { Helmet } from "react-helmet-async";

interface SavedEntity {
  id: string;
  userId: string;
  targetType: string;
  targetId: string;
  createdAt: string;
}

interface Job {
  id: string;
  title: string;
  company: string;
  location: string | null;
  jobType: string;
  budget?: { min?: number; max?: number; type?: string };
}

export default function SavedItems() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("job");

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "Please sign in to view your saved items.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/signin";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: savedItems, isLoading: savedLoading } = useQuery<SavedEntity[]>({
    queryKey: ["/api/saved"],
    enabled: isAuthenticated,
  });

  const { data: jobs } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
    enabled: isAuthenticated,
  });

  const savedJobs = savedItems?.filter((item) => item.targetType === "job") || [];
  const savedArtists = savedItems?.filter((item) => item.targetType === "artist") || [];

  const getJobDetails = (jobId: string) => {
    return jobs?.find((job) => job.id === jobId);
  };

  const formatJobType = (type: string) => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Skeleton className="h-8 w-64 mb-8" />
          <Skeleton className="h-12 w-full mb-4" />
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background dark:bg-background">
      <Helmet>
        <title>Saved Items - ArtConnect</title>
        <meta name="description" content="View your saved jobs and favorite artists" />
      </Helmet>
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Saved Items</h1>
          <p className="text-muted-foreground">Jobs and artists you've bookmarked</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="job" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Saved Jobs ({savedJobs.length})
            </TabsTrigger>
            <TabsTrigger value="artist" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Saved Artists ({savedArtists.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="job">
            {savedLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            ) : savedJobs.length > 0 ? (
              <div className="space-y-4">
                {savedJobs.map((saved) => {
                  const job = getJobDetails(saved.targetId);
                  if (!job) return null;

                  return (
                    <Card key={saved.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-primary/10 rounded-lg">
                              <Briefcase className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg text-foreground">
                                {job.title}
                              </h3>
                              <p className="text-muted-foreground">{job.company}</p>
                              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                {job.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {job.location}
                                  </span>
                                )}
                                <Badge variant="secondary">{formatJobType(job.jobType)}</Badge>
                                {job.budget?.min && (
                                  <span className="flex items-center gap-1">
                                    <DollarSign className="h-3 w-3" />
                                    ${job.budget.min}
                                    {job.budget.max ? ` - $${job.budget.max}` : "+"}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <SaveButton targetType="job" targetId={job.id} />
                            <Link
                              href={`/jobs/${encodeURIComponent(job.title.toLowerCase().replace(/\s+/g, "-"))}`}
                            >
                              <Button variant="outline" size="sm" data-testid={`view-saved-job-${job.id}`}>
                                View Job
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="py-16 text-center">
                  <Bookmark className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No saved jobs</h3>
                  <p className="text-muted-foreground mb-4">
                    Browse jobs and click the bookmark icon to save them for later.
                  </p>
                  <Link href="/opportunities">
                    <Button data-testid="browse-jobs-link">Browse Jobs</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="artist">
            {savedArtists.length > 0 ? (
              <div className="space-y-4">
                {savedArtists.map((saved) => (
                  <Card key={saved.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                            <User className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg text-foreground">
                              Artist Profile
                            </h3>
                            <p className="text-sm text-muted-foreground">ID: {saved.targetId}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <SaveButton targetType="artist" targetId={saved.targetId} variant="heart" />
                          <Link href={`/artist/${saved.targetId}`}>
                            <Button variant="outline" size="sm">
                              View Profile
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-16 text-center">
                  <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No saved artists</h3>
                  <p className="text-muted-foreground mb-4">
                    Browse artists and click the heart icon to save them.
                  </p>
                  <Link href="/browse-artists">
                    <Button data-testid="browse-artists-link">Browse Artists</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <AIAssistant />
    </div>
  );
}
