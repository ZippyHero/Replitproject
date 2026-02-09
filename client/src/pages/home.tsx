import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { getArtworkLimit, getTotalArtworkLimit, getTierName } from "@shared/subscriptions";

interface TierSettings {
  tierKey: string;
  name: string;
  price: string;
  publicArtworkLimit: number;
  totalArtworkLimit: number;
  featuredArtworkLimit: number;
  features: string[];
}
import { MediaUploader } from "@/components/MediaUploader";
import { 
  Palette, 
  Briefcase, 
  MessageSquare, 
  TrendingUp, 
  Star, 
  Users, 
  Clock, 
  Save, 
  Search, 
  Image, 
  Upload, 
  Eye, 
  EyeOff, 
  Trash2, 
  Download, 
  Plus, 
  Video, 
  Music, 
  FileText, 
  UserCheck, 
  Settings, 
  CheckCircle, 
  ShoppingCart, 
  Crown,
  Edit,
  Globe,
  Lock,
  LayoutGrid,
  Filter
} from "lucide-react";

// Portfolio file interface for type safety
interface PortfolioFile {
  id: string;
  portfolioId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  title?: string | null;
  description?: string | null;
  category?: string | null;
  price?: number | null;
  isPublic: boolean;
  isFeatured?: boolean;
  uploadedAt?: string | null;
  audioClipUrl?: string | null;
  videoTrailerUrl?: string | null;
}

interface GalleryItemProps {
  file: PortfolioFile;
  onDelete: (fileId: string) => void;
  onToggleVisibility: (fileId: string, isPublic: boolean) => void;
  onToggleFeatured: (fileId: string, isFeatured: boolean) => void;
  onEdit: (file: PortfolioFile) => void;
  featuredLimit: number;
  currentFeaturedCount: number;
}

