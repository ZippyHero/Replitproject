import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, FileText, AlertTriangle, Ban, Scale, CreditCard, 
  BarChart3, Eye, Clock, CheckCircle, XCircle, RefreshCw,
  TrendingUp, Users, Upload, MessageSquare, Briefcase
} from "lucide-react";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Helmet } from "react-helmet-async";

interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorEmail?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  ipAddress?: string;
  metadata?: Record<string, any>;
}

interface Report {
  id: string;
  reporterId: string;
  reporterEmail?: string;
  targetType: string;
  targetId: string;
  reason: string;
  description?: string;
  status: string;
  createdAt: string;
  resolvedAt?: string;
  resolutionNote?: string;
}

interface BanRecord {
  id: string;
  userId: string;
  userEmail?: string;
  reason: string;
  type: string;
  createdAt: string;
  expiresAt?: string;
  bannedBy?: string;
}

interface Appeal {
  id: string;
  banId: string;
  userId: string;
  userEmail?: string;
  statement: string;
  status: string;
  createdAt: string;
  reviewedAt?: string;
}

interface Transaction {
  id: string;
  userId: string;
  userEmail?: string;
  amount: number;
  currency: string;
  status: string;
  description?: string;
  createdAt: string;
  stripePaymentId?: string;
}

interface Refund {
  id: string;
  transactionId: string;
  amount: number;
  reason?: string;
  status: string;
  createdAt: string;
  processedBy?: string;
}

interface AnalyticsOverview {
  totalUsers: number;
  signupsThisMonth: number;
  activeUsers: number;
  totalUploads: number;
  totalRevenue: number;
}

interface EngagementMetric {
  label: string;
  value: number;
  change?: number;
  icon?: string;
}

function getActionColor(action: string): string {
  if (action.includes("login")) return "bg-green-100 text-green-800";
  if (action.includes("delete") || action.includes("remove")) return "bg-red-100 text-red-800";
  if (action.includes("ban") || action.includes("suspend")) return "bg-orange-100 text-orange-800";
  if (action.includes("create") || action.includes("register")) return "bg-blue-100 text-blue-800";
  if (action.includes("update") || action.includes("edit")) return "bg-yellow-100 text-yellow-800";
  if (action.includes("refund")) return "bg-purple-100 text-purple-800";
  return "bg-gray-100 text-gray-800";
}

function getStatusBadgeVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "resolved":
    case "completed":
    case "approved":
      return "default";
    case "pending":
    case "processing":
      return "secondary";
    case "dismissed":
    case "denied":
    case "failed":
      return "destructive";
    default:
      return "outline";
  }
}

