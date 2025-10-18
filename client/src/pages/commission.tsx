import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import AIAssistant from "@/components/ai-assistant";
import Navigation from "@/components/navigation";
import { UserDropdown } from "@/components/UserDropdown";
import { 
  Palette, 
  Camera, 
  Video, 
  Music, 
  PenTool, 
  Gamepad2,
  Search,
  Filter,
  Star,
  MapPin,
  Clock,
  DollarSign,
  MessageSquare,
  Heart,
  Share2,
  MoreHorizontal,
  Pencil,
  Trash2
} from "lucide-react";

const commissionSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  category: z.string().min(1, "Please select a category"),
  budget: z.string().min(1, "Please specify your budget"),
  timeline: z.string().min(1, "Please specify your timeline"),
  clientName: z.string().min(2, "Name must be at least 2 characters"),
  clientEmail: z.string().email("Please enter a valid email"),
  requirements: z.string().optional(),
  style: z.string().optional(),
});

type CommissionForm = z.infer<typeof commissionSchema>;

interface Commission {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: string;
  timeline: string;
  clientName: string;
  clientId: string;
  clientEmail: string;
  requirements?: string;
  style?: string;
  status: 'open' | 'in_progress' | 'completed';
  createdAt: string;
  applications?: number;
}

const categories = [
  { value: "digital_art", label: "Digital Art & Illustration", icon: PenTool },
  { value: "traditional_art", label: "Traditional Art & Painting", icon: Palette },
  { value: "photography", label: "Photography", icon: Camera },
  { value: "video_animation", label: "Video & Animation", icon: Video },
  { value: "music_audio", label: "Music & Audio", icon: Music },
  { value: "game_art", label: "Game Art & Design", icon: Gamepad2 },
  { value: "other", label: "Other", icon: MoreHorizontal },
];

const budgetRanges = [
  "$50 - $200",
  "$200 - $500", 
  "$500 - $1,000",
  "$1,000 - $2,500",
  "$2,500 - $5,000",
  "$5,000+",
  "Negotiable"
];

const timelineOptions = [
  "1-3 days",
  "1 week", 
  "2 weeks",
  "1 month",
  "2-3 months",
  "3+ months",
  "Flexible"
];

