import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Trash2, Eye, Users, Calendar, AlertTriangle, RefreshCw, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

interface UnverifiedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  daysSinceCreated: number;
}

export default function AdminCleanup() {
  const { isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [olderThanDays, setOlderThanDays] = useState(7);
  const [unverifiedUsers, setUnverifiedUsers] = useState<UnverifiedUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/signin");
      return;
    }
    if (user && user.role !== 'admin') {
      navigate("/");
      return;
    }
  }, [isAuthenticated, user, navigate]);

  const fetchUnverifiedUsers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/unverified-users?olderThanDays=${olderThanDays}`);
      if (response.ok) {
        const result = await response.json();
        setUnverifiedUsers(result.users);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch unverified users",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Network Error",
        description: "Please check your connection and try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const cleanupUnverifiedUsers = async () => {
    if (!confirm(`Are you sure you want to delete ${unverifiedUsers.length} unverified users older than ${olderThanDays} days? This action cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/cleanup/unverified-users?olderThanDays=${olderThanDays}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Cleanup Successful",
          description: result.message,
        });
        // Refresh the list
        fetchUnverifiedUsers();
      } else {
        const error = await response.json();
        toast({
          title: "Cleanup Failed",
          description: error.message || "Failed to cleanup users",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Network Error",
        description: "Please check your connection and try again",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchUnverifiedUsers();
    }
  }, [olderThanDays, isAuthenticated, user]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8 pt-24">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <Card className="border-red-200">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-red-800">User Cleanup Management</CardTitle>
                  <CardDescription>
                    Manage and remove unverified user accounts to keep the database clean
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>Cleanup Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <Label htmlFor="days">Delete users older than (days):</Label>
                  <Input
                    id="days"
                    type="number"
                    min="1"
                    max="365"
                    value={olderThanDays}
                    onChange={(e) => setOlderThanDays(Number(e.target.value))}
                    className="w-32"
                  />
                </div>
                <Button
                  onClick={fetchUnverifiedUsers}
                  disabled={isLoading}
                  variant="outline"
                  className="flex items-center space-x-2"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh List</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Found Users</p>
                    <p className="text-2xl font-bold text-red-600">{unverifiedUsers.length}</p>
                  </div>
                  <Users className="w-8 h-8 text-red-400" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Cutoff Days</p>
                    <p className="text-2xl font-bold text-blue-600">{olderThanDays}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-blue-400" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Status</p>
                    <p className="text-2xl font-bold text-green-600">
                      {unverifiedUsers.length === 0 ? 'Clean' : 'Needs Cleanup'}
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Users List */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center space-x-2">
                  <Eye className="w-5 h-5" />
                  <span>Unverified Users</span>
                </CardTitle>
                <CardDescription>
                  Users who haven't verified their email addresses
                </CardDescription>
              </div>
              
              {unverifiedUsers.length > 0 && (
                <Button
                  onClick={cleanupUnverifiedUsers}
                  disabled={isDeleting}
                  variant="destructive"
                  className="flex items-center space-x-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isDeleting ? 'Deleting...' : `Delete ${unverifiedUsers.length} Users`}</span>
                </Button>
              )}
            </CardHeader>
            
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">Loading unverified users...</p>
                </div>
              ) : unverifiedUsers.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-400" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">All Clean!</h3>
                  <p className="text-gray-600">
                    No unverified users found older than {olderThanDays} days.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Warning */}
                  <div className="flex items-center space-x-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                    <span className="text-sm text-orange-800">
                      These users will be permanently deleted. This action cannot be undone.
                    </span>
                  </div>
                  
                  {/* Users Table */}
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-3 border-b">
                      <div className="grid grid-cols-4 gap-4 text-sm font-medium text-gray-700">
                        <span>Name</span>
                        <span>Email</span>
                        <span>Created</span>
                        <span>Days Ago</span>
                      </div>
                    </div>
                    
                    <div className="divide-y">
                      {unverifiedUsers.map((user) => (
                        <div key={user.id} className="px-4 py-3 hover:bg-gray-50">
                          <div className="grid grid-cols-4 gap-4 text-sm">
                            <span className="font-medium">
                              {user.firstName} {user.lastName}
                            </span>
                            <span className="text-gray-600">{user.email}</span>
                            <span className="text-gray-600">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </span>
                            <Badge 
                              variant="secondary" 
                              className={`w-fit ${
                                user.daysSinceCreated > 30 ? 'bg-red-100 text-red-800' : 
                                user.daysSinceCreated > 14 ? 'bg-orange-100 text-orange-800' : 
                                'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {user.daysSinceCreated} days
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
      <AIAssistant />
    </div>
  );
}