export default function AdminPlatform() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [auditActionFilter, setAuditActionFilter] = useState("");
  const [auditLimit, setAuditLimit] = useState("50");

  const [resolveReportId, setResolveReportId] = useState<string | null>(null);
  const [resolveStatus, setResolveStatus] = useState("resolved");
  const [resolveNote, setResolveNote] = useState("");

  const [banUserId, setBanUserId] = useState("");
  const [banReason, setBanReason] = useState("");
  const [banType, setBanType] = useState("temporary");
  const [banExpiry, setBanExpiry] = useState("");

  const [refundTransactionId, setRefundTransactionId] = useState<string | null>(null);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const isAdmin = user?.role === 'admin' || user?.role === 'moderator';

  const { data: auditLogs = [], isLoading: auditLoading } = useQuery<AuditLog[]>({
    queryKey: ['/api/admin/audit-logs', auditActionFilter, auditLimit],
    enabled: isAuthenticated && isAdmin,
  });

  const { data: reports = [], isLoading: reportsLoading } = useQuery<Report[]>({
    queryKey: ['/api/admin/reports'],
    enabled: isAuthenticated && isAdmin,
  });

  const { data: bans = [], isLoading: bansLoading } = useQuery<BanRecord[]>({
    queryKey: ['/api/admin/bans'],
    enabled: isAuthenticated && isAdmin,
  });

  const { data: appeals = [], isLoading: appealsLoading } = useQuery<Appeal[]>({
    queryKey: ['/api/admin/appeals'],
    enabled: isAuthenticated && isAdmin,
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ['/api/admin/payments/transactions'],
    enabled: isAuthenticated && isAdmin,
  });

  const { data: refunds = [], isLoading: refundsLoading } = useQuery<Refund[]>({
    queryKey: ['/api/admin/refunds'],
    enabled: isAuthenticated && isAdmin,
  });

  const { data: analyticsOverview, isLoading: analyticsLoading } = useQuery<AnalyticsOverview>({
    queryKey: ['/api/admin/analytics/overview'],
    enabled: isAuthenticated && isAdmin,
  });

  const { data: engagementMetrics = [], isLoading: engagementLoading } = useQuery<EngagementMetric[]>({
    queryKey: ['/api/admin/analytics/engagement'],
    enabled: isAuthenticated && isAdmin,
  });

  const resolveReportMutation = useMutation({
    mutationFn: async ({ id, status, resolutionNote }: { id: string; status: string; resolutionNote: string }) => {
      return await apiRequest('PATCH', `/api/admin/reports/${id}`, { status, resolutionNote });
    },
    onSuccess: () => {
      toast({ title: "Report resolved successfully" });
      setResolveReportId(null);
      setResolveNote("");
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reports'] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to resolve report", description: error.message, variant: "destructive" });
    },
  });

  const liftBanMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/admin/bans/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "Ban lifted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/bans'] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to lift ban", description: error.message, variant: "destructive" });
    },
  });

  const createBanMutation = useMutation({
    mutationFn: async (data: { userId: string; reason: string; type: string; expiresAt?: string }) => {
      return await apiRequest('POST', '/api/admin/bans', data);
    },
    onSuccess: () => {
      toast({ title: "User banned successfully" });
      setBanUserId("");
      setBanReason("");
      setBanType("temporary");
      setBanExpiry("");
      queryClient.invalidateQueries({ queryKey: ['/api/admin/bans'] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to ban user", description: error.message, variant: "destructive" });
    },
  });

  const resolveAppealMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await apiRequest('PATCH', `/api/admin/appeals/${id}`, { status });
    },
    onSuccess: () => {
      toast({ title: "Appeal processed successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/appeals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/bans'] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to process appeal", description: error.message, variant: "destructive" });
    },
  });

  const issueRefundMutation = useMutation({
    mutationFn: async (data: { transactionId: string; amount: number; reason: string }) => {
      return await apiRequest('POST', '/api/admin/refunds', data);
    },
    onSuccess: () => {
      toast({ title: "Refund issued successfully" });
      setRefundTransactionId(null);
      setRefundAmount("");
      setRefundReason("");
      queryClient.invalidateQueries({ queryKey: ['/api/admin/refunds'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/payments/transactions'] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to issue refund", description: error.message, variant: "destructive" });
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-16">
          <Card>
            <CardContent className="p-8 text-center">
              <Shield className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
              <p className="text-gray-600">Please log in to access the admin platform management.</p>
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
              <h2 className="text-2xl font-bold mb-2">Not Authorized</h2>
              <p className="text-gray-600">You do not have permission to access platform management tools.</p>
              <p className="text-sm text-gray-500 mt-2">Current role: {user?.role || 'user'}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Platform Management | Admin</title>
        <meta name="description" content="Admin platform management tools for audit logs, reports, bans, payments, and analytics." />
      </Helmet>
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Shield className="h-8 w-8 text-blue-600" />
            Platform Management
          </h1>
          <p className="text-gray-600 mt-2">Audit logs, reports, bans, payments, and analytics</p>
        </div>

        <Tabs defaultValue="audit-logs" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="audit-logs" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Audit Logs
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="bans" className="flex items-center gap-2">
              <Ban className="h-4 w-4" />
              Bans & Appeals
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payments & Refunds
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="audit-logs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Audit Logs</CardTitle>
                <CardDescription>Track all administrative and user actions on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-4">
                  <Input
                    placeholder="Filter by action type..."
                    value={auditActionFilter}
                    onChange={(e) => setAuditActionFilter(e.target.value)}
                    className="max-w-xs"
                  />
                  <Select value={auditLimit} onValueChange={setAuditLimit}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="25">25 rows</SelectItem>
                      <SelectItem value="50">50 rows</SelectItem>
                      <SelectItem value="100">100 rows</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {auditLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : auditLogs.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No audit logs found</div>
                ) : (
                  <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                    <table className="w-full border-collapse">
                      <thead className="sticky top-0 bg-white">
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3 font-medium">Time</th>
                          <th className="text-left p-3 font-medium">Actor</th>
                          <th className="text-left p-3 font-medium">Action</th>
                          <th className="text-left p-3 font-medium">Target</th>
                          <th className="text-left p-3 font-medium">IP</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditLogs.map((log) => (
                          <tr key={log.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 text-sm">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3 text-gray-400" />
                                {new Date(log.timestamp).toLocaleString()}
                              </div>
                            </td>
                            <td className="p-3 text-sm">{log.actorEmail || log.actorId}</td>
                            <td className="p-3">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(log.action)}`}>
                                {log.action}
                              </span>
                            </td>
                            <td className="p-3 text-sm">
                              {log.targetType && (
                                <span className="text-gray-600">{log.targetType}: {log.targetId}</span>
                              )}
                            </td>
                            <td className="p-3 text-sm text-gray-500">{log.ipAddress || "N/A"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>User Reports</CardTitle>
                <CardDescription>Review and resolve reports submitted by users</CardDescription>
              </CardHeader>
              <CardContent>
                {reportsLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : reports.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No reports found</div>
                ) : (
                  <div className="space-y-4">
                    {reports.map((report) => (
                      <Card key={report.id} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-orange-500" />
                                <span className="font-medium">Report #{report.id.substring(0, 8)}</span>
                                <Badge variant={getStatusBadgeVariant(report.status)}>{report.status}</Badge>
                              </div>
                              <div className="text-sm text-gray-600">
                                <p>Reporter: {report.reporterEmail || report.reporterId}</p>
                                <p>Target: {report.targetType} ({report.targetId})</p>
                                <p>Reason: {report.reason}</p>
                                {report.description && <p className="mt-1">{report.description}</p>}
                              </div>
                              <div className="text-xs text-gray-400">
                                Submitted: {new Date(report.createdAt).toLocaleString()}
                              </div>
                            </div>
                            {report.status === "pending" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setResolveReportId(report.id);
                                  setResolveStatus("resolved");
                                  setResolveNote("");
                                }}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                Resolve
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bans" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Active Bans</CardTitle>
                <CardDescription>Currently banned users</CardDescription>
              </CardHeader>
              <CardContent>
                {bansLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : bans.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No active bans</div>
                ) : (
                  <div className="space-y-4">
                    {bans.map((ban) => (
                      <Card key={ban.id} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Ban className="h-4 w-4 text-red-500" />
                                <span className="font-medium">{ban.userEmail || ban.userId}</span>
                                <Badge variant={ban.type === "permanent" ? "destructive" : "secondary"}>
                                  {ban.type}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600">Reason: {ban.reason}</p>
                              <p className="text-xs text-gray-400">
                                Banned: {new Date(ban.createdAt).toLocaleString()}
                                {ban.expiresAt && ` | Expires: ${new Date(ban.expiresAt).toLocaleString()}`}
                              </p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => liftBanMutation.mutate(ban.id)}
                              disabled={liftBanMutation.isPending}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Lift Ban
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ban User</CardTitle>
                <CardDescription>Issue a new ban</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-w-lg">
                  <div>
                    <label className="text-sm font-medium">User ID</label>
                    <Input
                      placeholder="Enter user ID..."
                      value={banUserId}
                      onChange={(e) => setBanUserId(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Reason</label>
                    <Textarea
                      placeholder="Reason for ban..."
                      value={banReason}
                      onChange={(e) => setBanReason(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Ban Type</label>
                    <Select value={banType} onValueChange={setBanType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="temporary">Temporary</SelectItem>
                        <SelectItem value="permanent">Permanent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {banType === "temporary" && (
                    <div>
                      <label className="text-sm font-medium">Expiry Date</label>
                      <Input
                        type="datetime-local"
                        value={banExpiry}
                        onChange={(e) => setBanExpiry(e.target.value)}
                      />
                    </div>
                  )}
                  <Button
                    onClick={() => {
                      if (!banUserId || !banReason) {
                        toast({ title: "Please fill in user ID and reason", variant: "destructive" });
                        return;
                      }
                      createBanMutation.mutate({
                        userId: banUserId,
                        reason: banReason,
                        type: banType,
                        expiresAt: banType === "temporary" && banExpiry ? new Date(banExpiry).toISOString() : undefined,
                      });
                    }}
                    disabled={createBanMutation.isPending}
                    variant="destructive"
                  >
                    <Ban className="h-4 w-4 mr-2" />
                    {createBanMutation.isPending ? "Banning..." : "Ban User"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pending Appeals</CardTitle>
                <CardDescription>Review ban appeal requests</CardDescription>
              </CardHeader>
              <CardContent>
                {appealsLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : appeals.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No pending appeals</div>
                ) : (
                  <div className="space-y-4">
                    {appeals.map((appeal) => (
                      <Card key={appeal.id} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Scale className="h-4 w-4 text-blue-500" />
                                <span className="font-medium">Appeal #{appeal.id.substring(0, 8)}</span>
                                <Badge variant={getStatusBadgeVariant(appeal.status)}>{appeal.status}</Badge>
                              </div>
                              <p className="text-sm text-gray-600">User: {appeal.userEmail || appeal.userId}</p>
                              <p className="text-sm text-gray-600">Statement: {appeal.statement}</p>
                              <p className="text-xs text-gray-400">
                                Submitted: {new Date(appeal.createdAt).toLocaleString()}
                              </p>
                            </div>
                            {appeal.status === "pending" && (
                              <div className="flex gap-2">
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => resolveAppealMutation.mutate({ id: appeal.id, status: "approved" })}
                                  disabled={resolveAppealMutation.isPending}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => resolveAppealMutation.mutate({ id: appeal.id, status: "denied" })}
                                  disabled={resolveAppealMutation.isPending}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Deny
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Transactions</CardTitle>
                <CardDescription>Recent payment transactions</CardDescription>
              </CardHeader>
              <CardContent>
                {transactionsLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : transactions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No transactions found</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3 font-medium">Date</th>
                          <th className="text-left p-3 font-medium">User</th>
                          <th className="text-left p-3 font-medium">Amount</th>
                          <th className="text-left p-3 font-medium">Status</th>
                          <th className="text-left p-3 font-medium">Description</th>
                          <th className="text-left p-3 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((txn) => (
                          <tr key={txn.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 text-sm">{new Date(txn.createdAt).toLocaleString()}</td>
                            <td className="p-3 text-sm">{txn.userEmail || txn.userId}</td>
                            <td className="p-3 text-sm font-medium">
                              ${(txn.amount / 100).toFixed(2)} {txn.currency?.toUpperCase()}
                            </td>
                            <td className="p-3">
                              <Badge variant={getStatusBadgeVariant(txn.status)}>{txn.status}</Badge>
                            </td>
                            <td className="p-3 text-sm text-gray-600">{txn.description || "N/A"}</td>
                            <td className="p-3">
                              {(txn.status === "completed" || txn.status === "succeeded") && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setRefundTransactionId(txn.id);
                                    setRefundAmount(String(txn.amount / 100));
                                    setRefundReason("");
                                  }}
                                >
                                  <RefreshCw className="h-4 w-4 mr-1" />
                                  Refund
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Refunds</CardTitle>
                <CardDescription>Issued refund history</CardDescription>
              </CardHeader>
              <CardContent>
                {refundsLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : refunds.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No refunds issued</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3 font-medium">Date</th>
                          <th className="text-left p-3 font-medium">Transaction</th>
                          <th className="text-left p-3 font-medium">Amount</th>
                          <th className="text-left p-3 font-medium">Reason</th>
                          <th className="text-left p-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {refunds.map((refund) => (
                          <tr key={refund.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 text-sm">{new Date(refund.createdAt).toLocaleString()}</td>
                            <td className="p-3 text-sm">{refund.transactionId.substring(0, 8)}...</td>
                            <td className="p-3 text-sm font-medium">${(refund.amount / 100).toFixed(2)}</td>
                            <td className="p-3 text-sm text-gray-600">{refund.reason || "N/A"}</td>
                            <td className="p-3">
                              <Badge variant={getStatusBadgeVariant(refund.status)}>{refund.status}</Badge>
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

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Platform Overview</CardTitle>
                <CardDescription>Key platform metrics and statistics</CardDescription>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-5 w-5 text-blue-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold">{analyticsOverview?.totalUsers || 0}</div>
                        <p className="text-xs text-gray-500 mt-1">All registered accounts</p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Signups This Month</CardTitle>
                        <TrendingUp className="h-5 w-5 text-green-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold">{analyticsOverview?.signupsThisMonth || 0}</div>
                        <p className="text-xs text-gray-500 mt-1">New registrations</p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                        <CheckCircle className="h-5 w-5 text-teal-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold">{analyticsOverview?.activeUsers || 0}</div>
                        <p className="text-xs text-gray-500 mt-1">Active in last 30 days</p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Uploads</CardTitle>
                        <Upload className="h-5 w-5 text-purple-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold">{analyticsOverview?.totalUploads || 0}</div>
                        <p className="text-xs text-gray-500 mt-1">Files uploaded</p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <CreditCard className="h-5 w-5 text-orange-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold">
                          ${((analyticsOverview?.totalRevenue || 0) / 100).toFixed(2)}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Lifetime revenue</p>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Engagement Metrics</CardTitle>
                <CardDescription>User engagement and activity statistics</CardDescription>
              </CardHeader>
              <CardContent>
                {engagementLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : engagementMetrics.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No engagement data available</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {engagementMetrics.map((metric, index) => (
                      <Card key={index}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                          <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
                          <BarChart3 className="h-5 w-5 text-gray-400" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">{metric.value}</div>
                          {metric.change !== undefined && (
                            <p className={`text-xs mt-1 ${metric.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                              {metric.change >= 0 ? '+' : ''}{metric.change}% from last period
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={!!resolveReportId} onOpenChange={() => setResolveReportId(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Resolve Report</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Resolution Status</label>
                <Select value={resolveStatus} onValueChange={setResolveStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="dismissed">Dismissed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Resolution Note</label>
                <Textarea
                  placeholder="Add a note about the resolution..."
                  value={resolveNote}
                  onChange={(e) => setResolveNote(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setResolveReportId(null)}>Cancel</Button>
              <Button
                onClick={() => {
                  if (resolveReportId) {
                    resolveReportMutation.mutate({
                      id: resolveReportId,
                      status: resolveStatus,
                      resolutionNote: resolveNote,
                    });
                  }
                }}
                disabled={resolveReportMutation.isPending}
              >
                {resolveReportMutation.isPending ? "Saving..." : "Save Resolution"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!refundTransactionId} onOpenChange={() => setRefundTransactionId(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Issue Refund</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Refund Amount ($)</label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Reason</label>
                <Textarea
                  placeholder="Reason for refund..."
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRefundTransactionId(null)}>Cancel</Button>
              <Button
                onClick={() => {
                  if (refundTransactionId && refundAmount) {
                    issueRefundMutation.mutate({
                      transactionId: refundTransactionId,
                      amount: Math.round(parseFloat(refundAmount) * 100),
                      reason: refundReason,
                    });
                  }
                }}
                disabled={issueRefundMutation.isPending}
              >
                {issueRefundMutation.isPending ? "Processing..." : "Issue Refund"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <AIAssistant />
    </div>
  );
}