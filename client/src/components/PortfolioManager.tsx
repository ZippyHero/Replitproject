import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ObjectUploader } from "@/components/ObjectUploader";
import { 
  Plus, 
  FolderOpen, 
  Upload, 
  FileText, 
  Trash2, 
  Edit,
  File,
  Image,
  Video,
  Music
} from "lucide-react";
import type { UploadResult } from "@uppy/core";

interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface PortfolioFile {
  id: string;
  portfolioId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize?: number;
  uploadedAt: string;
}

interface PortfolioManagerProps {
  userId?: string;
}

export function PortfolioManager({ userId }: PortfolioManagerProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newPortfolioOpen, setNewPortfolioOpen] = useState(false);
  const [selectedPortfolio, setSelectedPortfolio] = useState<Portfolio | null>(null);
  const [newPortfolioName, setNewPortfolioName] = useState("");
  const [newPortfolioDescription, setNewPortfolioDescription] = useState("");

  // Fetch user portfolios
  const { data: portfolios = [], isLoading: portfoliosLoading } = useQuery({
    queryKey: ['/api/portfolios'],
    enabled: !!userId,
  });

  // Fetch files for selected portfolio
  const { data: portfolioFiles = [], isLoading: filesLoading } = useQuery({
    queryKey: ['/api/portfolios', selectedPortfolio?.id, 'files'],
    enabled: !!selectedPortfolio?.id,
  });

  // Create portfolio mutation
  const createPortfolioMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      return await apiRequest('/api/portfolios', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/portfolios'] });
      setNewPortfolioOpen(false);
      setNewPortfolioName("");
      setNewPortfolioDescription("");
      toast({
        title: "Portfolio created",
        description: "Your new portfolio has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create portfolio.",
        variant: "destructive",
      });
    },
  });

  // Delete portfolio mutation
  const deletePortfolioMutation = useMutation({
    mutationFn: async (portfolioId: string) => {
      return await apiRequest(`/api/portfolios/${portfolioId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/portfolios'] });
      if (selectedPortfolio) {
        setSelectedPortfolio(null);
      }
      toast({
        title: "Portfolio deleted",
        description: "Portfolio has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete portfolio.",
        variant: "destructive",
      });
    },
  });

  // Add file to portfolio mutation
  const addFileMutation = useMutation({
    mutationFn: async ({ portfolioId, fileName, fileUrl, fileType, fileSize }: {
      portfolioId: string;
      fileName: string;
      fileUrl: string;
      fileType: string;
      fileSize?: number;
    }) => {
      return await apiRequest(`/api/portfolios/${portfolioId}/files`, {
        method: 'POST',
        body: JSON.stringify({ fileName, fileUrl, fileType, fileSize }),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: () => {
      if (selectedPortfolio) {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/portfolios', selectedPortfolio.id, 'files'] 
        });
      }
    },
  });

  // Delete file mutation
  const deleteFileMutation = useMutation({
    mutationFn: async ({ portfolioId, fileId }: { portfolioId: string; fileId: string }) => {
      return await apiRequest(`/api/portfolios/${portfolioId}/files/${fileId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      if (selectedPortfolio) {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/portfolios', selectedPortfolio.id, 'files'] 
        });
      }
      toast({
        title: "File deleted",
        description: "File has been removed from your portfolio.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete file.",
        variant: "destructive",
      });
    },
  });

  const handleCreatePortfolio = () => {
    if (!newPortfolioName.trim()) {
      toast({
        title: "Error",
        description: "Portfolio name is required.",
        variant: "destructive",
      });
      return;
    }
    createPortfolioMutation.mutate({
      name: newPortfolioName.trim(),
      description: newPortfolioDescription.trim(),
    });
  };

  const handleFileUpload = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (!selectedPortfolio) return;

    if (result.successful.length > 0) {
      // Process each uploaded file
      for (const file of result.successful) {
        try {
          // First set ACL policy
          await apiRequest('/api/user-files', {
            method: 'PUT',
            body: JSON.stringify({
              fileURL: file.uploadURL,
            }),
            headers: {
              'Content-Type': 'application/json',
            },
          });

          // Then add to portfolio
          await addFileMutation.mutateAsync({
            portfolioId: selectedPortfolio.id,
            fileName: file.name || 'Untitled File',
            fileUrl: file.uploadURL || '',
            fileType: file.type || 'application/octet-stream',
            fileSize: file.size || 0,
          });
        } catch (error) {
          console.error('Error processing file:', error);
        }
      }
      
      toast({
        title: "Files uploaded successfully",
        description: `${result.successful.length} file(s) added to your portfolio.`,
      });
    }

    if (result.failed.length > 0) {
      toast({
        title: "Some files failed to upload",
        description: `${result.failed.length} file(s) failed to upload.`,
        variant: "destructive",
      });
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return <Image className="w-4 h-4" />;
    if (fileType.startsWith('video/')) return <Video className="w-4 h-4" />;
    if (fileType.startsWith('audio/')) return <Music className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (!userId) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-neutral-600">Please log in to manage your portfolios.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="portfolio-manager">
      {/* Portfolio Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FolderOpen className="w-5 h-5" />
              <span>My Portfolios</span>
            </div>
            <Dialog open={newPortfolioOpen} onOpenChange={setNewPortfolioOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center space-x-2" data-testid="create-portfolio-button">
                  <Plus className="w-4 h-4" />
                  <span>New Portfolio</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Portfolio</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="portfolio-name">Portfolio Name</Label>
                    <Input
                      id="portfolio-name"
                      value={newPortfolioName}
                      onChange={(e) => setNewPortfolioName(e.target.value)}
                      placeholder="e.g., Digital Art, Photography, Logos"
                      data-testid="portfolio-name-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="portfolio-description">Description (Optional)</Label>
                    <Textarea
                      id="portfolio-description"
                      value={newPortfolioDescription}
                      onChange={(e) => setNewPortfolioDescription(e.target.value)}
                      placeholder="Brief description of this portfolio collection..."
                      data-testid="portfolio-description-input"
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setNewPortfolioOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreatePortfolio}
                      disabled={createPortfolioMutation.isPending}
                      data-testid="confirm-create-portfolio"
                    >
                      {createPortfolioMutation.isPending ? "Creating..." : "Create Portfolio"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {portfoliosLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse" data-testid={`portfolio-skeleton-${i}`}>
                  <div className="h-32 bg-neutral-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : portfolios.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
              <p className="text-neutral-600 mb-4">No portfolios yet</p>
              <p className="text-sm text-neutral-500">Create your first portfolio to organize your creative work</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {portfolios.map((portfolio: Portfolio) => (
                <Card 
                  key={portfolio.id} 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedPortfolio?.id === portfolio.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedPortfolio(portfolio)}
                  data-testid={`portfolio-card-${portfolio.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-neutral-800 mb-1" data-testid={`portfolio-name-${portfolio.id}`}>
                          {portfolio.name}
                        </h3>
                        {portfolio.description && (
                          <p className="text-sm text-neutral-600 mb-2" data-testid={`portfolio-description-${portfolio.id}`}>
                            {portfolio.description}
                          </p>
                        )}
                        <p className="text-xs text-neutral-500">
                          Created {new Date(portfolio.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePortfolioMutation.mutate(portfolio.id);
                        }}
                        className="text-red-600 hover:text-red-700"
                        data-testid={`delete-portfolio-${portfolio.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Portfolio Files */}
      {selectedPortfolio && (
        <Card data-testid="selected-portfolio-files">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>{selectedPortfolio.name} - Files</span>
              </div>
              <ObjectUploader
                maxNumberOfFiles={10}
                maxFileSize={104857600} // 100MB
                onGetUploadParameters={async () => {
                  const response = await apiRequest('/api/objects/upload', {
                    method: 'POST',
                  });
                  return {
                    method: 'PUT' as const,
                    url: response.uploadURL,
                  };
                }}
                onComplete={handleFileUpload}
                buttonClassName="flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>Add Files</span>
              </ObjectUploader>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filesLoading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-3 p-3 border rounded-lg">
                    <div className="w-8 h-8 bg-neutral-200 rounded"></div>
                    <div className="flex-1 space-y-1">
                      <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                      <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : portfolioFiles.length === 0 ? (
              <div className="text-center py-8">
                <Upload className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
                <p className="text-neutral-600">No files in this portfolio</p>
                <p className="text-sm text-neutral-500">Upload your first file to get started</p>
              </div>
            ) : (
              <div className="space-y-2">
                {portfolioFiles.map((file: PortfolioFile) => (
                  <div 
                    key={file.id} 
                    className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-neutral-50"
                    data-testid={`portfolio-file-${file.id}`}
                  >
                    {getFileIcon(file.fileType)}
                    <div className="flex-1">
                      <p className="font-medium text-neutral-800" data-testid={`file-name-${file.id}`}>
                        {file.fileName}
                      </p>
                      <p className="text-sm text-neutral-500">
                        {file.fileType} • {formatFileSize(file.fileSize)} • {new Date(file.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteFileMutation.mutate({ 
                        portfolioId: selectedPortfolio.id, 
                        fileId: file.id 
                      })}
                      className="text-red-600 hover:text-red-700"
                      data-testid={`delete-file-${file.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}