export default function Commission() {
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'browse' | 'post' | 'my-commissions'>('browse');
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [budgetFilter, setBudgetFilter] = useState<string>("all");
  const [selectedCommission, setSelectedCommission] = useState<Commission | null>(null);
  const [editCommission, setEditCommission] = useState<Commission | null>(null);
  const [deleteCommissionId, setDeleteCommissionId] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<CommissionForm>({
    resolver: zodResolver(commissionSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      budget: "",
      timeline: "",
      clientName: "",
      clientEmail: "",
      requirements: "",
      style: "",
    },
  });

  // Fetch real commissions from the database
  const { data: commissionsData, isLoading: commissionsLoading, isError: commissionsError } = useQuery<Commission[]>({
    queryKey: ['/api/commissions'],
  });

  const commissions = commissionsData || [];

  // Fetch user's own commissions (for My Commissions tab)
  const { data: myCommissionsData, isLoading: myCommissionsLoading, isError: myCommissionsError } = useQuery<Commission[]>({
    queryKey: ['/api/commissions/my/client'],
    enabled: isAuthenticated && user?.userType === 'client',
  });

  const myCommissions = myCommissionsData || [];

  // Auto-fill name and email when user is logged in and switches to post tab
  useEffect(() => {
    if (activeTab === 'post') {
      if (user) {
        // Only join truthy name parts to avoid "undefined" in the name
        const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
        if (fullName) {
          form.setValue('clientName', fullName);
        }
        if (user.email) {
          form.setValue('clientEmail', user.email);
        }
      } else {
        // Clear fields when user logs out to avoid stale data
        form.setValue('clientName', '');
        form.setValue('clientEmail', '');
      }
    }
  }, [activeTab, user, form]);

  const editForm = useForm<CommissionForm>({
    resolver: zodResolver(commissionSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      budget: "",
      timeline: "",
      clientName: "",
      clientEmail: "",
      requirements: "",
      style: "",
    },
  });

  // Update editForm when editCommission changes
  useEffect(() => {
    if (editCommission) {
      editForm.reset({
        title: editCommission.title,
        description: editCommission.description,
        category: editCommission.category,
        budget: editCommission.budget,
        timeline: editCommission.timeline,
        clientName: editCommission.clientName,
        clientEmail: editCommission.clientEmail,
        requirements: editCommission.requirements || "",
        style: editCommission.style || "",
      });
    }
  }, [editCommission, editForm]);

  const createCommissionMutation = useMutation({
    mutationFn: async (data: CommissionForm) => {
      console.log("🚀 Mutation started with data:", data);
      return await apiRequest("POST", "/api/commissions", data);
    },
    onSuccess: (response) => {
      console.log("✅ Mutation succeeded:", response);
      toast({
        title: "Commission Posted!",
        description: "Your commission request has been posted and artists can now apply.",
      });
      form.reset();
      setActiveTab('my-commissions');
      queryClient.invalidateQueries({ queryKey: ['/api/commissions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/commissions/my/client'] });
    },
    onError: (error: any) => {
      console.error("❌ Mutation failed:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to post commission. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateCommissionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CommissionForm }) => {
      return await apiRequest("PATCH", `/api/commissions/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Commission Updated!",
        description: "Your commission request has been updated successfully.",
      });
      setEditCommission(null);
      queryClient.invalidateQueries({ queryKey: ['/api/commissions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/commissions/my/client'] });
    },
    onError: (error: any) => {
      console.error("❌ Update failed:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update commission. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteCommissionMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/commissions/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Commission Deleted",
        description: "Your commission request has been deleted successfully.",
      });
      setDeleteCommissionId(null);
      queryClient.invalidateQueries({ queryKey: ['/api/commissions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/commissions/my/client'] });
    },
    onError: (error: any) => {
      console.error("❌ Delete failed:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete commission. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredCommissions = commissions.filter(commission => {
    const matchesSearch = commission.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         commission.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || commission.category === selectedCategory;
    const matchesBudget = budgetFilter === "all" || commission.budget === budgetFilter;
    
    return matchesSearch && matchesCategory && matchesBudget;
  });

  // Get unique categories from posted commissions
  const availableCategories = categories.filter(category => 
    commissions.some(commission => commission.category === category.value)
  );

  const onSubmit = (data: CommissionForm) => {
    console.log("✅ Form submitted with data:", data);
    createCommissionMutation.mutate(data);
  };

  const onInvalid = (errors: any) => {
    console.error("❌ Form validation failed:", errors);
    toast({
      title: "Form Validation Error",
      description: "Please fill in all required fields correctly.",
      variant: "destructive",
    });
  };

  const getCategoryIcon = (category: string) => {
    const categoryData = categories.find(cat => cat.value === category);
    const IconComponent = categoryData?.icon || PenTool;
    return <IconComponent className="w-4 h-4" />;
  };

  const getCategoryLabel = (category: string) => {
    return categories.find(cat => cat.value === category)?.label || category;
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      {/* AI Assistant Widget */}
      <AIAssistant />
      
      <Navigation />
      
      {/* Header */}
      <div className="bg-white dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-neutral-900 dark:text-white mb-4">
              Creative Commissions
            </h1>
            <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
              Connect with talented artists for custom creative work. From digital art to photography, 
              find the perfect artist for your unique project.
            </p>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex justify-center mt-8">
            <div className="bg-neutral-100 dark:bg-neutral-700 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('browse')}
                className={`px-6 py-2 rounded-md font-medium transition-colors ${
                  activeTab === 'browse'
                    ? 'bg-white dark:bg-neutral-800 text-purple-600 dark:text-purple-400 shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
                data-testid="browse-commissions-tab"
              >
                Browse Commissions
              </button>
              {isAuthenticated && user?.userType === 'client' && (
                <>
                  <button
                    onClick={() => setActiveTab('my-commissions')}
                    className={`px-6 py-2 rounded-md font-medium transition-colors ${
                      activeTab === 'my-commissions'
                        ? 'bg-white dark:bg-neutral-800 text-purple-600 dark:text-purple-400 shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                    }`}
                    data-testid="my-commissions-tab"
                  >
                    My Commissions
                  </button>
                  <button
                    onClick={() => setActiveTab('post')}
                    className={`px-6 py-2 rounded-md font-medium transition-colors ${
                      activeTab === 'post'
                        ? 'bg-white dark:bg-neutral-800 text-purple-600 dark:text-purple-400 shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                    }`}
                    data-testid="post-commission-tab"
                  >
                    Post Commission
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'browse' ? (
          <>
            {/* Info banner for non-client users */}
            {isAuthenticated && user?.userType !== 'client' && (
              <Card className="mb-6 border-purple-200 bg-purple-50 dark:bg-purple-900/10" data-testid="non-client-info">
                <CardContent className="p-4">
                  <p className="text-sm text-purple-900 dark:text-purple-100">
                    <strong>Note:</strong> Only clients can post commission requests. You can browse available commissions and apply to ones that interest you.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Search and Filters */}
            <div className="mb-8">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input
                      placeholder="Search commissions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      data-testid="search-commissions"
                    />
                  </div>
                </div>
                
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full md:w-64" data-testid="category-filter">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={budgetFilter} onValueChange={setBudgetFilter}>
                  <SelectTrigger className="w-full md:w-48" data-testid="budget-filter">
                    <DollarSign className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="All Budgets" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Budgets</SelectItem>
                    {budgetRanges.map((range) => (
                      <SelectItem key={range} value={range}>
                        {range}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Quick Category Filters */}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedCategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("all")}
                  data-testid="filter-all"
                >
                  All
                </Button>
                {availableCategories.map((category) => {
                  const IconComponent = category.icon;
                  return (
                    <Button
                      key={category.value}
                      variant={selectedCategory === category.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category.value)}
                      className="flex items-center gap-2"
                      data-testid={`filter-${category.value}`}
                    >
                      <IconComponent className="w-4 h-4" />
                      {category.label}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Commission Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {commissionsLoading ? (
                <div className="col-span-2 text-center py-12">
                  <p className="text-neutral-600 dark:text-neutral-400">Loading commissions...</p>
                </div>
              ) : commissionsError ? (
                <div className="col-span-2 text-center py-12">
                  <p className="text-red-600 dark:text-red-400">Failed to load commissions. Please try again later.</p>
                </div>
              ) : filteredCommissions.length === 0 ? (
                <div className="col-span-2 text-center py-12">
                  <p className="text-neutral-600 dark:text-neutral-400">No commissions found matching your criteria.</p>
                </div>
              ) : filteredCommissions.map((commission) => (
                <Card key={commission.id} className="hover:shadow-lg transition-shadow" data-testid={`commission-card-${commission.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 mb-2">
                        {getCategoryIcon(commission.category)}
                        <Badge variant="secondary">{getCategoryLabel(commission.category)}</Badge>
                        <Badge 
                          variant={commission.status === 'open' ? 'default' : commission.status === 'in_progress' ? 'secondary' : 'outline'}
                        >
                          {commission.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" data-testid="save-commission">
                          <Heart className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" data-testid="share-commission">
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="text-xl">{commission.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-neutral-600 dark:text-neutral-400 mb-4 line-clamp-3">
                      {commission.description}
                    </p>
                    
                    {commission.style && (
                      <div className="mb-4">
                        <h4 className="font-medium text-sm text-neutral-700 dark:text-neutral-300 mb-1">Style Preference:</h4>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">{commission.style}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-500" />
                        <span className="font-medium">{commission.budget}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span>{commission.timeline}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-purple-500" />
                        <span>{commission.applications || 0} applications</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-orange-500" />
                        <span>Remote</span>
                      </div>
                    </div>

                    <Separator className="my-4" />
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-neutral-500">Posted by {commission.clientName}</p>
                        <p className="text-xs text-neutral-400">{new Date(commission.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setSelectedCommission(commission)}
                          data-testid="view-details"
                        >
                          View Details
                        </Button>
                        {isAuthenticated && user?.id === commission.clientId && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => setEditCommission(commission)}
                              data-testid={`edit-commission-${commission.id}`}
                            >
                              <Pencil className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => setDeleteCommissionId(commission.id)}
                              data-testid={`delete-commission-${commission.id}`}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Delete
                            </Button>
                          </>
                        )}
                        {isAuthenticated && user?.userType === 'artist' && user?.id !== commission.clientId && (
                          <Button size="sm" data-testid="apply-commission">
                            Apply Now
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : activeTab === 'my-commissions' ? (
          /* My Commissions View */
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-2">My Commission Requests</h2>
              <p className="text-neutral-600 dark:text-neutral-400">
                View and manage all your commission postings in one place.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {myCommissionsLoading ? (
                <div className="col-span-2 text-center py-12">
                  <p className="text-neutral-600 dark:text-neutral-400">Loading your commissions...</p>
                </div>
              ) : myCommissionsError ? (
                <div className="col-span-2 text-center py-12">
                  <p className="text-red-600 dark:text-red-400">Failed to load your commissions. Please try again later.</p>
                </div>
              ) : myCommissions.length === 0 ? (
                <div className="col-span-2 text-center py-12">
                  <p className="text-neutral-600 dark:text-neutral-400">You haven't posted any commissions yet.</p>
                  <Button 
                    onClick={() => setActiveTab('post')} 
                    className="mt-4"
                    data-testid="post-first-commission"
                  >
                    Post Your First Commission
                  </Button>
                </div>
              ) : myCommissions.map((commission) => (
                <Card key={commission.id} className="hover:shadow-lg transition-shadow" data-testid={`my-commission-card-${commission.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 mb-2">
                        {getCategoryIcon(commission.category)}
                        <Badge variant="secondary">{getCategoryLabel(commission.category)}</Badge>
                        <Badge 
                          variant={commission.status === 'open' ? 'default' : commission.status === 'in_progress' ? 'secondary' : 'outline'}
                        >
                          {commission.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                    <CardTitle className="text-xl">{commission.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-neutral-600 dark:text-neutral-400 mb-4 line-clamp-3">
                      {commission.description}
                    </p>
                    
                    {commission.style && (
                      <div className="mb-4">
                        <h4 className="font-medium text-sm text-neutral-700 dark:text-neutral-300 mb-1">Style Preference:</h4>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">{commission.style}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-500" />
                        <span className="font-medium">{commission.budget}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span>{commission.timeline}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-purple-500" />
                        <span>{commission.applications || 0} applications</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-orange-500" />
                        <span>Remote</span>
                      </div>
                    </div>

                    <Separator className="my-4" />
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-neutral-500">Posted {new Date(commission.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setSelectedCommission(commission)}
                          data-testid="view-details-my"
                        >
                          View Details
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setEditCommission(commission)}
                          data-testid={`edit-my-commission-${commission.id}`}
                        >
                          <Pencil className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setDeleteCommissionId(commission.id)}
                          data-testid={`delete-my-commission-${commission.id}`}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : (
          /* Post Commission Form */
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Post a Commission Request</CardTitle>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Tell artists about your creative project and find the perfect match for your vision.
                </p>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Commission Title</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Fantasy Character Portrait for D&D Campaign" 
                              {...field} 
                              data-testid="commission-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="commission-category">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {categories.map((category) => (
                                  <SelectItem key={category.value} value={category.value}>
                                    {category.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="budget"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Budget Range</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="commission-budget">
                                  <SelectValue placeholder="Select budget" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {budgetRanges.map((range) => (
                                  <SelectItem key={range} value={range}>
                                    {range}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="timeline"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Timeline</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="commission-timeline">
                                <SelectValue placeholder="Select timeline" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {timelineOptions.map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Project Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe your project in detail. What do you envision? What's the purpose? Any specific requirements?"
                              className="min-h-[120px]"
                              {...field} 
                              data-testid="commission-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="style"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Style Preferences (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Semi-realistic, Modern minimalist, Vintage aesthetic" 
                              {...field} 
                              data-testid="commission-style"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="requirements"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Technical Requirements (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="File formats, dimensions, resolution, usage rights, etc."
                              {...field} 
                              data-testid="commission-requirements"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="clientName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John Smith" {...field} data-testid="client-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="clientEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Email</FormLabel>
                            <FormControl>
                              <Input placeholder="john@example.com" {...field} data-testid="client-email" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={createCommissionMutation.isPending}
                      data-testid="submit-commission"
                    >
                      {createCommissionMutation.isPending ? "Posting..." : "Post Commission"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Commission Details Dialog */}
      <Dialog open={!!selectedCommission} onOpenChange={(open) => !open && setSelectedCommission(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">{selectedCommission?.title}</DialogTitle>
            <div className="flex items-center gap-2 mt-2">
              {selectedCommission && getCategoryIcon(selectedCommission.category)}
              <Badge variant="secondary">{selectedCommission && getCategoryLabel(selectedCommission.category)}</Badge>
              <Badge 
                variant={selectedCommission?.status === 'open' ? 'default' : selectedCommission?.status === 'in_progress' ? 'secondary' : 'outline'}
              >
                {selectedCommission?.status.replace('_', ' ')}
              </Badge>
            </div>
          </DialogHeader>
          
          {selectedCommission && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-2">Description</h3>
                <p className="text-neutral-700 dark:text-neutral-300">{selectedCommission.description}</p>
              </div>

              {selectedCommission.requirements && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Requirements</h3>
                  <p className="text-neutral-700 dark:text-neutral-300">{selectedCommission.requirements}</p>
                </div>
              )}

              {selectedCommission.style && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Style Preference</h3>
                  <p className="text-neutral-700 dark:text-neutral-300">{selectedCommission.style}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-green-500" />
                    <h4 className="font-semibold">Budget</h4>
                  </div>
                  <p className="text-lg">{selectedCommission.budget}</p>
                </div>

                <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-blue-500" />
                    <h4 className="font-semibold">Timeline</h4>
                  </div>
                  <p className="text-lg">{selectedCommission.timeline}</p>
                </div>
              </div>

              <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Client Information</h4>
                <p className="text-neutral-700 dark:text-neutral-300">Posted by {selectedCommission.clientName}</p>
                <p className="text-sm text-neutral-500 mt-1">
                  {new Date(selectedCommission.createdAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
                {selectedCommission.applications !== undefined && (
                  <p className="text-sm text-neutral-500 mt-1">
                    {selectedCommission.applications} application{selectedCommission.applications !== 1 ? 's' : ''} received
                  </p>
                )}
              </div>

              {isAuthenticated && user?.userType === 'artist' && user?.id !== selectedCommission.clientId && (
                <Button className="w-full" size="lg" data-testid="apply-commission-modal">
                  Apply for This Commission
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Commission Dialog */}
      <Dialog open={!!editCommission} onOpenChange={(open) => !open && setEditCommission(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Edit Commission</DialogTitle>
            <DialogDescription>
              Update your commission request details below.
            </DialogDescription>
          </DialogHeader>
          
          {editCommission && (
            <Form {...editForm}>
              <form 
                onSubmit={editForm.handleSubmit((data) => {
                  updateCommissionMutation.mutate({ id: editCommission.id, data });
                })} 
                className="space-y-4"
              >
                <FormField
                  control={editForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Commission Title</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="edit-commission-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="edit-commission-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={editForm.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="edit-commission-budget">
                              <SelectValue placeholder="Select budget" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {budgetRanges.map((range) => (
                              <SelectItem key={range} value={range}>
                                {range}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={editForm.control}
                  name="timeline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Timeline</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="edit-commission-timeline">
                            <SelectValue placeholder="Select timeline" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {timelineOptions.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="min-h-[100px]" data-testid="edit-commission-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="style"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Style Preferences (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="edit-commission-style" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="requirements"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Requirements (Optional)</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="edit-commission-requirements" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="clientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="edit-client-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={editForm.control}
                    name="clientEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Email</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="edit-client-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <Button 
                    type="submit" 
                    disabled={updateCommissionMutation.isPending}
                    data-testid="save-commission"
                  >
                    {updateCommissionMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setEditCommission(null)}
                    data-testid="cancel-edit"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteCommissionId} onOpenChange={(open) => !open && setDeleteCommissionId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Commission</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this commission? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end pt-4">
            <Button 
              variant="outline" 
              onClick={() => setDeleteCommissionId(null)}
              data-testid="cancel-delete"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => {
                if (deleteCommissionId) {
                  deleteCommissionMutation.mutate(deleteCommissionId);
                }
              }}
              disabled={deleteCommissionMutation.isPending}
              data-testid="confirm-delete"
            >
              {deleteCommissionMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}