// Role Manager Component - Compact Sidebar Version
function RoleManager() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>(user?.userTypes || []);

  useEffect(() => {
    setSelectedRoles(user?.userTypes || []);
  }, [user?.userTypes]);

  const updateRoles = async () => {
    if (selectedRoles.length === 0) {
      toast({
        title: "Select at least one role",
        description: "You must select at least one role",
        variant: "destructive"
      });
      return;
    }

    setIsUpdating(true);
    try {
      const response = await fetch('/api/user/role', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userTypes: selectedRoles })
      });

      if (!response.ok) {
        throw new Error('Failed to update roles');
      }

      toast({
        title: "Roles Updated!",
        description: `Your roles: ${selectedRoles.join(', ')}`
      });

      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Could not update your roles",
        variant: "destructive"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const toggleRole = (role: string) => {
    setSelectedRoles(prev => 
      prev.includes(role) 
        ? prev.filter(r => r !== role)
        : [...prev, role]
    );
  };

  const roles = [
    { value: 'artist', label: 'Artist', icon: Palette },
    { value: 'employer', label: 'Employer', icon: Briefcase },
    { value: 'client', label: 'Client', icon: Users }
  ];

  return (
    <Card className="bg-white border-gray-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">My Roles</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRoles.includes(role.value);
            return (
              <button
                key={role.value}
                onClick={() => toggleRole(role.value)}
                className={`w-full flex items-center justify-between p-2 rounded-lg border-2 transition-all ${
                  isSelected 
                    ? 'border-primary bg-primary/5' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                data-testid={`role-${role.value}`}
              >
                <div className="flex items-center space-x-2">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-primary' : 'text-gray-400'}`} />
                  <span className={`text-sm ${isSelected ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                    {role.label}
                  </span>
                </div>
                {isSelected && <CheckCircle className="w-4 h-4 text-primary" />}
              </button>
            );
          })}
        </div>
        <Button 
          onClick={updateRoles}
          disabled={isUpdating || selectedRoles.length === 0}
          size="sm"
          className="w-full"
          data-testid="update-roles-button"
        >
          {isUpdating ? "Updating..." : "Update Roles"}
        </Button>
      </CardContent>
    </Card>
  );
}

// Gallery Item Component
function GalleryItem({ file, onDelete, onToggleVisibility, onToggleFeatured, onEdit, featuredLimit, currentFeaturedCount }: GalleryItemProps) {
  const getFileIcon = (mimeType: string) => {
    if (mimeType?.startsWith('image/')) return Image;
    if (mimeType?.startsWith('video/')) return Video;
    if (mimeType?.startsWith('audio/')) return Music;
    return FileText;
  };

  const FileIcon = getFileIcon(file.fileType);
  const isImage = file.fileType?.startsWith('image/');
  const canFeature = file.isFeatured || currentFeaturedCount < featuredLimit;

  return (
    <div className="group relative bg-white rounded-lg overflow-hidden border border-gray-200 hover:shadow-lg transition-all">
      {/* File Preview */}
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        {isImage ? (
          <img 
            src={file.fileUrl} 
            alt={file.title || file.fileName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
            <FileIcon className="w-16 h-16 text-gray-400" />
          </div>
        )}
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <Badge className={file.isPublic ? "bg-green-500" : "bg-gray-500"}>
            {file.isPublic ? (
              <><Globe className="w-3 h-3 mr-1" /> Public</>
            ) : (
              <><Lock className="w-3 h-3 mr-1" /> Private</>
            )}
          </Badge>
          {file.price && Number(file.price) > 0 && (
            <Badge className="bg-emerald-500 text-white font-bold">
              ${Number(file.price).toFixed(2)}
            </Badge>
          )}
          {file.isFeatured && file.isPublic && (
            <Badge className="bg-amber-500">
              <Star className="w-3 h-3 mr-1 fill-current" /> Featured
            </Badge>
          )}
        </div>

        {/* Hover/Touch Actions */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 sm:transition-opacity flex items-center justify-center space-x-2 active:opacity-100">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onEdit(file)}
            data-testid={`edit-file-${file.id}`}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onToggleVisibility(file.id, !file.isPublic)}
            data-testid={`toggle-visibility-${file.id}`}
            title={file.isPublic ? "Make Private" : "Make Public"}
          >
            {file.isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </Button>
          {(featuredLimit > 0 || file.isFeatured) && (
            <Button
              size="sm"
              variant={file.isFeatured ? "default" : "secondary"}
              onClick={() => onToggleFeatured(file.id, !file.isFeatured)}
              data-testid={`toggle-featured-${file.id}`}
              title={file.isFeatured ? "Remove from Featured" : canFeature ? "Add to Featured" : `Featured limit (${featuredLimit}) reached`}
              disabled={!file.isFeatured && !canFeature}
              className={file.isFeatured ? "bg-amber-500 hover:bg-amber-600" : ""}
            >
              <Star className={`w-4 h-4 ${file.isFeatured ? "fill-current" : ""}`} />
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => window.open(file.fileUrl, '_blank')}
            data-testid={`view-file-${file.id}`}
          >
            <Download className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onDelete(file.id)}
            data-testid={`delete-file-${file.id}`}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* File Info */}
      <div className="p-3">
        <h3 className="font-semibold text-sm text-gray-900 truncate" title={file.title || undefined}>
          {file.title}
        </h3>
        {file.description && (
          <p className="text-xs text-gray-600 line-clamp-2 mt-1">
            {file.description}
          </p>
        )}
        <div className="flex items-center justify-between mt-2">
          <Badge variant="outline" className="text-xs">
            {file.category?.replace('_', ' ')}
          </Badge>
          <span className="text-xs text-gray-500">
            {file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString() : ''}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [bio, setBio] = useState("");
  const [showUploader, setShowUploader] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterVisibility, setFilterVisibility] = useState<string>("all");
  const [editingFile, setEditingFile] = useState<PortfolioFile | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPrice, setEditPrice] = useState<string>("");
  const [editIsPublic, setEditIsPublic] = useState(false);
  const [companionAudioFile, setCompanionAudioFile] = useState<File | null>(null);
  const [companionVideoFile, setCompanionVideoFile] = useState<File | null>(null);
  const [isUploadingCompanion, setIsUploadingCompanion] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const userBio = (user as { bio?: string })?.bio || "";
    setBio(userBio);
  }, [user]);

  // Get user's portfolio
  const { data: portfolio } = useQuery<{ id: string; name: string; userId: string }>({
    queryKey: ['portfolio', user?.id],
    queryFn: async () => {
      const response = await fetch('/api/portfolios/current');
      if (!response.ok) throw new Error('Failed to fetch portfolio');
      return response.json();
    },
    enabled: !!user,
    retry: false,
  });

  // Get portfolio files (artwork)
  const { data: portfolioFiles = [], refetch: refetchFiles } = useQuery<PortfolioFile[]>({
    queryKey: ['portfolio-files', user?.id, portfolio?.id],
    queryFn: async () => {
      if (!portfolio?.id) return [];
      const response = await fetch(`/api/portfolios/${portfolio.id}/files`);
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!portfolio?.id
  });

  // Get tier settings from database
  const { data: tierSettings = [] } = useQuery<TierSettings[]>({
    queryKey: ['/api/tier-settings']
  });

  // Save Bio Mutation
  const saveBioMutation = useMutation({
    mutationFn: async (bioText: string) => {
      const response = await fetch('/api/user/bio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio: bioText })
      });
      if (!response.ok) throw new Error('Failed to save bio');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Bio saved successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Session Expired",
          description: "Please log in again",
          variant: "destructive"
        });
        setLocation('/signin');
      } else {
        toast({
          title: "Error saving bio",
          description: error.message,
          variant: "destructive"
        });
      }
    }
  });

  // Delete file mutation
  const deleteFileMutation = useMutation({
    mutationFn: async (fileId: string) => {
      if (!portfolio?.id) throw new Error('No portfolio found');
      const response = await fetch(`/api/portfolios/${portfolio.id}/files/${fileId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete file');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "File deleted successfully" });
      refetchFiles();
    },
    onError: () => {
      toast({
        title: "Error deleting file",
        variant: "destructive"
      });
    }
  });

  // Toggle visibility mutation
  const toggleVisibilityMutation = useMutation({
    mutationFn: async ({ fileId, isPublic }: { fileId: string, isPublic: boolean }) => {
      if (!portfolio?.id) throw new Error('No portfolio found');
      const response = await fetch(`/api/portfolios/${portfolio.id}/files/${fileId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update visibility');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Visibility updated" });
      refetchFiles();
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating visibility",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Toggle featured mutation
  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ fileId, isFeatured }: { fileId: string, isFeatured: boolean }) => {
      const response = await fetch(`/api/portfolio-files/${fileId}/featured`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update featured status');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Featured status updated" });
      refetchFiles();
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating featured status",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Edit file mutation
  const editFileMutation = useMutation({
    mutationFn: async (fileData: { fileId: string, title: string, description: string, category: string, price: number | null, isPublic: boolean }) => {
      if (!portfolio?.id) throw new Error('No portfolio found');
      const response = await fetch(`/api/portfolios/${portfolio.id}/files/${fileData.fileId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: fileData.title,
          description: fileData.description,
          category: fileData.category,
          price: fileData.price,
          isPublic: fileData.isPublic
        })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update file');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Artwork updated successfully!" });
      setEditingFile(null);
      refetchFiles();
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating artwork",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Handle edit dialog open
  const handleEditFile = (file: PortfolioFile) => {
    setEditingFile(file);
    setEditTitle(file.title || "");
    setEditDescription(file.description || "");
    setEditCategory(file.category || "digital_art");
    setEditPrice(file.price ? String(file.price) : "");
    setEditIsPublic(file.isPublic || false);
  };

  // Handle edit save
  const handleSaveEdit = () => {
    if (!editingFile || !editTitle.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for your artwork",
        variant: "destructive"
      });
      return;
    }

    editFileMutation.mutate({
      fileId: editingFile.id,
      title: editTitle,
      description: editDescription,
      category: editCategory,
      price: editPrice ? parseFloat(editPrice) : null,
      isPublic: editIsPublic
    });
  };

  const uploadCompanionMedia = async () => {
    if (!editingFile || (!companionAudioFile && !companionVideoFile)) return;
    
    setIsUploadingCompanion(true);
    try {
      const formData = new FormData();
      if (companionAudioFile) formData.append('audioClip', companionAudioFile);
      if (companionVideoFile) formData.append('videoTrailer', companionVideoFile);
      
      const response = await fetch(`/api/portfolio-files/${editingFile.id}/companion-media`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to upload companion media');
      }
      
      toast({
        title: "Success",
        description: "Audio/video clips uploaded successfully"
      });
      
      setCompanionAudioFile(null);
      setCompanionVideoFile(null);
      refetchFiles();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to upload companion media",
        variant: "destructive"
      });
    } finally {
      setIsUploadingCompanion(false);
    }
  };

  const deleteCompanionMedia = async (type: 'audio' | 'video') => {
    if (!editingFile) return;
    try {
      const response = await fetch(`/api/portfolio-files/${editingFile.id}/companion-media/${type}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete companion media');
      }
      
      toast({
        title: "Success",
        description: `${type === 'audio' ? 'Audio clip' : 'Video trailer'} removed`
      });
      
      refetchFiles();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove companion media",
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  // Get subscription info from API with fallback to static values
  const tier = user?.subscriptionTier?.toLowerCase() || 'free';
  const currentTierSettings = tierSettings.find(t => t.tierKey === tier);
  const tierName = currentTierSettings?.name || getTierName(tier);
  const publicLimit = currentTierSettings ? 
    (currentTierSettings.publicArtworkLimit === 0 ? Infinity : currentTierSettings.publicArtworkLimit) : 
    getArtworkLimit(tier);
  const totalLimit = currentTierSettings ? 
    (currentTierSettings.totalArtworkLimit === 0 ? Infinity : currentTierSettings.totalArtworkLimit) : 
    getTotalArtworkLimit(tier);
  const featuredLimit = currentTierSettings?.featuredArtworkLimit || 0;
  const publicFilesCount = portfolioFiles.filter(f => f.isPublic).length;
  const totalFilesCount = portfolioFiles.length;
  const featuredFilesCount = portfolioFiles.filter(f => f.isFeatured).length;

  // Filter files
  const filteredFiles = portfolioFiles.filter(file => {
    if (filterCategory !== 'all' && file.category !== filterCategory) return false;
    if (filterVisibility === 'public' && !file.isPublic) return false;
    if (filterVisibility === 'private' && file.isPublic) return false;
    return true;
  });

  // Get unique categories
  const categories = Array.from(new Set(portfolioFiles.map(f => f.category).filter(Boolean)));

  return (
    <div className="min-h-screen bg-gray-50" data-testid="home-page">
      <AIAssistant />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Profile Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <Card className="bg-white border-gray-200">
              <CardContent className="pt-6 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-sm text-gray-600 mt-1">{user.email}</p>
                
                {/* Role Badges */}
                <div className="flex flex-wrap gap-2 justify-center mt-4">
                  {user.userTypes?.map(role => (
                    <Badge key={role} variant="secondary" className="capitalize">
                      {role}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Role Manager */}
            <RoleManager />

            {/* Subscription Card */}
            {user.userTypes?.includes('artist') && (
              <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center space-x-2">
                    <Crown className="w-4 h-4 text-purple-600" />
                    <span>{tierName}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600">Public Artworks</span>
                      <span className="font-semibold">{publicFilesCount}/{publicLimit}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-full bg-purple-500 rounded-full transition-all"
                        style={{ width: `${Math.min((publicFilesCount / publicLimit) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  {featuredLimit > 0 && (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-600">Featured Pieces</span>
                        <span className="font-semibold">{featuredFilesCount}/{featuredLimit}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="h-full bg-amber-500 rounded-full transition-all"
                          style={{ width: `${Math.min((featuredFilesCount / featuredLimit) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600">Total Storage</span>
                      <span className="font-semibold">{totalFilesCount}/{totalLimit}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-full bg-blue-500 rounded-full transition-all"
                        style={{ width: `${Math.min((totalFilesCount / totalLimit) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <Button 
                    size="sm"
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    onClick={() => setLocation('/subscription')}
                    data-testid="button-upgrade"
                  >
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade Plan
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Bio Section */}
            <Card className="bg-white border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">About Me</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  placeholder="Tell visitors about yourself..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="min-h-[100px] resize-none text-sm"
                  data-testid="bio-textarea"
                />
                <Button 
                  onClick={() => saveBioMutation.mutate(bio)}
                  disabled={saveBioMutation.isPending}
                  size="sm"
                  className="w-full"
                  data-testid="save-bio-button"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveBioMutation.isPending ? "Saving..." : "Save Bio"}
                </Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-white border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => setLocation('/opportunities')}
                  data-testid="view-opportunities"
                >
                  <Briefcase className="w-4 h-4 mr-2" />
                  View Opportunities
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => setLocation('/messages')}
                  data-testid="view-messages"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Messages
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => setLocation('/public-gallery')}
                  data-testid="browse-gallery"
                >
                  <LayoutGrid className="w-4 h-4 mr-2" />
                  Browse Gallery
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => setLocation('/settings/notifications')}
                  data-testid="notification-settings"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Notification Settings
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Gallery */}
          <div className="lg:col-span-3 space-y-6">
            {/* Gallery Header */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
                    <Palette className="w-8 h-8 text-primary" />
                    <span>My Gallery</span>
                  </h1>
                  <p className="text-gray-600 mt-1">
                    {filteredFiles.length} {filteredFiles.length === 1 ? 'artwork' : 'artworks'}
                    {filterCategory !== 'all' && ` in ${filterCategory.replace('_', ' ')}`}
                  </p>
                </div>
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                  onClick={() => setShowUploader(true)}
                  data-testid="upload-artwork-button"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Upload Artwork
                </Button>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Filters:</span>
                </div>
                
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-40" data-testid="filter-category">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(cat => cat && (
                      <SelectItem key={cat} value={cat}>
                        {cat.replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterVisibility} onValueChange={setFilterVisibility}>
                  <SelectTrigger className="w-32" data-testid="filter-visibility">
                    <SelectValue placeholder="Visibility" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Gallery Grid */}
            {filteredFiles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gallery-grid">
                {filteredFiles.map(file => (
                  <GalleryItem
                    key={file.id}
                    file={file}
                    onDelete={(id: string) => deleteFileMutation.mutate(id)}
                    onToggleVisibility={(id: string, isPublic: boolean) => 
                      toggleVisibilityMutation.mutate({ fileId: id, isPublic })
                    }
                    onToggleFeatured={(id: string, isFeatured: boolean) => 
                      toggleFeaturedMutation.mutate({ fileId: id, isFeatured })
                    }
                    onEdit={handleEditFile}
                    featuredLimit={featuredLimit}
                    currentFeaturedCount={featuredFilesCount}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Image className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Artwork Yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Start building your portfolio by uploading your first piece of artwork.
                  </p>
                  <Button 
                    size="lg"
                    onClick={() => setShowUploader(true)}
                    data-testid="upload-first-artwork"
                  >
                    <Upload className="w-5 h-5 mr-2" />
                    Upload Your First Artwork
                  </Button>
                </div>
              </div>
            )}

            {/* Upload Tips */}
            {filteredFiles.length === 0 && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-blue-900 mb-3">Tips for Your Gallery</h3>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                      <span>Upload high-quality images (at least 1920x1080 for best results)</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                      <span>Add descriptive titles and descriptions to help people find your work</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                      <span>Make artwork public to appear in the main Gallery for discovery</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                      <span>Supported formats: Images, Videos, Audio, and Documents up to 100MB</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={!!editingFile} onOpenChange={(open) => !open && setEditingFile(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Edit className="w-5 h-5" />
              <span>Edit Artwork</span>
            </DialogTitle>
            <DialogDescription>
              Update the details of your artwork
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title *</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Enter artwork title"
                data-testid="input-edit-title"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Describe your artwork..."
                className="min-h-[100px]"
                data-testid="textarea-edit-description"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-category">Category</Label>
              <Select value={editCategory} onValueChange={setEditCategory}>
                <SelectTrigger id="edit-category" data-testid="select-edit-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="digital_art">Digital Art</SelectItem>
                  <SelectItem value="traditional_art">Traditional Art</SelectItem>
                  <SelectItem value="photography">Photography</SelectItem>
                  <SelectItem value="3d_modeling">3D Modeling</SelectItem>
                  <SelectItem value="animation">Animation</SelectItem>
                  <SelectItem value="graphic_design">Graphic Design</SelectItem>
                  <SelectItem value="illustration">Illustration</SelectItem>
                  <SelectItem value="music">Music</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-price">Price ($)</Label>
              <Input
                id="edit-price"
                type="number"
                min="0"
                step="0.01"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                placeholder="Leave empty if not for sale"
                data-testid="input-edit-price"
              />
              <p className="text-xs text-muted-foreground">Leave empty if artwork is not for sale</p>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="edit-public">Public Visibility</Label>
                <p className="text-xs text-muted-foreground">Show in public gallery</p>
              </div>
              <Switch
                id="edit-public"
                checked={editIsPublic}
                onCheckedChange={setEditIsPublic}
                data-testid="switch-edit-public"
              />
            </div>

            {/* Companion Media Section - for image files only */}
            {editingFile?.fileType?.startsWith('image/') && (
              <div className="border rounded-lg p-4 bg-gradient-to-r from-emerald-50 to-purple-50 dark:from-emerald-950/30 dark:to-purple-950/30">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Music className="w-4 h-4 text-emerald-600" />
                  Add Audio/Video to Artwork
                </h4>
                <p className="text-xs text-muted-foreground mb-3">
                  Attach audio clips or video trailers to enhance your artwork
                </p>
                
                {/* Show existing companion media */}
                {(editingFile?.audioClipUrl || editingFile?.videoTrailerUrl) && (
                  <div className="mb-3 space-y-2">
                    {editingFile?.audioClipUrl && (
                      <div className="flex items-center justify-between p-2 bg-white dark:bg-neutral-800 rounded text-sm">
                        <span className="flex items-center gap-2">
                          <Music className="w-3 h-3 text-emerald-600" />
                          Audio clip attached
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-destructive"
                          onClick={() => deleteCompanionMedia('audio')}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                    {editingFile?.videoTrailerUrl && (
                      <div className="flex items-center justify-between p-2 bg-white dark:bg-neutral-800 rounded text-sm">
                        <span className="flex items-center gap-2">
                          <Video className="w-3 h-3 text-purple-600" />
                          Video trailer attached
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-destructive"
                          onClick={() => deleteCompanionMedia('video')}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Upload new companion media */}
                <div className="space-y-2">
                  {!editingFile?.audioClipUrl && (
                    <div>
                      <Label className="text-xs">Audio Clip (max 50MB)</Label>
                      <Input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => setCompanionAudioFile(e.target.files?.[0] || null)}
                        className="h-8 text-xs"
                      />
                    </div>
                  )}
                  {!editingFile?.videoTrailerUrl && (
                    <div>
                      <Label className="text-xs">Video Trailer (max 100MB)</Label>
                      <Input
                        type="file"
                        accept="video/*"
                        onChange={(e) => setCompanionVideoFile(e.target.files?.[0] || null)}
                        className="h-8 text-xs"
                      />
                    </div>
                  )}
                  {(companionAudioFile || companionVideoFile) && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={uploadCompanionMedia}
                      disabled={isUploadingCompanion}
                      className="w-full"
                    >
                      {isUploadingCompanion ? "Uploading..." : "Upload Media"}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setEditingFile(null)}
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={editFileMutation.isPending || !editTitle.trim()}
              data-testid="button-save-edit"
            >
              {editFileMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      {showUploader && portfolio && (
        <MediaUploader 
          portfolioId={portfolio.id}
          onClose={() => setShowUploader(false)}
          onUploadComplete={() => {
            setShowUploader(false);
            refetchFiles();
          }}
        />
      )}
    </div>
  );
}
