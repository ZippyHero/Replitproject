import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoUploader } from "@/components/VideoUploader";
import { VideoGallery } from "@/components/VideoGallery";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Play, Upload, Eye, TrendingUp } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

// Mock portfolio data for demo
const DEMO_PORTFOLIO_ID = "demo-portfolio-123";

export default function VideoPortfolioPage() {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("gallery");

  // Fetch portfolio videos
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['/api/portfolios', DEMO_PORTFOLIO_ID, 'files'],
    enabled: isAuthenticated,
  });

  // Filter videos only
  const videoFiles = Array.isArray(videos) ? videos.filter((file: any) => file.isVideo) : [];

  // Delete video mutation
  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      return await apiRequest(`/api/portfolios/${DEMO_PORTFOLIO_ID}/files/${videoId}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Video deleted successfully",
      });
      queryClient.invalidateQueries({
        queryKey: ['/api/portfolios', DEMO_PORTFOLIO_ID, 'files']
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete video",
        variant: "destructive",
      });
    },
  });

  const handleVideoUploaded = () => {
    queryClient.invalidateQueries({
      queryKey: ['/api/portfolios', DEMO_PORTFOLIO_ID, 'files']
    });
    setActiveTab("gallery");
  };

  const handleDeleteVideo = (videoId: string) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      deleteVideoMutation.mutate(videoId);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-20">
            <Play className="mx-auto h-16 w-16 text-gray-400 mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Video Portfolio</h1>
            <p className="text-gray-600 mb-8">
              Please sign in to access video portfolio features
            </p>
            <Button onClick={() => window.location.href = '/api/login'}>
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Video Portfolio</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Showcase your creative process with videos. Upload work process clips, time-lapse creations, 
            tutorials, and commission progress updates.
          </p>
        </div>

        {/* Video Categories Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="bg-blue-100 p-3 rounded-full w-fit mx-auto mb-3">
                <Play className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-medium text-gray-900">Work Process</h3>
              <p className="text-sm text-gray-500 mt-1">Show your creative workflow</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="bg-green-100 p-3 rounded-full w-fit mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-medium text-gray-900">Time-lapse</h3>
              <p className="text-sm text-gray-500 mt-1">Fast-forward creation videos</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="bg-purple-100 p-3 rounded-full w-fit mx-auto mb-3">
                <Eye className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-medium text-gray-900">Tutorials</h3>
              <p className="text-sm text-gray-500 mt-1">Teach your techniques</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="bg-orange-100 p-3 rounded-full w-fit mx-auto mb-3">
                <Upload className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="font-medium text-gray-900">Progress Updates</h3>
              <p className="text-sm text-gray-500 mt-1">Keep clients informed</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
            <TabsTrigger value="gallery">My Videos</TabsTrigger>
            <TabsTrigger value="upload">Upload Video</TabsTrigger>
          </TabsList>

          <TabsContent value="gallery" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Video Portfolio</CardTitle>
                <CardDescription>
                  Manage and showcase your creative videos
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                    <p className="text-gray-500 mt-4">Loading videos...</p>
                  </div>
                ) : (
                  <VideoGallery 
                    videos={videoFiles}
                    canEdit={true}
                    onDeleteVideo={handleDeleteVideo}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upload" className="space-y-6">
            <div className="flex justify-center">
              <VideoUploader 
                portfolioId={DEMO_PORTFOLIO_ID}
                onVideoUploaded={handleVideoUploaded}
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Tips and Guidelines */}
        <Card>
          <CardHeader>
            <CardTitle>Video Portfolio Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-2">Content Guidelines</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Keep videos under 10 minutes for optimal viewing</li>
                  <li>• Use high-quality video with clear visuals</li>
                  <li>• Add descriptions to help viewers understand context</li>
                  <li>• Choose appropriate categories for better organization</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Best Practices</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Show your unique creative process</li>
                  <li>• Include voice narration for tutorials</li>
                  <li>• Time-lapse videos work great for long projects</li>
                  <li>• Regular progress updates build client trust</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}