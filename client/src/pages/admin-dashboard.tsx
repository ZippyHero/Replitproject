import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  Users, 
  Database, 
  BarChart3, 
  Trash2, 
  Edit, 
  CheckCircle,
  XCircle,
  RefreshCw,
  Briefcase,
  Image,
  MessageSquare,
  FileText,
  Crown,
  Settings,
  DollarSign,
  Save,
  Music,
  Eye,
  Upload,
  Volume2,
  VolumeX,
  Download,
  FileDown
} from "lucide-react";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface AdminStats {
  users: number;
  portfolios: number;
  files: number;
  jobs: number;
  commissions: number;
  forumPosts: number;
}

interface DbStatus {
  status: string;
  connected: boolean;
  tables: Record<string, number>;
  lastChecked: string;
}

interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  userTypes: string[];
  isVerified: boolean;
  isActive: boolean;
  subscriptionTier: string;
  createdAt: string;
}

interface TierSettings {
  id: number;
  tierKey: string;
  name: string;
  price: string;
  publicArtworkLimit: number;
  totalArtworkLimit: number;
  featuredArtworkLimit: number;
  features: string[];
  couponCode: string | null;
  sortOrder: number;
  updatedAt: string;
}

interface ModerationItem {
  id: string;
  contentType: string;
  contentId: string;
  reportedBy: string | null;
  status: string;
  violationType: string | null;
  aiConfidence: string | null;
  moderatorNotes: string | null;
  createdAt: string;
  resolvedAt: string | null;
  contentDetails?: {
    title: string;
    fileUrl: string;
    fileType: string;
    portfolioId: string;
  } | null;
}

interface MusicSettings {
  id: string;
  settingKey: string;
  fileUrl: string | null;
  fileName: string | null;
  mimeType: string | null;
  isEnabled: boolean;
  updatedAt: string;
}

