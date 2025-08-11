import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MediaUploader } from "@/components/MediaUploader";
import { MediaGallery } from "@/components/MediaGallery";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Play, Upload, Eye, TrendingUp, Image, Music, Video, Palette } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";

// Mock portfolio data for demo
const DEMO_PORTFOLIO_ID = "demo-portfolio-123";

export default function Gallery() {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("gallery");

  // Fetch portfolio media files
  const { data: mediaFiles = [], isLoading } = useQuery({
    queryKey: ['/api/portfolios', DEMO_PORTFOLIO_ID, 'files'],
    enabled: isAuthenticated,
  });

  // Filter media by type
  const videoFiles = Array.isArray(mediaFiles) ? mediaFiles.filter((file: any) => file.type === 'video') : [];
  const imageFiles = Array.isArray(mediaFiles) ? mediaFiles.filter((file: any) => file.type === 'image') : [];
  const audioFiles = Array.isArray(mediaFiles) ? mediaFiles.filter((file: any) => file.type === 'audio') : [];

  // Delete media mutation
  const deleteMediaMutation = useMutation({
    mutationFn: async (mediaId: string) => {
      return await apiRequest(`/api/portfolios/${DEMO_PORTFOLIO_ID}/files/${mediaId}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Media deleted successfully",
      });
      queryClient.invalidateQueries({
        queryKey: ['/api/portfolios', DEMO_PORTFOLIO_ID, 'files']
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete media",
        variant: "destructive",
      });
    },
  });

  const handleUploadComplete = () => {
    queryClient.invalidateQueries({
      queryKey: ['/api/portfolios', DEMO_PORTFOLIO_ID, 'files']
    });
    setActiveTab("gallery");
  };

  const handleMediaPlay = (media: any) => {
    if (media.type === 'video' || media.type === 'audio') {
      window.open(media.url, '_blank');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-screen">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <Palette className="w-16 h-16 mx-auto text-gray-400" />
                <div>
                  <h3 className="text-lg font-medium">Sign in Required</h3>
                  <p className="text-gray-500">Please sign in to access your creative gallery</p>
                </div>
                <Button 
                  onClick={() => window.location.href = "/signin"}
                  className="w-full"
                >
                  Sign In
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" data-testid="gallery-page">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
            <Palette className="w-8 h-8 mr-3 text-blue-600" />
            Creative Gallery
          </h1>
          <p className="text-gray-600">
            Showcase your artistic journey with videos, images, and audio creations
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Video className="w-8 h-8 text-blue-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{videoFiles.length}</p>
                  <p className="text-sm text-gray-500">Videos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Image className="w-8 h-8 text-green-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{imageFiles.length}</p>
                  <p className="text-sm text-gray-500">Images</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Music className="w-8 h-8 text-purple-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{audioFiles.length}</p>
                  <p className="text-sm text-gray-500">Audio</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Eye className="w-8 h-8 text-rose-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {mediaFiles.reduce((total: number, media: any) => total + (media.views || 0), 0)}
                  </p>
                  <p className="text-sm text-gray-500">Total Views</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="gallery" data-testid="tab-gallery">
              <Palette className="w-4 h-4 mr-2" />
              Media Gallery
            </TabsTrigger>
            <TabsTrigger value="upload" data-testid="tab-upload">
              <Upload className="w-4 h-4 mr-2" />
              Upload Media
            </TabsTrigger>
          </TabsList>

          <TabsContent value="gallery" className="space-y-6">
            <MediaGallery 
              mediaFiles={mediaFiles}
              isLoading={isLoading}
              onDelete={(mediaId) => deleteMediaMutation.mutate(mediaId)}
              onPlay={handleMediaPlay}
            />
          </TabsContent>

          <TabsContent value="upload" className="space-y-6">
            <div className="flex justify-center">
              <MediaUploader 
                onUploadComplete={handleUploadComplete}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}