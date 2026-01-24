import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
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
  CheckCircle,
  Palette,
  Camera
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { MediaUploader } from "@/components/MediaUploader";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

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
  price?: string;
  metadata?: Record<string, any>;
  isPublic: boolean;
  isSold: boolean;
  uploadedAt: string;
  audioClipUrl?: string | null;
  videoTrailerUrl?: string | null;
}

interface Portfolio {
  id: string;
  title: string;
  description: string;
  category: string;
  isPublic: boolean;
  createdAt: string;
}


// Category-specific metadata schemas (matching backend)
const traditionalArtMetadataSchema = z.object({
  medium: z.string().min(1).max(100).optional(),
  size: z.object({
    length: z.number().positive(),
    width: z.number().positive(),
    unit: z.enum(['in', 'cm'])
  }).optional(),
  framed: z.boolean().optional(),
  creationDate: z.string().optional()
});

const digitalArtMetadataSchema = z.object({
  software: z.string().min(1).max(100).optional(),
  resolution: z.object({
    width: z.number().positive(),
    height: z.number().positive()
  }).optional(),
  dpi: z.number().positive().optional(),
  layers: z.number().positive().optional()
});

const photographyMetadataSchema = z.object({
  camera: z.string().min(1).max(100).optional(),
  lens: z.string().min(1).max(100).optional(),
  settings: z.object({
    aperture: z.string().optional(),
    shutterSpeed: z.string().optional(),
    iso: z.number().positive().optional()
  }).optional(),
  location: z.string().min(1).max(200).optional()
});

const musicMetadataSchema = z.object({
  genre: z.string().min(1).max(50).optional(),
  bpm: z.number().positive().optional(),
  key: z.string().min(1).max(10).optional(),
  instruments: z.array(z.string()).optional()
});

const videoMetadataSchema = z.object({
  resolution: z.object({
    width: z.number().positive(),
    height: z.number().positive()
  }).optional(),
  fps: z.number().positive().optional(),
  software: z.string().min(1).max(100).optional(),
  duration: z.number().positive().optional()
});

// Base form schema
const editFileFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(1000).optional(),
  price: z.string().optional(),
  metadata: z.record(z.unknown()).optional()
});

type EditFileFormData = z.infer<typeof editFileFormSchema>;

