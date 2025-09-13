import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";

import { 
  Plus, 
  Upload, 
  Image, 
  Video, 
  Music, 
  FileText, 
  Trash2, 
  Edit,
  Eye,
  EyeOff,
  Download,
  Sparkles,
  ShoppingCart,
  CheckCircle
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { MediaUploader } from "@/components/MediaUploader";

interface MediaFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  duration?: number;
  category: string;
  title?: string;
  description?: string;
  isPublic: boolean;
  isSold: boolean;
  uploadedAt: string;
}

interface Portfolio {
  id: string;
  title: string;
  description: string;
  category: string;
  isPublic: boolean;
  createdAt: string;
}


export default function UserGallery() {
  const { user, isAuthenticated } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showUploader, setShowUploader] = useState(false);

  // Fetch user's portfolios
  const { data: portfolios = [], isLoading: portfoliosLoading } = useQuery<Portfolio[]>({
    queryKey: ['/api/portfolios', user?.id],
    enabled: !!user?.id
  });

  // Fetch portfolio files for the first portfolio (or create a default one)
  const defaultPortfolioId = portfolios[0]?.id || 'demo-portfolio-123';
  const { data: mediaFiles = [], isLoading: filesLoading } = useQuery<MediaFile[]>({
    queryKey: ['/api/portfolios', defaultPortfolioId, 'files'],
    enabled: !!defaultPortfolioId
  });

  const deleteFileMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await fetch(`/api/portfolios/${defaultPortfolioId}/files/${fileId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete file');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['/api/portfolios', defaultPortfolioId, 'files']
      });
    }
  });

  const toggleVisibilityMutation = useMutation({
    mutationFn: async ({ fileId, isPublic }: { fileId: string; isPublic: boolean }) => {
      const response = await fetch(`/api/portfolios/${defaultPortfolioId}/files/${fileId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isPublic })
      });
      if (!response.ok) throw new Error('Failed to update visibility');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['/api/portfolios', defaultPortfolioId, 'files']
      });
    }
  });

  const toggleSoldMutation = useMutation({
    mutationFn: async ({ fileId, isSold }: { fileId: string, isSold: boolean }) => {
      const response = await fetch(`/api/portfolio-files/${fileId}/sold`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isSold })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update sold status');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['/api/portfolios', defaultPortfolioId, 'files']
      });
      // Also invalidate public gallery to keep it in sync
      queryClient.invalidateQueries({
        queryKey: ['/api/gallery/public']
      });
    },
    onError: (error) => {
      console.error('Error toggling sold status:', error);
    }
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="text-center p-8">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Image className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Access Your Gallery</h2>
            <p className="text-gray-600 mb-4">
              Sign in to view and manage your personal media gallery
            </p>
            <Button onClick={() => window.location.href = "/api/login"} className="w-full">
              Sign In
            </Button>
          </CardContent>
        </Card>
        </div>
        <AIAssistant />
      </div>
    );
  }

  const categories = [
    { value: "all", label: "All Work", icon: FileText },
    { value: "digital_art", label: "Digital Art", icon: Image },
    { value: "traditional_art", label: "Traditional Art", icon: FileText },
    { value: "photography", label: "Photography", icon: Image },
    { value: "video", label: "Video/Animation", icon: Video },
    { value: "music", label: "Music/Audio", icon: Music },
    { value: "sculpture", label: "Sculpture", icon: FileText },
    { value: "illustration", label: "Illustration", icon: Image },
    { value: "graphic_design", label: "Graphic Design", icon: FileText },
    { value: "concept_art", label: "Concept Art", icon: Image },
    { value: "mixed_media", label: "Mixed Media", icon: Sparkles },
  ];

  const filteredFiles = selectedCategory === "all" 
    ? mediaFiles 
    : mediaFiles.filter((file: MediaFile) => file.category === selectedCategory);

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return Image;
    if (fileType.startsWith('video/')) return Video;
    if (fileType.startsWith('audio/')) return Music;
    return FileText;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Gallery</h1>
              <p className="text-gray-600 mt-1">
                Manage your creative media collection
              </p>
            </div>
            <Button 
              onClick={() => setShowUploader(true)}
              className="bg-purple-600 hover:bg-purple-700"
              data-testid="button-upload-media"
            >
              <Plus className="w-4 h-4 mr-2" />
              Upload Media
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {categories.map((category) => {
              const count = category.value === "all" 
                ? mediaFiles.length 
                : mediaFiles.filter((file: MediaFile) => file.category === category.value).length;
              
              const Icon = category.icon;
              
              return (
                <Card key={category.value} className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedCategory(category.value)}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Icon className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">{category.label}</p>
                        <p className="text-2xl font-bold text-gray-900">{count}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Media Grid */}
        <div className="space-y-6">
          {filesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-[4/3] bg-gray-200 rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredFiles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFiles.map((file: MediaFile) => {
                const FileIcon = getFileIcon(file.fileType);
                
                return (
                  <Card key={file.id} className="group hover:shadow-lg transition-shadow">
                    <div className="relative">
                      {file.fileType.startsWith('image/') ? (
                        <div className="relative w-full aspect-[4/3] overflow-hidden rounded-t-lg">
                          <img 
                            src={file.fileUrl} 
                            alt={file.fileName}
                            className="w-full h-full object-contain bg-gray-50"
                          />
                        </div>
                      ) : file.fileType.startsWith('video/') ? (
                        <div className="relative w-full aspect-video overflow-hidden rounded-t-lg">
                          <video 
                            src={file.fileUrl}
                            className="w-full h-full object-contain bg-gray-50"
                            controls
                          />
                        </div>
                      ) : (
                        <div className="w-full aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-lg flex items-center justify-center">
                          <FileIcon className="w-16 h-16 text-gray-400" />
                        </div>
                      )}
                      
                      
                      {/* Duration for media files */}
                      {file.duration && (
                        <div className="absolute bottom-2 right-2">
                          <Badge variant="secondary" className="bg-black/70 text-white">
                            {formatDuration(file.duration)}
                          </Badge>
                        </div>
                      )}
                    </div>
                    
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1 truncate">
                        {file.title || file.fileName}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3">
                        {formatFileSize(file.fileSize)} • {new Date(file.uploadedAt).toLocaleDateString()}
                      </p>
                      
                      {/* Action buttons */}
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleVisibilityMutation.mutate({
                              fileId: file.id,
                              isPublic: !file.isPublic
                            })}
                            data-testid={`button-toggle-visibility-${file.id}`}
                            disabled={toggleVisibilityMutation.isPending}
                          >
                            {file.isPublic ? <EyeOff className="w-3 h-3 mr-2" /> : <Eye className="w-3 h-3 mr-2" />}
                            {file.isPublic ? 'Make Private' : 'Make Public'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleSoldMutation.mutate({ 
                              fileId: file.id, 
                              isSold: !file.isSold 
                            })}
                            disabled={toggleSoldMutation.isPending}
                            data-testid={`toggle-sold-${file.id}`}
                            title={file.isSold ? 'Mark as available' : 'Mark as sold'}
                          >
                            {file.isSold ? (
                              <CheckCircle className="w-3 h-3 mr-2 text-green-600" />
                            ) : (
                              <ShoppingCart className="w-3 h-3 mr-2" />
                            )}
                            {file.isSold ? 'Available' : 'Mark Sold'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(file.fileUrl, '_blank')}
                            data-testid={`button-download-${file.id}`}
                          >
                            <Download className="w-3 h-3" />
                          </Button>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => deleteFileMutation.mutate(file.id)}
                          data-testid={`button-delete-${file.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No {selectedCategory === 'all' ? 'media files' : selectedCategory + ' files'} yet
                </h3>
                <p className="text-gray-600 mb-4">
                  Upload your creative work to start building your gallery
                </p>
                <Button 
                  onClick={() => setShowUploader(true)}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Your First File
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Media Uploader Modal */}
      {showUploader && (
        <MediaUploader
          portfolioId={defaultPortfolioId}
          onClose={() => setShowUploader(false)}
          onUploadComplete={() => {
            setShowUploader(false);
            queryClient.invalidateQueries({
              queryKey: ['/api/portfolios', defaultPortfolioId, 'files']
            });
          }}
        />
      )}
      <AIAssistant />
    </div>
  );
}