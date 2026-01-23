import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Helmet } from "react-helmet-async";
import {
  Bell,
  Mail,
  Briefcase,
  MessageSquare,
  FileText,
  MessageCircle,
  Megaphone,
  ArrowLeft,
  Loader2,
  Save,
} from "lucide-react";

interface NotificationPreferences {
  id: string;
  userId: string;
  jobAlerts: boolean;
  jobAlertCategories: string[];
  jobAlertFrequency: string;
  newMessages: boolean;
  messageDigest: boolean;
  applicationUpdates: boolean;
  commissionUpdates: boolean;
  platformNews: boolean;
  weeklyDigest: boolean;
  marketingEmails: boolean;
  forumReplies: boolean;
  emailsEnabled: boolean;
}

export default function NotificationSettings() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: preferences, isLoading: prefsLoading } = useQuery<NotificationPreferences>({
    queryKey: ["/api/notification-preferences"],
    enabled: !!user,
  });

  const updateMutation = useMutation({
    mutationFn: async (updates: Partial<NotificationPreferences>) => {
      const response = await apiRequest("PUT", "/api/notification-preferences", updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notification-preferences"] });
      toast({
        title: "Settings saved",
        description: "Your notification preferences have been updated.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Session expired",
          description: "Please log in again.",
          variant: "destructive",
        });
        setLocation("/signin");
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save notification preferences.",
        variant: "destructive",
      });
    },
  });

  const handleToggle = (key: keyof NotificationPreferences, value: boolean) => {
    updateMutation.mutate({ [key]: value });
  };

  const handleFrequencyChange = (value: string) => {
    updateMutation.mutate({ jobAlertFrequency: value });
  };

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/signin");
    }
  }, [authLoading, user, setLocation]);

  if (authLoading || prefsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Navigation />
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const prefs = preferences || {
    jobAlerts: true,
    jobAlertFrequency: "instant",
    newMessages: true,
    messageDigest: false,
    applicationUpdates: true,
    commissionUpdates: true,
    platformNews: true,
    weeklyDigest: false,
    marketingEmails: false,
    forumReplies: true,
    emailsEnabled: true,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Helmet>
        <title>Notification Settings | ArtConnect</title>
        <meta name="description" content="Customize your email notification preferences for job alerts, messages, and platform updates." />
      </Helmet>
      <Navigation />
      <AIAssistant />

      <main className="max-w-3xl mx-auto py-8 px-4">
        <Button
          variant="ghost"
          onClick={() => setLocation("/home")}
          className="mb-6 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Bell className="w-8 h-8 text-emerald-500" />
            Notification Settings
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Manage how and when you receive email notifications from ArtConnect.
          </p>
        </div>

        <Card className="mb-6 border-2 border-emerald-500/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-emerald-500" />
                <div>
                  <CardTitle className="text-lg">Email Notifications</CardTitle>
                  <CardDescription>Master toggle for all email notifications</CardDescription>
                </div>
              </div>
              <Switch
                checked={prefs.emailsEnabled}
                onCheckedChange={(checked) => handleToggle("emailsEnabled", checked)}
                disabled={updateMutation.isPending}
              />
            </div>
          </CardHeader>
        </Card>

        {prefs.emailsEnabled && (
          <>
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-purple-500" />
                  <div>
                    <CardTitle className="text-lg">Job Alerts</CardTitle>
                    <CardDescription>Get notified about new job opportunities</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="jobAlerts" className="flex-1">
                    Receive job alert emails
                  </Label>
                  <Switch
                    id="jobAlerts"
                    checked={prefs.jobAlerts}
                    onCheckedChange={(checked) => handleToggle("jobAlerts", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
                
                {prefs.jobAlerts && (
                  <div className="flex items-center justify-between pt-2 border-t">
                    <Label htmlFor="jobFrequency" className="flex-1">
                      Alert frequency
                    </Label>
                    <Select
                      value={prefs.jobAlertFrequency}
                      onValueChange={handleFrequencyChange}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="instant">Instant</SelectItem>
                        <SelectItem value="daily">Daily digest</SelectItem>
                        <SelectItem value="weekly">Weekly digest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-blue-500" />
                  <div>
                    <CardTitle className="text-lg">Messages</CardTitle>
                    <CardDescription>Notifications about new messages</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="newMessages" className="flex-1">
                    Notify me of new messages
                  </Label>
                  <Switch
                    id="newMessages"
                    checked={prefs.newMessages}
                    onCheckedChange={(checked) => handleToggle("newMessages", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex-1">
                    <Label htmlFor="messageDigest">Daily message digest</Label>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Receive one summary email instead of instant notifications
                    </p>
                  </div>
                  <Switch
                    id="messageDigest"
                    checked={prefs.messageDigest}
                    onCheckedChange={(checked) => handleToggle("messageDigest", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-orange-500" />
                  <div>
                    <CardTitle className="text-lg">Applications & Commissions</CardTitle>
                    <CardDescription>Updates about your job applications and commissions</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="applicationUpdates" className="flex-1">
                    Application status updates
                  </Label>
                  <Switch
                    id="applicationUpdates"
                    checked={prefs.applicationUpdates}
                    onCheckedChange={(checked) => handleToggle("applicationUpdates", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <Label htmlFor="commissionUpdates" className="flex-1">
                    Commission updates
                  </Label>
                  <Switch
                    id="commissionUpdates"
                    checked={prefs.commissionUpdates}
                    onCheckedChange={(checked) => handleToggle("commissionUpdates", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5 text-teal-500" />
                  <div>
                    <CardTitle className="text-lg">Forum</CardTitle>
                    <CardDescription>Notifications about forum activity</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <Label htmlFor="forumReplies">Forum replies</Label>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Get notified when someone replies to your posts
                    </p>
                  </div>
                  <Switch
                    id="forumReplies"
                    checked={prefs.forumReplies}
                    onCheckedChange={(checked) => handleToggle("forumReplies", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Megaphone className="w-5 h-5 text-rose-500" />
                  <div>
                    <CardTitle className="text-lg">Platform Updates</CardTitle>
                    <CardDescription>News and updates from ArtConnect</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="platformNews" className="flex-1">
                    Platform news and announcements
                  </Label>
                  <Switch
                    id="platformNews"
                    checked={prefs.platformNews}
                    onCheckedChange={(checked) => handleToggle("platformNews", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex-1">
                    <Label htmlFor="weeklyDigest">Weekly digest</Label>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      A summary of top opportunities and platform highlights
                    </p>
                  </div>
                  <Switch
                    id="weeklyDigest"
                    checked={prefs.weeklyDigest}
                    onCheckedChange={(checked) => handleToggle("weeklyDigest", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex-1">
                    <Label htmlFor="marketingEmails">Marketing emails</Label>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Special offers and promotional content
                    </p>
                  </div>
                  <Switch
                    id="marketingEmails"
                    checked={prefs.marketingEmails}
                    onCheckedChange={(checked) => handleToggle("marketingEmails", checked)}
                    disabled={updateMutation.isPending}
                  />
                </div>
              </CardContent>
            </Card>
          </>
        )}

        <div className="text-center text-sm text-slate-500 dark:text-slate-400 mt-8">
          <p>
            You can also unsubscribe from all emails by clicking the unsubscribe link in any email.
          </p>
        </div>
      </main>
    </div>
  );
}