// Edit Metadata Modal Component
function EditMetadataModal({ file, onSuccess }: { file: MediaFile; onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const { toast } = useToast();
  
  // Only show companion media section for image files
  const isImageFile = file.fileType?.startsWith('image/');
  
  const form = useForm<EditFileFormData>({
    resolver: zodResolver(editFileFormSchema),
    defaultValues: {
      title: file.title || file.fileName,
      description: file.description || '',
      price: file.price || '',
      metadata: file.metadata || {}
    }
  });

  const updateFileMutation = useMutation({
    mutationFn: async (data: EditFileFormData) => {
      const response = await fetch(`/api/portfolio-files/${file.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update file metadata');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Artwork metadata updated successfully"
      });
      setOpen(false);
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update artwork metadata",
        variant: "destructive"
      });
    }
  });

  const uploadCompanionMedia = async () => {
    if (!audioFile && !videoFile) return;
    
    setIsUploadingMedia(true);
    try {
      const formData = new FormData();
      if (audioFile) formData.append('audioClip', audioFile);
      if (videoFile) formData.append('videoTrailer', videoFile);
      
      const response = await fetch(`/api/portfolio-files/${file.id}/companion-media`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to upload companion media');
      }
      
      toast({
        title: "Success",
        description: "Companion media uploaded successfully"
      });
      
      setAudioFile(null);
      setVideoFile(null);
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to upload companion media",
        variant: "destructive"
      });
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const deleteCompanionMedia = async (type: 'audio' | 'video') => {
    try {
      const response = await fetch(`/api/portfolio-files/${file.id}/companion-media/${type}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete companion media');
      }
      
      toast({
        title: "Success",
        description: `${type === 'audio' ? 'Audio clip' : 'Video trailer'} removed`
      });
      
      onSuccess();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove companion media",
        variant: "destructive"
      });
    }
  };

  const onSubmit = (data: EditFileFormData) => {
    // Clean up metadata to match schema requirements
    const cleanedData = { ...data };
    
    // Keep price as empty string so backend knows to set it to null
    // Don't convert to undefined, otherwise backend won't update it
    if (cleanedData.price === null) {
      cleanedData.price = '';
    }
    
    if (cleanedData.metadata) {
      const metadata = cleanedData.metadata as any;
      
      // Clean up category-specific metadata
      if (file.category === 'traditional_art' || file.category === 'sculpture' || file.category === 'mixed_media') {
        // For traditional art, only include size if both length and width are provided
        if (metadata.size) {
          if (!metadata.size.length || !metadata.size.width) {
            delete metadata.size;
          }
        }
      } else if (file.category === 'video') {
        // For video, clean up empty resolution object
        if (metadata.resolution && typeof metadata.resolution === 'object') {
          if (!metadata.resolution.width || !metadata.resolution.height) {
            delete metadata.resolution;
          }
        }
      }
      
      // Remove empty metadata object if all fields were deleted
      if (Object.keys(metadata).length === 0) {
        cleanedData.metadata = undefined;
      }
    }
    
    updateFileMutation.mutate(cleanedData);
  };

  const renderCategorySpecificFields = () => {
    if (!file.category) return null;

    const metadata = file.metadata || {};

    switch (file.category) {
      case 'traditional_art':
      case 'sculpture':
      case 'mixed_media':
        return (
          <>
            <FormField
              control={form.control}
              name="metadata.medium"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medium</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Oil on canvas, Watercolor, Acrylic" 
                      {...field} 
                      value={field.value || metadata.medium || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-3 gap-2">
              <FormField
                control={form.control}
                name="metadata.size.length"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Length</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="24" 
                        {...field} 
                        value={field.value || metadata.size?.length || ''}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="metadata.size.width"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Width</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="18" 
                        {...field} 
                        value={field.value || metadata.size?.width || ''}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="metadata.size.unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || metadata.size?.unit || ''}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Unit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="in">Inches</SelectItem>
                        <SelectItem value="cm">Centimeters</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="metadata.framed"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox 
                      checked={field.value || metadata.framed || false}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Framed</FormLabel>
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="metadata.creationDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Creation Date</FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                      value={field.value || metadata.creationDate || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        );

      case 'digital_art':
      case 'graphic_design':
      case 'illustration':
      case 'concept_art':
        return (
          <>
            <FormField
              control={form.control}
              name="metadata.software"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Software</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Photoshop, Procreate, Blender" 
                      {...field} 
                      value={field.value || metadata.software || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-2">
              <FormField
                control={form.control}
                name="metadata.resolution.width"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Width (px)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="1920" 
                        {...field} 
                        value={field.value || metadata.resolution?.width || ''}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="metadata.resolution.height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Height (px)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="1080" 
                        {...field} 
                        value={field.value || metadata.resolution?.height || ''}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="metadata.dpi"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>DPI</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="300" 
                      {...field} 
                      value={field.value || metadata.dpi || ''}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        );

      case 'photography':
        return (
          <>
            <FormField
              control={form.control}
              name="metadata.camera"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Camera</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Canon EOS R5, iPhone 15 Pro" 
                      {...field} 
                      value={field.value || metadata.camera || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="metadata.lens"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lens</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., 24-70mm f/2.8" 
                      {...field} 
                      value={field.value || metadata.lens || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="metadata.location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Yosemite National Park" 
                      {...field} 
                      value={field.value || metadata.location || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        );

      case 'music':
        return (
          <>
            <FormField
              control={form.control}
              name="metadata.genre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Genre</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Jazz, Electronic, Classical" 
                      {...field} 
                      value={field.value || metadata.genre || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-2">
              <FormField
                control={form.control}
                name="metadata.bpm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BPM</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="120" 
                        {...field} 
                        value={field.value || metadata.bpm || ''}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="metadata.key"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Key</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., C Major" 
                        {...field} 
                        value={field.value || metadata.key || ''}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </>
        );

      case 'video':
        return (
          <>
            <FormField
              control={form.control}
              name="metadata.software"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Software</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Final Cut Pro, DaVinci Resolve" 
                      {...field} 
                      value={field.value || metadata.software || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-2">
              <FormField
                control={form.control}
                name="metadata.resolution.width"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Width (px)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="1920" 
                        {...field} 
                        value={field.value || metadata.resolution?.width || ''}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="metadata.resolution.height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Height (px)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="1080" 
                        {...field} 
                        value={field.value || metadata.resolution?.height || ''}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="metadata.fps"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>FPS</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="30" 
                      {...field} 
                      value={field.value || metadata.fps || ''}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Button 
        size="sm" 
        variant="outline"
        data-testid={`edit-metadata-${file.id}`}
        onClick={() => setOpen(true)}
      >
        <Edit className="w-3 h-3 mr-2" />
        Edit
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent 
          className="max-w-2xl max-h-[80vh] overflow-y-auto"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Edit Artwork Details</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter artwork title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe your artwork..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (USD)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Companion Media Section - only for image files - shown BEFORE category fields */}
              {isImageFile && (
                <div className="border rounded-lg p-4 bg-gradient-to-r from-emerald-50 to-purple-50 dark:from-emerald-950/30 dark:to-purple-950/30">
                  <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                    <Music className="w-5 h-5 text-emerald-600" />
                    Add Audio/Video to Artwork
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Add audio clips or video trailers to enhance your artwork presentation
                  </p>
                  
                  {/* Current companion media */}
                  {(file.audioClipUrl || file.videoTrailerUrl) && (
                    <div className="mb-4 space-y-2">
                      {file.audioClipUrl && (
                        <div className="flex items-center justify-between p-2 bg-muted rounded">
                          <div className="flex items-center gap-2">
                            <Music className="w-4 h-4 text-emerald-600" />
                            <span className="text-sm">Audio clip attached</span>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteCompanionMedia('audio')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                      {file.videoTrailerUrl && (
                        <div className="flex items-center justify-between p-2 bg-muted rounded">
                          <div className="flex items-center gap-2">
                            <Video className="w-4 h-4 text-purple-600" />
                            <span className="text-sm">Video trailer attached</span>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteCompanionMedia('video')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Upload new companion media */}
                  <div className="space-y-3">
                    {!file.audioClipUrl && (
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          Add Audio Clip (max 50MB)
                        </label>
                        <Input
                          type="file"
                          accept="audio/*"
                          onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                          className="cursor-pointer"
                        />
                        {audioFile && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Selected: {audioFile.name}
                          </p>
                        )}
                      </div>
                    )}
                    
                    {!file.videoTrailerUrl && (
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          Add Video Trailer (max 100MB)
                        </label>
                        <Input
                          type="file"
                          accept="video/*"
                          onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                          className="cursor-pointer"
                        />
                        {videoFile && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Selected: {videoFile.name}
                          </p>
                        )}
                      </div>
                    )}
                    
                    {(audioFile || videoFile) && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={uploadCompanionMedia}
                        disabled={isUploadingMedia}
                        className="w-full"
                      >
                        {isUploadingMedia ? (
                          <>Uploading...</>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Companion Media
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {renderCategorySpecificFields()}

              <div className="flex justify-end gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setOpen(false)}
                  data-testid="cancel-edit"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateFileMutation.isPending}
                  data-testid="save-metadata"
                >
                  {updateFileMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function UserGallery() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showUploader, setShowUploader] = useState(false);
  
  // Check if user has artist role
  const isArtist = user?.userTypes?.includes('artist') ?? false;

  // Get or create user's portfolio atomically
  const { data: portfolio, isLoading: portfolioLoading } = useQuery<Portfolio>({
    queryKey: ['portfolio', user?.id],  // Unique per user
    queryFn: async () => {
      const response = await fetch('/api/portfolios/current');
      if (!response.ok) throw new Error('Failed to fetch portfolio');
      return response.json();
    },
    enabled: !!user?.id
  });

  // Fetch portfolio files for the user's portfolio
  const defaultPortfolioId = portfolio?.id;
  const { data: mediaFiles = [], isLoading: filesLoading } = useQuery<MediaFile[]>({
    queryKey: ['portfolio-files', user?.id, defaultPortfolioId],  // Unique per user
    queryFn: async () => {
      // Add cache-busting timestamp
      const response = await fetch(`/api/portfolios/${defaultPortfolioId}/files?_t=${Date.now()}`, {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch files');
      const data = await response.json();
      console.log('[UserGallery] Files received:', data.map((f: any) => ({ id: f.id?.substring(0, 8), title: f.title, price: f.price })));
      return data;
    },
    enabled: !!defaultPortfolioId && !!user?.id,
    staleTime: 0, // Always refetch
    refetchOnMount: 'always'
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
        queryKey: ['portfolio-files', user?.id, defaultPortfolioId]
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
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update visibility');
      }
      return response.json();
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({
        queryKey: ['portfolio-files', user?.id, defaultPortfolioId]
      });
      toast({
        title: "Success",
        description: "Artwork visibility updated",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update visibility",
        description: error.message,
        variant: "destructive",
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
        queryKey: ['portfolio-files', user?.id, defaultPortfolioId]
      });
      // Also invalidate public gallery to keep it in sync
      queryClient.invalidateQueries({
        queryKey: ['/api/gallery/public']
      });
    },
    onError: () => {
      // Silent fail - user will see UI unchanged if error occurs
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
    { value: "all", label: "All Work", icon: Sparkles, gradient: "from-gray-600 via-gray-500 to-gray-400" },
    { value: "digital_art", label: "Digital Art", icon: Palette, gradient: "from-purple-600 via-pink-600 to-red-500" },
    { value: "traditional_art", label: "Traditional Art", icon: Palette, gradient: "from-blue-500 via-purple-400 to-pink-400" },
    { value: "photography", label: "Photography", icon: Camera, gradient: "from-blue-600 via-cyan-500 to-teal-500" },
    { value: "video", label: "Video/Animation", icon: Video, gradient: "from-orange-600 via-yellow-500 to-green-500" },
    { value: "music", label: "Music/Audio", icon: Music, gradient: "from-indigo-600 via-purple-500 to-pink-500" },
    { value: "sculpture", label: "Sculpture", icon: Palette, gradient: "from-amber-600 via-yellow-500 to-orange-500" },
    { value: "illustration", label: "Illustration", icon: Palette, gradient: "from-rose-600 via-pink-500 to-orange-500" },
    { value: "graphic_design", label: "Graphic Design", icon: Palette, gradient: "from-cyan-600 via-blue-500 to-indigo-500" },
    { value: "concept_art", label: "Concept Art", icon: Palette, gradient: "from-red-600 via-rose-500 to-pink-500" },
    { value: "mixed_media", label: "Mixed Media", icon: Sparkles, gradient: "from-green-600 via-emerald-500 to-teal-500" },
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

  const getCategoryLabel = (category: string) => {
    const categoryMap: { [key: string]: string } = {
      'digital_art': 'Digital Art',
      'traditional_art': 'Traditional Art',
      'photography': 'Photography',
      'video': 'Video/Animation',
      'music': 'Music/Audio',
      'sculpture': 'Sculpture',
      'illustration': 'Illustration',
      'graphic_design': 'Graphic Design',
      'concept_art': 'Concept Art',
      'mixed_media': 'Mixed Media'
    };
    return categoryMap[category] || category;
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
            {isArtist ? (
              <Button 
                onClick={() => setShowUploader(true)}
                className="bg-purple-600 hover:bg-purple-700"
                data-testid="button-upload-media"
              >
                <Plus className="w-4 h-4 mr-2" />
                Upload Media
              </Button>
            ) : (
              <Button 
                disabled
                className="bg-gray-400 cursor-not-allowed"
                title="Only artists can upload artwork"
              >
                <Plus className="w-4 h-4 mr-2" />
                Artists Only
              </Button>
            )}
          </div>

          {/* Statistics - Only show categories with files */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
            {categories.slice(1).filter((category) => {
              const count = mediaFiles.filter((file: MediaFile) => file.category === category.value).length;
              return count > 0;
            }).map((category) => {
              const count = mediaFiles.filter((file: MediaFile) => file.category === category.value).length;
              const Icon = category.icon;
              const isSelected = selectedCategory === category.value;
              
              return (
                <div key={category.value} className={`relative overflow-hidden rounded-lg cursor-pointer hover:scale-105 transition-transform duration-300 ${
                  isSelected ? 'ring-4 ring-white shadow-2xl' : ''
                }`}
                     onClick={() => setSelectedCategory(category.value)}>
                  <div className={`bg-gradient-to-br ${category.gradient} p-6 text-center text-white`}>
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="relative z-10">
                      <Icon className="w-8 h-8 mx-auto mb-3 text-white/90" />
                      <p className="text-2xl font-bold">{count}</p>
                      <p className="text-sm font-medium opacity-90">{category.label}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            {/* Show All Work button */}
            <div className={`relative overflow-hidden rounded-lg cursor-pointer hover:scale-105 transition-transform duration-300 ${
              selectedCategory === 'all' ? 'ring-4 ring-white shadow-2xl' : ''
            }`}
                 onClick={() => setSelectedCategory('all')}>
              <div className={`bg-gradient-to-br from-gray-600 via-gray-500 to-gray-400 p-6 text-center text-white`}>
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative z-10">
                  <Sparkles className="w-8 h-8 mx-auto mb-3 text-white/90" />
                  <p className="text-2xl font-bold">{mediaFiles.length}</p>
                  <p className="text-sm font-medium opacity-90">All Work</p>
                </div>
              </div>
            </div>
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
            <>
            {/* Debug: Show first file price */}
            <div className="mb-4 p-3 bg-yellow-100 border border-yellow-500 rounded text-sm">
              Debug: First file = {filteredFiles[0]?.title}, Price = {filteredFiles[0]?.price || 'null'}
            </div>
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
                            className="w-full h-full object-cover bg-gray-50"
                          />
                        </div>
                      ) : file.fileType.startsWith('video/') ? (
                        <div className="relative w-full aspect-video overflow-hidden rounded-t-lg">
                          <video 
                            src={file.fileUrl}
                            className="w-full h-full object-cover bg-gray-50"
                            controls
                          />
                        </div>
                      ) : (
                        <div className="w-full aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-lg flex items-center justify-center">
                          <FileIcon className="w-16 h-16 text-gray-400" />
                        </div>
                      )}
                      
                      
                      {/* Price Badge on Image - Top Right Corner */}
                      {file.price ? (
                        <div className="absolute top-2 right-2 z-30">
                          <div className="px-3 py-1.5 rounded-md bg-emerald-500 text-white text-sm font-bold shadow-lg border-2 border-white">
                            ${parseFloat(file.price).toFixed(2)}
                          </div>
                        </div>
                      ) : null}
                      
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
                      
                      {/* Price Display */}
                      {file.price && parseFloat(file.price) > 0 && (
                        <div className="mb-3 p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                          <span className="text-emerald-700 font-bold text-xl">
                            ${parseFloat(file.price).toFixed(2)}
                          </span>
                          <span className="ml-2 text-emerald-600 text-sm">For Sale</span>
                        </div>
                      )}
                      
                      {/* Metadata Display */}
                      {file.metadata && (
                        <div className="mb-3 p-3 bg-gray-50 rounded-md text-sm">
                          <p className="font-medium text-gray-700 mb-1">Metadata</p>
                          {file.category && (
                            <p className="text-gray-600">
                              <span className="font-medium">Category:</span> {getCategoryLabel(file.category)}
                            </p>
                          )}
                          {file.description && (
                            <p className="text-gray-600 mt-1">
                              <span className="font-medium">Description:</span> {file.description}
                            </p>
                          )}
                        </div>
                      )}
                      
                      {/* Action buttons */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className={file.isPublic ? 'bg-green-50 border-green-300 text-green-700' : 'bg-gray-50'}
                            onClick={() => toggleVisibilityMutation.mutate({
                              fileId: file.id,
                              isPublic: !file.isPublic
                            })}
                            data-testid={`button-toggle-visibility-${file.id}`}
                            disabled={toggleVisibilityMutation.isPending}
                            title={file.isPublic ? 'Click to make private' : 'Click to make public'}
                          >
                            {file.isPublic ? <Eye className="w-3 h-3 mr-2" /> : <EyeOff className="w-3 h-3 mr-2" />}
                            {file.isPublic ? 'Public' : 'Private'}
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
                            {file.isSold ? 'Sold' : 'Available'}
                          </Button>
                          <EditMetadataModal 
                            file={file} 
                            onSuccess={() => {
                              queryClient.invalidateQueries({
                                queryKey: ['portfolio-files', user?.id, defaultPortfolioId]
                              });
                            }}
                          />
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
            </>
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
                  {isArtist 
                    ? "Upload your creative work to start building your gallery" 
                    : "Only users with the artist role can upload artwork"}
                </p>
                {isArtist ? (
                  <Button 
                    onClick={() => setShowUploader(true)}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Your First File
                  </Button>
                ) : (
                  <Button 
                    disabled
                    className="bg-gray-400 cursor-not-allowed"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Artists Only
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Media Uploader Modal */}
      {showUploader && defaultPortfolioId && (
        <MediaUploader
          portfolioId={defaultPortfolioId}
          onClose={() => setShowUploader(false)}
          onUploadComplete={() => {
            setShowUploader(false);
            queryClient.invalidateQueries({
              queryKey: ['portfolio-files', user?.id, defaultPortfolioId]
            });
          }}
        />
      )}
      <AIAssistant />
    </div>
  );
}