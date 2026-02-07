import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Settings, Lock, Shield, Eye, Trash2, AlertTriangle, CheckCircle } from "lucide-react";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";

export default function AccountSettings() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [watermarkEnabled, setWatermarkEnabled] = useState(false);
  const [watermarkText, setWatermarkText] = useState("");
  const [watermarkPosition, setWatermarkPosition] = useState("bottom-right");

  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      return await apiRequest("POST", "/api/auth/change-password", data);
    },
    onSuccess: () => {
      toast({ title: "Password changed successfully" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to change password",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const requestResetMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/auth/request-password-reset", { email: user?.email });
    },
    onSuccess: () => {
      toast({ title: "Password reset email sent", description: "Check your inbox for reset instructions." });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send reset email",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const protectionMutation = useMutation({
    mutationFn: async (data: { watermarkEnabled: boolean; watermarkText: string; watermarkPosition: string }) => {
      return await apiRequest("PATCH", "/api/users/me/protection-settings", data);
    },
    onSuccess: () => {
      toast({ title: "Protection settings saved" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save protection settings",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const { data: consents = [], isLoading: consentsLoading } = useQuery<any[]>({
    queryKey: ["/api/consent/me"],
    enabled: isAuthenticated,
  });

  const acceptConsentMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/consent", {
        policyType: "terms_of_service",
        policyVersion: "1.0",
      });
      return await apiRequest("POST", "/api/consent", {
        policyType: "privacy_policy",
        policyVersion: "1.0",
      });
    },
    onSuccess: () => {
      toast({ title: "Consent accepted", description: "You have accepted the latest terms." });
      queryClient.invalidateQueries({ queryKey: ["/api/consent/me"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to accept consent",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", "/api/auth/delete-account", {});
    },
    onSuccess: () => {
      toast({ title: "Account deleted", description: "Your account has been permanently deleted." });
      queryClient.clear();
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete account",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (!isLoading && !isAuthenticated) {
    setLocation("/signin");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({ title: "Please fill in all password fields", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "New passwords do not match", variant: "destructive" });
      return;
    }
    if (newPassword.length < 8) {
      toast({ title: "Password must be at least 8 characters", variant: "destructive" });
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  const handleSaveProtection = () => {
    protectionMutation.mutate({ watermarkEnabled, watermarkText, watermarkPosition });
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== "DELETE") {
      toast({ title: "Please type DELETE to confirm", variant: "destructive" });
      return;
    }
    deleteAccountMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Settings className="h-8 w-8 text-primary" />
            Account Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your account security, privacy, and preferences
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Password
              </CardTitle>
              <CardDescription>Change your password or request a password reset</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="link"
                  className="p-0 h-auto text-sm"
                  onClick={() => requestResetMutation.mutate()}
                  disabled={requestResetMutation.isPending}
                >
                  {requestResetMutation.isPending ? "Sending..." : "Forgot Password?"}
                </Button>
                <Button
                  onClick={handleChangePassword}
                  disabled={changePasswordMutation.isPending}
                >
                  {changePasswordMutation.isPending ? "Changing..." : "Change Password"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Protection Settings
              </CardTitle>
              <CardDescription>Configure watermark and content protection for your artwork</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="watermarkToggle">Enable Watermark</Label>
                  <p className="text-sm text-gray-500">Add a watermark to your uploaded artwork</p>
                </div>
                <Switch
                  id="watermarkToggle"
                  checked={watermarkEnabled}
                  onCheckedChange={setWatermarkEnabled}
                />
              </div>

              {watermarkEnabled && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <Label htmlFor="watermarkText">Watermark Text</Label>
                    <Input
                      id="watermarkText"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      placeholder="e.g., © Your Name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="watermarkPosition">Watermark Position</Label>
                    <Select value={watermarkPosition} onValueChange={setWatermarkPosition}>
                      <SelectTrigger id="watermarkPosition">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bottom-right">Bottom Right</SelectItem>
                        <SelectItem value="bottom-left">Bottom Left</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="top-right">Top Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="pt-2">
                <Button onClick={handleSaveProtection} disabled={protectionMutation.isPending}>
                  {protectionMutation.isPending ? "Saving..." : "Save Protection Settings"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy & Consent
              </CardTitle>
              <CardDescription>View your accepted consents and manage privacy preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {consentsLoading ? (
                <p className="text-sm text-gray-500">Loading consents...</p>
              ) : consents.length > 0 ? (
                <div className="space-y-3">
                  {consents.map((consent: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <div>
                          <p className="text-sm font-medium">{consent.type || consent.name || "Consent"}</p>
                          <p className="text-xs text-gray-500">
                            {consent.version && `Version ${consent.version} · `}
                            {consent.acceptedAt ? new Date(consent.acceptedAt).toLocaleDateString() : "Accepted"}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-green-600">Accepted</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No consents recorded yet.</p>
              )}

              <Separator />

              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Re-accept the latest Terms of Service and Privacy Policy to ensure your account stays compliant.
                </p>
                <Button
                  variant="outline"
                  onClick={() => acceptConsentMutation.mutate()}
                  disabled={acceptConsentMutation.isPending}
                >
                  {acceptConsentMutation.isPending ? "Accepting..." : "Accept Latest Terms & Privacy Policy"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-200 dark:border-red-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <Trash2 className="h-5 w-5" />
                Delete Account
              </CardTitle>
              <CardDescription>Permanently delete your account and all associated data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
                  <div className="text-sm text-red-700 dark:text-red-300 space-y-1">
                    <p className="font-semibold">Warning: This action is permanent and cannot be undone.</p>
                    <p>Deleting your account will:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Remove all your personal information</li>
                      <li>Delete your portfolio, artwork, and uploaded files</li>
                      <li>Cancel any active subscriptions</li>
                      <li>Remove all your messages and commission history</li>
                      <li>Revoke access to all services immediately</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deleteConfirm">
                  Type <span className="font-mono font-bold">DELETE</span> to confirm
                </Label>
                <Input
                  id="deleteConfirm"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Type DELETE to confirm"
                  className="max-w-xs"
                />
              </div>

              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== "DELETE" || deleteAccountMutation.isPending}
              >
                {deleteAccountMutation.isPending ? "Deleting Account..." : "Permanently Delete Account"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <AIAssistant />
    </div>
  );
}
