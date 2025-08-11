import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { 
  Grid, 
  List,
  Eye,
  Download,
  Calendar,
  FileText,
  Image,
  Video,
  Music,
  File,
  Search,
  Filter,
  Trash2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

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

interface PortfolioGalleryProps {
  userId?: string;
}

export function PortfolioGallery({ userId }: PortfolioGalleryProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFile, setSelectedFile] = useState<PortfolioFile | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [fileTypeFilter, setFileTypeFilter] = useState<string>("all");
  const [selectedPortfolioFilter, setSelectedPortfolioFilter] = useState<string>("all");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user portfolios
  const { data: portfolios = [], isLoading: portfoliosLoading } = useQuery<Portfolio[]>({
    queryKey: ['/api/portfolios'],
    enabled: !!userId,
    retry: false,
  });

  // Fetch all files from all portfolios using a single query
  const { data: allPortfolioFiles = [], isLoading: filesLoading } = useQuery<PortfolioFile[]>({
    queryKey: ['/api/portfolios/all-files'],
    queryFn: async () => {
      if (!portfolios || portfolios.length === 0) return [];
      
      const allFiles: PortfolioFile[] = [];
      for (const portfolio of portfolios) {
        try {
          const response = await fetch(`/api/portfolios/${portfolio.id}/files`);
          if (response.ok) {
            const files = await response.json();
            allFiles.push(...files);
          }
        } catch (error) {
          console.error(`Error fetching files for portfolio ${portfolio.id}:`, error);
        }
      }
      return allFiles;
    },
    enabled: !portfoliosLoading && portfolios.length > 0,
    retry: false,
  });

  // Use the fetched files
  const allFiles = allPortfolioFiles;

  // Filter files based on search and filters
  const filteredFiles = allFiles.filter((file: PortfolioFile) => {
    const matchesSearch = file.fileName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFileType = fileTypeFilter === "all" || file.fileType.startsWith(fileTypeFilter);
    const matchesPortfolio = selectedPortfolioFilter === "all" || file.portfolioId === selectedPortfolioFilter;
    
    return matchesSearch && matchesFileType && matchesPortfolio;
  });

  const getFileIcon = (fileType: string, size: string = "w-4 h-4") => {
    if (fileType.startsWith('image/')) return <Image className={size} />;
    if (fileType.startsWith('video/')) return <Video className={size} />;
    if (fileType.startsWith('audio/')) return <Music className={size} />;
    return <File className={size} />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getPortfolioName = (portfolioId: string) => {
    const portfolio = (portfolios as Portfolio[]).find((p: Portfolio) => p.id === portfolioId);
    return portfolio?.name || "Unknown Portfolio";
  };

  const getFileTypeCategory = (fileType: string) => {
    if (fileType.startsWith('image/')) return 'Image';
    if (fileType.startsWith('video/')) return 'Video';
    if (fileType.startsWith('audio/')) return 'Audio';
    if (fileType.includes('pdf')) return 'PDF';
    if (fileType.includes('word') || fileType.includes('document')) return 'Document';
    return 'Other';
  };

  const handleFilePreview = (file: PortfolioFile) => {
    setSelectedFile(file);
  };

  // Delete file mutation
  const deleteFileMutation = useMutation({
    mutationFn: async (file: PortfolioFile) => {
      await apiRequest('DELETE', `/api/portfolios/${file.portfolioId}/files/${file.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/portfolios/all-files'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolios'] });
      toast({
        title: "Success",
        description: "File deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteFile = (file: PortfolioFile) => {
    deleteFileMutation.mutate(file);
  };

  if (!userId) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-neutral-600">Please log in to view your gallery.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="portfolio-gallery">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-neutral-800 mb-1">Gallery</h2>
              <p className="text-neutral-600">
                Browse all your creative work across portfolios ({filteredFiles.length} files)
              </p>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                data-testid="grid-view-button"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                data-testid="list-view-button"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Search and Filter Controls */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
              <Input
                placeholder="Search files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="gallery-search-input"
              />
            </div>
            
            <Select value={selectedPortfolioFilter} onValueChange={setSelectedPortfolioFilter}>
              <SelectTrigger className="w-[200px]" data-testid="portfolio-filter">
                <SelectValue placeholder="All Portfolios" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Portfolios</SelectItem>
                {(portfolios as Portfolio[]).map((portfolio: Portfolio) => (
                  <SelectItem key={portfolio.id} value={portfolio.id}>
                    {portfolio.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
              <SelectTrigger className="w-[150px]" data-testid="filetype-filter">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="image">Images</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
                <SelectItem value="audio">Audio</SelectItem>
                <SelectItem value="application">Documents</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Gallery Content */}
          {portfoliosLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse" data-testid={`gallery-skeleton-${i}`}>
                  <div className="aspect-square bg-neutral-200 rounded-lg"></div>
                  <div className="h-4 bg-neutral-200 rounded mt-2"></div>
                  <div className="h-3 bg-neutral-200 rounded mt-1 w-3/4"></div>
                </div>
              ))}
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-neutral-700 mb-2">No files found</h3>
              <p className="text-neutral-500 mb-4">
                {searchQuery || fileTypeFilter !== "all" || selectedPortfolioFilter !== "all" 
                  ? "Try adjusting your search or filters" 
                  : "Upload files to your portfolios to see them here"}
              </p>
              {(searchQuery || fileTypeFilter !== "all" || selectedPortfolioFilter !== "all") && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery("");
                    setFileTypeFilter("all");
                    setSelectedPortfolioFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredFiles.map((file: PortfolioFile) => (
                    <Card 
                      key={file.id} 
                      className="group cursor-pointer hover:shadow-md transition-all"
                      onClick={() => handleFilePreview(file)}
                      data-testid={`gallery-file-${file.id}`}
                    >
                      <CardContent className="p-0">
                        <div className="aspect-square bg-neutral-100 rounded-t-lg flex items-center justify-center relative overflow-hidden">
                          {file.fileType.startsWith('image/') ? (
                            <img 
                              src={file.fileUrl} 
                              alt={file.fileName}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                              data-testid={`gallery-image-${file.id}`}
                            />
                          ) : (
                            <div className="flex flex-col items-center space-y-2">
                              {getFileIcon(file.fileType, "w-12 h-12")}
                              <Badge variant="secondary" className="text-xs">
                                {getFileTypeCategory(file.fileType)}
                              </Badge>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                            <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                  }}
                                  data-testid={`delete-button-${file.id}`}
                                  className="h-8 w-8 p-0"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete File</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{file.fileName}"? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteFile(file)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                        <div className="p-3">
                          <h3 className="font-medium text-sm text-neutral-800 truncate mb-1" data-testid={`file-name-${file.id}`}>
                            {file.fileName}
                          </h3>
                          <p className="text-xs text-neutral-500 mb-2">
                            {getPortfolioName(file.portfolioId)}
                          </p>
                          <div className="flex items-center justify-between text-xs text-neutral-400">
                            <span>{formatFileSize(file.fileSize)}</span>
                            <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredFiles.map((file: PortfolioFile) => (
                    <Card 
                      key={file.id}
                      className="hover:bg-neutral-50 cursor-pointer transition-colors"
                      onClick={() => handleFilePreview(file)}
                      data-testid={`gallery-list-item-${file.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0">
                            {file.fileType.startsWith('image/') ? (
                              <img 
                                src={file.fileUrl} 
                                alt={file.fileName}
                                className="w-12 h-12 object-cover rounded"
                                data-testid={`list-image-${file.id}`}
                              />
                            ) : (
                              <div className="w-12 h-12 bg-neutral-100 rounded flex items-center justify-center">
                                {getFileIcon(file.fileType, "w-6 h-6")}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-neutral-800 truncate" data-testid={`list-file-name-${file.id}`}>
                              {file.fileName}
                            </h3>
                            <p className="text-sm text-neutral-600 mb-1">
                              {getPortfolioName(file.portfolioId)}
                            </p>
                            <div className="flex items-center space-x-4 text-xs text-neutral-500">
                              <span>{getFileTypeCategory(file.fileType)}</span>
                              <span>{formatFileSize(file.fileSize)}</span>
                              <span className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                              </span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFilePreview(file);
                              }}
                              data-testid={`list-preview-button-${file.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => e.stopPropagation()}
                                  data-testid={`list-delete-button-${file.id}`}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete File</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{file.fileName}"? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteFile(file)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* File Preview Modal */}
      <Dialog open={!!selectedFile} onOpenChange={() => setSelectedFile(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          {selectedFile && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  {getFileIcon(selectedFile.fileType)}
                  <span>{selectedFile.fileName}</span>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {/* File Preview */}
                <div className="flex justify-center">
                  {selectedFile.fileType.startsWith('image/') ? (
                    <img 
                      src={selectedFile.fileUrl} 
                      alt={selectedFile.fileName}
                      className="max-w-full max-h-96 object-contain rounded-lg"
                      data-testid="preview-image"
                    />
                  ) : selectedFile.fileType.startsWith('video/') ? (
                    <video 
                      src={selectedFile.fileUrl} 
                      controls
                      className="max-w-full max-h-96 rounded-lg"
                      data-testid="preview-video"
                    />
                  ) : selectedFile.fileType.startsWith('audio/') ? (
                    <audio 
                      src={selectedFile.fileUrl} 
                      controls
                      className="w-full"
                      data-testid="preview-audio"
                    />
                  ) : (
                    <div className="text-center py-12">
                      {getFileIcon(selectedFile.fileType, "w-16 h-16")}
                      <p className="text-neutral-600 mt-4">File preview not available</p>
                      <p className="text-sm text-neutral-500">
                        {getFileTypeCategory(selectedFile.fileType)} • {formatFileSize(selectedFile.fileSize)}
                      </p>
                    </div>
                  )}
                </div>

                {/* File Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <h4 className="font-medium text-neutral-800 mb-2">File Details</h4>
                    <div className="space-y-1 text-sm">
                      <p><strong>Name:</strong> {selectedFile.fileName}</p>
                      <p><strong>Type:</strong> {getFileTypeCategory(selectedFile.fileType)}</p>
                      <p><strong>Size:</strong> {formatFileSize(selectedFile.fileSize)}</p>
                      <p><strong>Portfolio:</strong> {getPortfolioName(selectedFile.portfolioId)}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-neutral-800 mb-2">Upload Information</h4>
                    <div className="space-y-1 text-sm">
                      <p><strong>Uploaded:</strong> {new Date(selectedFile.uploadedAt).toLocaleString()}</p>
                      <p><strong>MIME Type:</strong> {selectedFile.fileType}</p>
                    </div>
                    <div className="mt-4 space-y-3">
                      <Button 
                        className="w-full" 
                        onClick={() => window.open(selectedFile.fileUrl, '_blank')}
                        data-testid="download-file-button"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download File
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="destructive" 
                            className="w-full"
                            data-testid="modal-delete-file-button"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete File
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete File</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{selectedFile.fileName}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => {
                                handleDeleteFile(selectedFile);
                                setSelectedFile(null);
                              }}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}