function ContentManagementSection() {
  const { toast } = useToast();
  const [ourStoryContent, setOurStoryContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const { data: ourStoryData, isLoading, refetch } = useQuery<{ content: string }>({
    queryKey: ['/api/content/our-story'],
  });

  React.useEffect(() => {
    if (ourStoryData?.content) {
      setOurStoryContent(ourStoryData.content);
    }
  }, [ourStoryData?.content]);

  const updateMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest('PUT', '/api/content/our-story', { content });
    },
    onSuccess: () => {
      toast({ title: "Content Updated", description: "Our Story has been saved and is now live on the About page." });
      setIsEditing(false);
      refetch();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handleSave = () => {
    updateMutation.mutate(ourStoryContent);
  };

  const handleDownload = () => {
    const blob = new Blob([ourStoryContent || ourStoryData?.content || ''], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'our-story.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Download Started", description: "Our Story content has been downloaded." });
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const docxMimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (file.type !== docxMimeType) {
      toast({ title: "Invalid File", description: "Please upload a Word document (.docx).", variant: "destructive" });
      return;
    }
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch('/api/content/our-story/upload-pdf', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }
      
      setOurStoryContent(data.content);
      setIsEditing(false);
      toast({ 
        title: "Document Uploaded", 
        description: "Text extracted and saved successfully." 
      });
      refetch();
    } catch (error: any) {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Our Story</CardTitle>
            <CardDescription>Edit the "Our Story" section displayed on the About page</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleDownload} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button onClick={() => refetch()} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="h-48 flex items-center justify-center text-neutral-500">Loading...</div>
        ) : (
          <>
            <div className="border-2 border-dashed rounded-lg p-4 text-center">
              <input
                type="file"
                accept=".docx"
                onChange={handleDocUpload}
                className="hidden"
                id="doc-upload"
                disabled={isUploading}
              />
              <label 
                htmlFor="doc-upload" 
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8 text-neutral-400" />
                <span className="text-sm font-medium">
                  {isUploading ? 'Uploading...' : 'Upload Word document to import content'}
                </span>
                <span className="text-xs text-neutral-500">
                  Text will be extracted from the .docx file and saved
                </span>
              </label>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-neutral-500">Or edit directly</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Content (displayed on About page)</label>
              <textarea
                className="w-full h-64 p-3 border rounded-lg resize-none font-mono text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={ourStoryContent || ourStoryData?.content || ''}
                onChange={(e) => {
                  setOurStoryContent(e.target.value);
                  setIsEditing(true);
                }}
                placeholder="Enter your story content here..."
              />
            </div>
            <div className="flex justify-between items-center">
              <p className="text-sm text-neutral-500">
                {isEditing && <span className="text-amber-500 font-medium">Unsaved changes</span>}
              </p>
              <Button 
                onClick={handleSave} 
                disabled={!isEditing || updateMutation.isPending}
                className="flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function SlideshowManagementSection() {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const { data: slideshowData, isLoading, refetch } = useQuery<{ fileName: string; hasSlideshow: boolean }>({
    queryKey: ['/api/content/slideshow'],
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', '/api/content/slideshow');
    },
    onSuccess: () => {
      toast({ title: "Slideshow Deleted", description: "The slideshow PDF has been removed." });
      refetch();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      toast({ title: "Invalid File", description: "Please upload a PDF file.", variant: "destructive" });
      return;
    }
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch('/api/content/slideshow/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }
      
      toast({ 
        title: "Slideshow Uploaded", 
        description: `${data.fileName} has been uploaded successfully.` 
      });
      refetch();
    } catch (error: any) {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>More Information Slideshow</CardTitle>
            <CardDescription>Upload a PDF slideshow that visitors can view from the About page</CardDescription>
          </div>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="h-24 flex items-center justify-center text-neutral-500">Loading...</div>
        ) : (
          <>
            <div className="border-2 border-dashed rounded-lg p-4 text-center">
              <input
                type="file"
                accept=".pdf"
                onChange={handlePdfUpload}
                className="hidden"
                id="slideshow-upload"
                disabled={isUploading}
              />
              <label 
                htmlFor="slideshow-upload" 
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8 text-neutral-400" />
                <span className="text-sm font-medium">
                  {isUploading ? 'Uploading...' : 'Upload PDF slideshow'}
                </span>
                <span className="text-xs text-neutral-500">
                  This PDF will be viewable via "More information" link on the About page
                </span>
              </label>
            </div>
            
            {slideshowData?.hasSlideshow && (
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-800">{slideshowData.fileName}</p>
                    <p className="text-xs text-green-600">Currently active slideshow</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open('/api/content/slideshow/view', '_blank')}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteMutation.mutate()}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<AdminUser | null>(null);
  const [editRole, setEditRole] = useState("");
  const [editUserTypes, setEditUserTypes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const isAdmin = user?.role === 'admin' || user?.role === 'moderator';

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    enabled: isAuthenticated && isAdmin
  });

  const { data: dbStatus, isLoading: dbLoading, refetch: refetchDb } = useQuery<DbStatus>({
    queryKey: ['/api/admin/db-status'],
    enabled: isAuthenticated && isAdmin
  });

  const { data: users = [], isLoading: usersLoading, refetch: refetchUsers } = useQuery<AdminUser[]>({
    queryKey: ['/api/admin/users'],
    enabled: isAuthenticated && isAdmin
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<AdminUser> }) => {
      return await apiRequest('PATCH', `/api/admin/users/${id}`, updates);
    },
    onSuccess: () => {
      toast({ title: "User updated successfully" });
      setEditingUser(null);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to update user", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/admin/users/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "User deleted successfully" });
      setDeleteConfirmUser(null);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to delete user", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Tier settings state and queries
  const [editingTier, setEditingTier] = useState<TierSettings | null>(null);
  const [tierPrice, setTierPrice] = useState("");
  const [tierPublicLimit, setTierPublicLimit] = useState("");
  const [tierTotalLimit, setTierTotalLimit] = useState("");
  const [tierFeaturedLimit, setTierFeaturedLimit] = useState("");
  const [tierCouponCode, setTierCouponCode] = useState("");

  const { data: tierSettings = [], isLoading: tierSettingsLoading, refetch: refetchTierSettings } = useQuery<TierSettings[]>({
    queryKey: ['/api/admin/tier-settings'],
    enabled: isAuthenticated && isAdmin
  });

  const updateTierMutation = useMutation({
    mutationFn: async ({ tierKey, updates }: { tierKey: string; updates: Partial<TierSettings> }) => {
      return await apiRequest('PATCH', `/api/admin/tier-settings/${tierKey}`, updates);
    },
    onSuccess: () => {
      toast({ title: "Tier settings updated successfully" });
      setEditingTier(null);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tier-settings'] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to update tier settings", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const initializeTiersMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/admin/tier-settings/initialize', {});
    },
    onSuccess: () => {
      toast({ title: "Tier settings initialized successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tier-settings'] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to initialize tier settings", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const handleEditTier = (tier: TierSettings) => {
    setEditingTier(tier);
    setTierPrice(tier.price);
    setTierPublicLimit(tier.publicArtworkLimit.toString());
    setTierTotalLimit(tier.totalArtworkLimit.toString());
    setTierFeaturedLimit((tier.featuredArtworkLimit || 0).toString());
    setTierCouponCode(tier.couponCode || "");
  };

  // Music settings state and queries
  const [musicFile, setMusicFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { data: musicSettings, isLoading: musicLoading, refetch: refetchMusic } = useQuery<MusicSettings | null>({
    queryKey: ['/api/admin/music'],
    enabled: isAuthenticated && isAdmin
  });

  const uploadMusicMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/admin/music/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Upload failed');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Music uploaded successfully" });
      setMusicFile(null);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/music'] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to upload music", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const toggleMusicMutation = useMutation({
    mutationFn: async (isEnabled: boolean) => {
      return await apiRequest('PATCH', '/api/admin/music/toggle', { isEnabled });
    },
    onSuccess: () => {
      toast({ title: "Music settings updated" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/music'] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to update music settings", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const deleteMusicMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', '/api/admin/music', {});
    },
    onSuccess: () => {
      toast({ title: "Music deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/music'] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to delete music", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Moderation Queue
  const { data: moderationQueue = [], isLoading: moderationLoading, refetch: refetchModeration } = useQuery<ModerationItem[]>({
    queryKey: ['/api/admin/moderation-queue'],
    enabled: isAuthenticated && isAdmin
  });

  const { data: moderationCount } = useQuery<{ count: number }>({
    queryKey: ['/api/admin/moderation-queue/count'],
    enabled: isAuthenticated && isAdmin,
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  const moderationActionMutation = useMutation({
    mutationFn: async ({ itemId, action, notes }: { itemId: string; action: string; notes?: string }) => {
      return await apiRequest('PATCH', `/api/admin/moderation/${itemId}`, { action, notes });
    },
    onSuccess: (_, variables) => {
      toast({ title: `Content ${variables.action}d successfully` });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/moderation-queue'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/moderation-queue/count'] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to update moderation status", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const handleMusicUpload = async () => {
    if (!musicFile) return;
    setIsUploading(true);
    try {
      await uploadMusicMutation.mutateAsync(musicFile);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveTier = () => {
    if (!editingTier) return;
    updateTierMutation.mutate({
      tierKey: editingTier.tierKey,
      updates: {
        price: tierPrice,
        publicArtworkLimit: parseInt(tierPublicLimit) || 0,
        totalArtworkLimit: parseInt(tierTotalLimit) || 0,
        featuredArtworkLimit: parseInt(tierFeaturedLimit) || 0,
        couponCode: tierCouponCode || null
      }
    });
  };

  const handleEditUser = (adminUser: AdminUser) => {
    setEditingUser(adminUser);
    setEditRole(adminUser.role);
    setEditUserTypes(adminUser.userTypes || []);
  };

  const handleSaveUser = () => {
    if (!editingUser) return;
    updateUserMutation.mutate({
      id: editingUser.id,
      updates: {
        role: editRole,
        userTypes: editUserTypes
      }
    });
  };

  const toggleUserType = (type: string) => {
    setEditUserTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.lastName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-16">
          <Card>
            <CardContent className="p-8 text-center">
              <Shield className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
              <p className="text-gray-600">Please log in to access the admin dashboard.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-16">
          <Card>
            <CardContent className="p-8 text-center">
              <Shield className="mx-auto h-16 w-16 text-red-400 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Insufficient Permissions</h2>
              <p className="text-gray-600">You need admin permissions to access this dashboard.</p>
              <p className="text-sm text-gray-500 mt-2">Current role: {user?.role || 'user'}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-600" />
              Admin Dashboard
            </h1>
            <p className="text-gray-600 mt-2">Manage users, monitor stats, and control platform settings</p>
          </div>
          <Badge className="bg-green-500 text-white px-3 py-1">
            <Crown className="w-4 h-4 mr-1" />
            {user?.role?.toUpperCase()}
          </Badge>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="overview" className="flex items-center gap-2" data-testid="tab-overview">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="moderation" className="flex items-center gap-2 relative" data-testid="tab-moderation">
              <Shield className="h-4 w-4" />
              Moderation
              {(moderationCount?.count ?? 0) > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 min-w-5 flex items-center justify-center text-xs">
                  {moderationCount?.count}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2" data-testid="tab-users">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="tiers" className="flex items-center gap-2" data-testid="tab-tiers">
              <Settings className="h-4 w-4" />
              Tiers
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2" data-testid="tab-content">
              <FileText className="h-4 w-4" />
              Content
            </TabsTrigger>
            <TabsTrigger value="music" className="flex items-center gap-2" data-testid="tab-music">
              <Music className="h-4 w-4" />
              Music
            </TabsTrigger>
            <TabsTrigger value="database" className="flex items-center gap-2" data-testid="tab-database">
              <Database className="h-4 w-4" />
              Database
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="flex justify-end">
              <Button onClick={() => { refetchStats(); refetchDb(); }} variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh Stats
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card data-testid="stat-users">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-5 w-5 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {statsLoading ? "..." : stats?.users || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Registered accounts</p>
                </CardContent>
              </Card>

              <Card data-testid="stat-portfolios">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Portfolios</CardTitle>
                  <FileText className="h-5 w-5 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {statsLoading ? "..." : stats?.portfolios || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Active portfolios</p>
                </CardContent>
              </Card>

              <Card data-testid="stat-files">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Artwork Files</CardTitle>
                  <Image className="h-5 w-5 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {statsLoading ? "..." : stats?.files || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Uploaded artwork</p>
                </CardContent>
              </Card>

              <Card data-testid="stat-jobs">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Job Postings</CardTitle>
                  <Briefcase className="h-5 w-5 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {statsLoading ? "..." : stats?.jobs || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Active job listings</p>
                </CardContent>
              </Card>

              <Card data-testid="stat-commissions">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Commissions</CardTitle>
                  <FileText className="h-5 w-5 text-pink-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {statsLoading ? "..." : stats?.commissions || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Commission requests</p>
                </CardContent>
              </Card>

              <Card data-testid="stat-forum">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Forum Posts</CardTitle>
                  <MessageSquare className="h-5 w-5 text-teal-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {statsLoading ? "..." : stats?.forumPosts || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Community discussions</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Moderation Queue Tab */}
          <TabsContent value="moderation" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Content Moderation Queue
                    </CardTitle>
                    <CardDescription>Review flagged content before it becomes public</CardDescription>
                  </div>
                  <Button onClick={() => refetchModeration()} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {moderationLoading ? (
                  <div className="text-center py-8">Loading moderation queue...</div>
                ) : moderationQueue.filter(item => item.status === 'pending').length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <p className="text-lg font-medium">All Clear!</p>
                    <p className="text-sm">No content pending review</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {moderationQueue.filter(item => item.status === 'pending').map((item) => (
                      <Card key={item.id} className="border-2 border-yellow-200 bg-yellow-50/50">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            {/* Content Preview */}
                            <div className="flex-shrink-0">
                              {item.contentDetails?.fileType?.startsWith('image/') && item.contentDetails.fileUrl ? (
                                <img 
                                  src={`/api/files/portfolio/${item.contentId}`}
                                  alt="Flagged content"
                                  className="w-24 h-24 object-cover rounded-lg border"
                                />
                              ) : (
                                <div className="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                                  <Image className="w-8 h-8 text-gray-400" />
                                </div>
                              )}
                            </div>
                            
                            {/* Content Info */}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold">{item.contentDetails?.title || 'Unknown Content'}</h4>
                                <Badge variant="outline" className="text-xs">
                                  {item.contentType.replace('_', ' ')}
                                </Badge>
                              </div>
                              
                              <div className="space-y-1 text-sm text-gray-600">
                                <p><span className="font-medium">Violation Type:</span> {item.violationType || 'Not specified'}</p>
                                <p><span className="font-medium">AI Confidence:</span> {item.aiConfidence ? `${(parseFloat(item.aiConfidence) * 100).toFixed(0)}%` : 'N/A'}</p>
                                <p><span className="font-medium">Submitted:</span> {new Date(item.createdAt).toLocaleString()}</p>
                              </div>
                            </div>
                            
                            {/* Actions */}
                            <div className="flex flex-col gap-2">
                              <Button
                                size="sm"
                                variant="default"
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => moderationActionMutation.mutate({ itemId: item.id, action: 'approve' })}
                                disabled={moderationActionMutation.isPending}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => moderationActionMutation.mutate({ itemId: item.id, action: 'reject' })}
                                disabled={moderationActionMutation.isPending}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject & Delete
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                {/* Resolved Items Section */}
                {moderationQueue.filter(item => item.status !== 'pending').length > 0 && (
                  <div className="mt-8">
                    <h4 className="font-medium text-gray-700 mb-3">Recently Resolved</h4>
                    <div className="space-y-2">
                      {moderationQueue.filter(item => item.status !== 'pending').slice(0, 5).map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Badge variant={item.status === 'approved' ? 'default' : 'destructive'}>
                              {item.status}
                            </Badge>
                            <span className="text-sm">{item.contentDetails?.title || item.contentId}</span>
                          </div>
                          <span className="text-xs text-gray-500">
                            {item.resolvedAt ? new Date(item.resolvedAt).toLocaleString() : 'N/A'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>View, edit, and manage all user accounts</CardDescription>
                  </div>
                  <Button onClick={() => refetchUsers()} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Input
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="max-w-sm"
                    data-testid="search-users"
                  />
                </div>

                {usersLoading ? (
                  <div className="text-center py-8">Loading users...</div>
                ) : filteredUsers.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No users found</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3 font-medium">User</th>
                          <th className="text-left p-3 font-medium">Email</th>
                          <th className="text-left p-3 font-medium">Role</th>
                          <th className="text-left p-3 font-medium">Types</th>
                          <th className="text-left p-3 font-medium">Status</th>
                          <th className="text-left p-3 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((adminUser) => (
                          <tr key={adminUser.id} className="border-b hover:bg-gray-50" data-testid={`user-row-${adminUser.id}`}>
                            <td className="p-3">
                              <div className="font-medium">{adminUser.firstName} {adminUser.lastName}</div>
                              <div className="text-xs text-gray-500">{adminUser.id.substring(0, 8)}...</div>
                            </td>
                            <td className="p-3 text-sm">{adminUser.email}</td>
                            <td className="p-3">
                              <Badge className={adminUser.role === 'admin' ? 'bg-red-500' : adminUser.role === 'moderator' ? 'bg-orange-500' : 'bg-gray-500'}>
                                {adminUser.role}
                              </Badge>
                            </td>
                            <td className="p-3">
                              <div className="flex flex-wrap gap-1">
                                {adminUser.userTypes?.map(type => (
                                  <Badge key={type} variant="outline" className="text-xs">{type}</Badge>
                                ))}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                {adminUser.isVerified ? (
                                  <CheckCircle className="w-4 h-4 text-green-500" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-red-500" />
                                )}
                                <span className="text-xs">{adminUser.isVerified ? 'Verified' : 'Unverified'}</span>
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleEditUser(adminUser)}
                                  data-testid={`edit-user-${adminUser.id}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => setDeleteConfirmUser(adminUser)}
                                  disabled={adminUser.id === user?.id}
                                  data-testid={`delete-user-${adminUser.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tier Settings Tab */}
          <TabsContent value="tiers" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Subscription Tier Settings</CardTitle>
                    <CardDescription>Configure pricing and limits for each subscription tier</CardDescription>
                  </div>
                  <Button onClick={() => refetchTierSettings()} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {tierSettingsLoading ? (
                  <div className="text-center py-8 text-gray-500">Loading tier settings...</div>
                ) : tierSettings.length === 0 ? (
                  <div className="text-center py-8 space-y-4">
                    <p className="text-gray-500">No tier settings found in the database.</p>
                    <Button 
                      onClick={() => initializeTiersMutation.mutate()}
                      disabled={initializeTiersMutation.isPending}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      {initializeTiersMutation.isPending ? 'Initializing...' : 'Initialize Default Tier Settings'}
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {tierSettings.map((tier) => (
                      <Card key={tier.tierKey} className="border-2">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <DollarSign className="h-5 w-5 text-green-600" />
                            {tier.name}
                          </CardTitle>
                          <Badge variant="outline">{tier.tierKey}</Badge>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Price:</span>
                              <span className="font-semibold">${tier.price}/month</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Public Artworks:</span>
                              <span className="font-semibold">{tier.publicArtworkLimit === 0 ? 'Unlimited' : tier.publicArtworkLimit}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Total Artworks:</span>
                              <span className="font-semibold">{tier.totalArtworkLimit === 0 ? 'Unlimited' : tier.totalArtworkLimit}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Featured Artworks:</span>
                              <span className="font-semibold">{tier.featuredArtworkLimit || 0}</span>
                            </div>
                            {tier.couponCode && (
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Coupon Code:</span>
                                <span className="font-semibold text-purple-600">{tier.couponCode}</span>
                              </div>
                            )}
                          </div>
                          <Button 
                            onClick={() => handleEditTier(tier)}
                            variant="outline"
                            className="w-full mt-2"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Settings
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Management Tab */}
          <TabsContent value="content" className="space-y-4">
            <ContentManagementSection />
            <SlideshowManagementSection />
          </TabsContent>

          {/* Music Settings Tab */}
          <TabsContent value="music" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Background Music</CardTitle>
                    <CardDescription>Upload and manage background music for the website</CardDescription>
                  </div>
                  <Button onClick={() => refetchMusic()} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {musicLoading ? (
                  <div className="text-center py-8">Loading music settings...</div>
                ) : (
                  <>
                    {/* Current Music Status */}
                    {musicSettings?.fileUrl ? (
                      <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Music className="w-8 h-8 text-purple-600" />
                            <div>
                              <p className="font-medium">{musicSettings.fileName}</p>
                              <p className="text-sm text-gray-500">
                                Status: {musicSettings.isEnabled ? (
                                  <span className="text-green-600">Enabled</span>
                                ) : (
                                  <span className="text-red-600">Disabled</span>
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toggleMusicMutation.mutate(!musicSettings.isEnabled)}
                              disabled={toggleMusicMutation.isPending}
                            >
                              {musicSettings.isEnabled ? (
                                <>
                                  <VolumeX className="w-4 h-4 mr-2" />
                                  Disable
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-4 h-4 mr-2" />
                                  Enable
                                </>
                              )}
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => deleteMusicMutation.mutate()}
                              disabled={deleteMusicMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Music className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No background music uploaded</p>
                      </div>
                    )}

                    {/* Upload New Music */}
                    <div className="border-t pt-6">
                      <h4 className="font-medium mb-4">Upload New Music</h4>
                      <div className="space-y-4">
                        <div className="flex items-center gap-4">
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={(e) => setMusicFile(e.target.files?.[0] || null)}
                            className="flex-1 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                          />
                        </div>
                        {musicFile && (
                          <div className="flex items-center justify-between bg-purple-50 rounded-lg p-3">
                            <div className="flex items-center gap-2">
                              <Music className="w-5 h-5 text-purple-600" />
                              <span className="text-sm font-medium">{musicFile.name}</span>
                              <span className="text-xs text-gray-500">
                                ({(musicFile.size / 1024 / 1024).toFixed(2)} MB)
                              </span>
                            </div>
                            <Button
                              onClick={handleMusicUpload}
                              disabled={isUploading}
                              className="bg-purple-600 hover:bg-purple-700"
                            >
                              <Upload className="w-4 h-4 mr-2" />
                              {isUploading ? 'Uploading...' : 'Upload'}
                            </Button>
                          </div>
                        )}
                        <p className="text-xs text-gray-500">
                          Supported formats: MP3, WAV, OGG, AAC. Max file size: 50MB
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Database Status Tab */}
          <TabsContent value="database" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Database Status</CardTitle>
                    <CardDescription>Monitor database health and table statistics</CardDescription>
                  </div>
                  <Button onClick={() => refetchDb()} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {dbLoading ? (
                  <div className="text-center py-8">Checking database status...</div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                      <div className={`w-4 h-4 rounded-full ${dbStatus?.connected ? 'bg-green-500' : 'bg-red-500'}`} />
                      <div>
                        <div className="font-medium">
                          Status: {dbStatus?.status === 'healthy' ? 'Healthy' : 'Error'}
                        </div>
                        <div className="text-sm text-gray-500">
                          Last checked: {dbStatus?.lastChecked ? new Date(dbStatus.lastChecked).toLocaleString() : 'N/A'}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-3">Table Row Counts</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {dbStatus?.tables && Object.entries(dbStatus.tables).map(([table, count]) => (
                          <div key={table} className="p-3 bg-gray-50 rounded-lg">
                            <div className="text-sm text-gray-500 capitalize">{table.replace(/([A-Z])/g, ' $1').trim()}</div>
                            <div className="text-2xl font-bold">{count}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit User Dialog */}
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User: {editingUser?.firstName} {editingUser?.lastName}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Role</label>
                <Select value={editRole} onValueChange={setEditRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="moderator">Moderator</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">User Types</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {['artist', 'client', 'employer', 'admin'].map(type => (
                    <Button
                      key={type}
                      type="button"
                      size="sm"
                      variant={editUserTypes.includes(type) ? 'default' : 'outline'}
                      onClick={() => toggleUserType(type)}
                    >
                      {type}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingUser(null)}>Cancel</Button>
              <Button onClick={handleSaveUser} disabled={updateUserMutation.isPending}>
                {updateUserMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!deleteConfirmUser} onOpenChange={() => setDeleteConfirmUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Delete</DialogTitle>
            </DialogHeader>
            <p className="py-4">
              Are you sure you want to delete user <strong>{deleteConfirmUser?.email}</strong>? 
              This action cannot be undone.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteConfirmUser(null)}>Cancel</Button>
              <Button 
                variant="destructive" 
                onClick={() => deleteConfirmUser && deleteUserMutation.mutate(deleteConfirmUser.id)}
                disabled={deleteUserMutation.isPending}
              >
                {deleteUserMutation.isPending ? 'Deleting...' : 'Delete User'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Tier Settings Dialog */}
        <Dialog open={!!editingTier} onOpenChange={() => setEditingTier(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit {editingTier?.name} Tier Settings</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Monthly Price ($)</label>
                <Input 
                  type="number"
                  step="0.01"
                  value={tierPrice}
                  onChange={(e) => setTierPrice(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Public Artwork Limit</label>
                <Input 
                  type="number"
                  value={tierPublicLimit}
                  onChange={(e) => setTierPublicLimit(e.target.value)}
                  placeholder="0 = unlimited"
                />
                <p className="text-xs text-gray-500">Set to 0 for unlimited</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Total Artwork Limit</label>
                <Input 
                  type="number"
                  value={tierTotalLimit}
                  onChange={(e) => setTierTotalLimit(e.target.value)}
                  placeholder="0 = unlimited"
                />
                <p className="text-xs text-gray-500">Set to 0 for unlimited</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Featured Artwork Limit</label>
                <Input 
                  type="number"
                  value={tierFeaturedLimit}
                  onChange={(e) => setTierFeaturedLimit(e.target.value)}
                  placeholder="0"
                />
                <p className="text-xs text-gray-500">Number of artworks that can be featured on landing page</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Coupon Code (Optional)</label>
                <Input 
                  type="text"
                  value={tierCouponCode}
                  onChange={(e) => setTierCouponCode(e.target.value)}
                  placeholder="Enter coupon code for free upgrade"
                />
                <p className="text-xs text-gray-500">Users with this code can upgrade to this tier for free</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingTier(null)}>Cancel</Button>
              <Button onClick={handleSaveTier} disabled={updateTierMutation.isPending}>
                <Save className="w-4 h-4 mr-2" />
                {updateTierMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <AIAssistant />
    </div>
  );
}
