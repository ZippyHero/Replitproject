import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Shield, Users, FileText, AlertTriangle, Ban, CheckCircle, Settings } from "lucide-react";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";

interface ModerationItem {
  id: string;
  contentType: string;
  contentId: string;
  reportedBy?: string;
  status: string;
  violationType?: string;
  aiConfidence?: string;
  createdAt: string;
}

interface UserViolation {
  id: string;
  userId: string;
  violationType: string;
  severity: string;
  description: string;
  actionTaken?: string;
  createdAt: string;
}

interface SiteContentItem {
  id: string;
  key: string;
  title: string;
  content: string;
  isPublished: boolean;
  lastEditedBy: string;
  updatedAt: string;
}

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [moderationQueue, setModerationQueue] = useState<ModerationItem[]>([]);
  const [userViolations, setUserViolations] = useState<UserViolation[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContent, setSelectedContent] = useState<SiteContentItem | null>(null);
  const [editingContent, setEditingContent] = useState("");

  // Check if user has admin permissions
  const isAdmin = user?.role === 'admin' || user?.role === 'moderator';

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) return;
    
    fetchAdminData();
  }, [isAuthenticated, isAdmin]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      
      const [moderationRes, violationsRes, contentRes] = await Promise.all([
        fetch('/api/admin/moderation-queue'),
        fetch('/api/admin/user-violations'),
        fetch('/api/admin/site-content')
      ]);

      if (moderationRes.ok) {
        const modData = await moderationRes.json();
        setModerationQueue(modData);
      }

      if (violationsRes.ok) {
        const violData = await violationsRes.json();
        setUserViolations(violData);
      }

      if (contentRes.ok) {
        const contentData = await contentRes.json();
        setSiteContent(contentData);
      }
    } catch (error) {
      // Log error for development debugging
      if (process.env.NODE_ENV === 'development') {
        console.error('Error fetching admin data:', error);
      }
      toast({
        title: "Error",
        description: "Failed to load admin data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleModerationAction = async (itemId: string, action: 'approve' | 'reject', notes?: string) => {
    try {
      const response = await fetch(`/api/admin/moderation/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, notes })
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `Content ${action}d successfully`
        });
        fetchAdminData();
      } else {
        throw new Error('Failed to update moderation status');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update moderation status",
        variant: "destructive"
      });
    }
  };

  const handleUserAction = async (userId: string, action: 'warn' | 'suspend' | 'ban', reason: string) => {
    try {
      const response = await fetch('/api/admin/user-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, action, reason })
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `User ${action} applied successfully`
        });
        fetchAdminData();
      } else {
        throw new Error('Failed to apply user action');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to apply user action",
        variant: "destructive"
      });
    }
  };

  const handleContentUpdate = async () => {
    if (!selectedContent) return;

    try {
      const response = await fetch(`/api/admin/site-content/${selectedContent.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editingContent })
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Content updated successfully"
        });
        setSelectedContent(null);
        setEditingContent("");
        fetchAdminData();
      } else {
        throw new Error('Failed to update content');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update content",
        variant: "destructive"
      });
    }
  };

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
              <p className="text-gray-600">You need admin or moderator permissions to access this dashboard.</p>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Shield className="h-8 w-8 text-blue-600" />
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Manage users, content, and platform safety</p>
        </div>

        <Tabs defaultValue="moderation" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="moderation" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Moderation Queue
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              User Management
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Site Content
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="moderation" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Content Moderation Queue</CardTitle>
                <CardDescription>
                  Review flagged content and take appropriate actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading moderation queue...</div>
                ) : moderationQueue.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="mx-auto h-12 w-12 mb-4" />
                    No items in moderation queue
                  </div>
                ) : (
                  <div className="space-y-4">
                    {moderationQueue.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <Badge variant="outline" className="mb-2">
                              {item.contentType}
                            </Badge>
                            {item.violationType && (
                              <Badge variant="destructive" className="ml-2">
                                {item.violationType}
                              </Badge>
                            )}
                            <p className="text-sm text-gray-600">
                              Content ID: {item.contentId}
                            </p>
                            {item.aiConfidence && (
                              <p className="text-sm text-gray-600">
                                AI Confidence: {item.aiConfidence}
                              </p>
                            )}
                          </div>
                          <Badge variant={item.status === 'pending' ? 'destructive' : 'default'}>
                            {item.status}
                          </Badge>
                        </div>
                        
                        {item.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleModerationAction(item.id, 'approve')}
                            >
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleModerationAction(item.id, 'reject')}
                            >
                              Reject & Remove
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>User Violations & Actions</CardTitle>
                <CardDescription>
                  Track user violations and enforcement actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading user violations...</div>
                ) : userViolations.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No user violations recorded
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userViolations.map((violation) => (
                      <div key={violation.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex justify-between items-start">
                          <div>
                            <Badge variant="destructive" className="mb-2">
                              {violation.severity}
                            </Badge>
                            <p className="font-medium">{violation.violationType}</p>
                            <p className="text-sm text-gray-600 mt-1">
                              {violation.description}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              User: {violation.userId} • {new Date(violation.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="outline">
                            {violation.actionTaken || 'No action'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Site Content Management</CardTitle>
                <CardDescription>
                  Edit website content, rules, and announcements
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading site content...</div>
                ) : (
                  <div className="space-y-4">
                    {siteContent.map((content) => (
                      <div key={content.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-medium">{content.title}</h3>
                            <p className="text-sm text-gray-600">Key: {content.key}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              Last edited: {new Date(content.updatedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant={content.isPublished ? 'default' : 'destructive'}>
                              {content.isPublished ? 'Published' : 'Draft'}
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedContent(content);
                                setEditingContent(content.content);
                              }}
                            >
                              Edit
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedContent && (
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle>Edit: {selectedContent.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="content-editor">Content</Label>
                        <Textarea
                          id="content-editor"
                          value={editingContent}
                          onChange={(e) => setEditingContent(e.target.value)}
                          rows={10}
                          className="mt-1"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleContentUpdate}>
                          Save Changes
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => {
                            setSelectedContent(null);
                            setEditingContent("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Platform Settings</CardTitle>
                <CardDescription>
                  Configure platform-wide settings and policies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-3">Content Moderation</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded">
                        <span>AI Content Detection</span>
                        <Badge variant="default">Enabled</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded">
                        <span>Human Review Required</span>
                        <Badge variant="default">Enabled</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded">
                        <span>Auto-ban Severe Violations</span>
                        <Badge variant="destructive">Enabled</Badge>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-3">User Verification</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded">
                        <span>Human Artist Verification</span>
                        <Badge variant="default">Required</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded">
                        <span>Email Verification</span>
                        <Badge variant="default">Required</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <AIAssistant />
    </div>
  );
}