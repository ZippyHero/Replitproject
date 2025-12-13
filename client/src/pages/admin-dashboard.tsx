import { useState } from "react";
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
  Crown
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
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview" className="flex items-center gap-2" data-testid="tab-overview">
              <BarChart3 className="h-4 w-4" />
              Overview & Stats
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2" data-testid="tab-users">
              <Users className="h-4 w-4" />
              User Management
            </TabsTrigger>
            <TabsTrigger value="database" className="flex items-center gap-2" data-testid="tab-database">
              <Database className="h-4 w-4" />
              Database Status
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
      </div>
      <AIAssistant />
    </div>
  );
}
