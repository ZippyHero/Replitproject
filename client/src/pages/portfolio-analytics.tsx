import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, TrendingUp, Image, BarChart2 } from "lucide-react";
import { Helmet } from "react-helmet-async";

interface AnalyticsData {
  totalViews: number;
  fileViews: { fileId: string; views: number }[];
}

export default function PortfolioAnalytics() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "Please sign in to view your analytics.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/signin";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: analytics, isLoading: analyticsLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/portfolio-analytics"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Skeleton className="h-8 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
        <title>Portfolio Analytics - ArtConnect</title>
        <meta name="description" content="View analytics for your portfolio and artwork" />
      </Helmet>
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Portfolio Analytics</h1>
          <p className="text-muted-foreground">Track how your artwork is performing</p>
        </div>

        {analyticsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                      <Eye className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground">
                        {analytics?.totalViews || 0}
                      </div>
                      <p className="text-sm text-muted-foreground">Total Views</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                      <Image className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground">
                        {analytics?.fileViews?.length || 0}
                      </div>
                      <p className="text-sm text-muted-foreground">Artworks Tracked</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                      <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground">
                        {analytics?.totalViews && analytics?.fileViews?.length
                          ? Math.round(analytics.totalViews / analytics.fileViews.length)
                          : 0}
                      </div>
                      <p className="text-sm text-muted-foreground">Avg Views/Artwork</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {analytics?.fileViews && analytics.fileViews.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart2 className="h-5 w-5" />
                    Artwork Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.fileViews
                      .sort((a, b) => b.views - a.views)
                      .map((item, index) => (
                        <div key={item.fileId} className="flex items-center gap-4">
                          <span className="text-sm font-medium text-muted-foreground w-8">
                            #{index + 1}
                          </span>
                          <div className="flex-1">
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full transition-all"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    (item.views / Math.max(...analytics.fileViews.map((f) => f.views))) * 100
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                          <span className="text-sm font-medium text-foreground w-16 text-right">
                            {item.views} views
                          </span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-16 text-center">
                  <BarChart2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No analytics yet</h3>
                  <p className="text-muted-foreground">
                    Upload artwork to your portfolio to start tracking views.
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
      
      <AIAssistant />
    </div>
  );
}
