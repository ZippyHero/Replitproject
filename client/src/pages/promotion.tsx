import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { EditableContent, useCanEditPage } from "@/components/EditableContent";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ForumPost, ForumCategory, ForumComment } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  MessageSquare, 
  Users, 
  Clock, 
  Heart,
  Eye,
  Reply,
  Plus,
  Search,
  TrendingUp,
  Star,
  Bookmark,
  Filter,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Lightbulb,
  Palette,
  Camera,
  Music,
  Briefcase,
  Award,
  Trash2,
  Gift,
  MoreHorizontal,
  Shield,
  ClipboardList,
  Pencil
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Link } from "wouter";

// PostComments component for displaying and adding comments
function PostComments({ 
  postId, 
  user, 
  isAuthenticated,
  newCommentContent,
  setNewCommentContent,
  createCommentMutation,
  deleteCommentMutation
}: {
  postId: string;
  user: any;
  isAuthenticated: boolean;
  newCommentContent: string;
  setNewCommentContent: (content: string) => void;
  createCommentMutation: any;
  deleteCommentMutation: any;
}) {
  const { data: comments = [], isLoading } = useQuery<ForumComment[]>({
    queryKey: ['/api/forum-posts', postId, 'comments'],
    queryFn: async () => {
      const response = await fetch(`/api/forum-posts/${postId}/comments`);
      if (!response.ok) throw new Error('Failed to fetch comments');
      return response.json();
    }
  });

  const formatCommentDate = (date: string | Date | null) => {
    if (!date) return 'recently';
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  const handleSubmitComment = () => {
    if (!newCommentContent.trim()) return;
    createCommentMutation.mutate({ postId, content: newCommentContent });
  };

  return (
    <div className="mt-4 space-y-4">
      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-neutral-500">No comments yet. Be the first to comment!</p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment: ForumComment) => (
            <div key={comment.id} className="bg-neutral-50 rounded-lg p-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center text-xs text-primary font-bold">
                    {comment.authorName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium text-neutral-700">{comment.authorName}</span>
                  <span className="text-xs text-neutral-400">{formatCommentDate(comment.createdAt)}</span>
                </div>
                {user?.id === comment.userId && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                    onClick={() => deleteCommentMutation.mutate(comment.id)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                )}
              </div>
              <p className="text-sm text-neutral-600 mt-2 ml-8">{comment.content}</p>
            </div>
          ))}
        </div>
      )}
      
      {isAuthenticated ? (
        <div className="flex space-x-2 mt-4">
          <Input
            placeholder="Write a comment..."
            value={newCommentContent}
            onChange={(e) => setNewCommentContent(e.target.value)}
            className="flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleSubmitComment()}
          />
          <Button 
            size="sm" 
            onClick={handleSubmitComment}
            disabled={!newCommentContent.trim() || createCommentMutation.isPending}
          >
            {createCommentMutation.isPending ? 'Posting...' : 'Post'}
          </Button>
        </div>
      ) : (
        <p className="text-sm text-neutral-500 mt-4">Sign in to leave a comment.</p>
      )}
    </div>
  );
}

export default function Forum() {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const canEdit = useCanEditPage("forum", user?.role);
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Reset to All Categories when navigating to the forum page
  useEffect(() => {
    const handleForumNavClick = () => {
      setSelectedCategory("all");
    };
    
    window.addEventListener('forum-nav-click', handleForumNavClick);
    return () => window.removeEventListener('forum-nav-click', handleForumNavClick);
  }, []);
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("");
  const [createCategoryOpen, setCreateCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDescription, setNewCategoryDescription] = useState("");
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [expandedContentIds, setExpandedContentIds] = useState<Set<string>>(new Set());
  const [newCommentContent, setNewCommentContent] = useState("");

  const toggleContentExpanded = (postId: string) => {
    setExpandedContentIds(prev => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
  };

  // Fetch all forum posts for counting
  const { data: allForumPosts = [] } = useQuery<ForumPost[]>({
    queryKey: ['/api/forum-posts'],
    queryFn: async () => {
      const response = await fetch('/api/forum-posts');
      if (!response.ok) throw new Error('Failed to fetch forum posts');
      return response.json();
    }
  });

  // Fetch filtered forum posts for display
  const { data: forumPosts = [], isLoading } = useQuery<ForumPost[]>({
    queryKey: ['/api/forum-posts', selectedCategory],
    queryFn: async () => {
      const url = selectedCategory === 'all' 
        ? '/api/forum-posts' 
        : `/api/forum-posts?category=${selectedCategory}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch forum posts');
      return response.json();
    }
  });

  // Fetch user-created forum categories from database
  const { data: dbCategories = [] } = useQuery<ForumCategory[]>({
    queryKey: ['/api/forum-categories'],
    queryFn: async () => {
      const response = await fetch('/api/forum-categories');
      if (!response.ok) throw new Error('Failed to fetch forum categories');
      return response.json();
    }
  });

  // Create forum post mutation
  const createPostMutation = useMutation({
    mutationFn: async (postData: { category: string; title: string; content: string }) => {
      return await apiRequest("POST", "/api/forum-posts", postData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum-posts'] });
      toast({
        title: "Post Created!",
        description: "Your forum post has been created successfully.",
      });
      // Reset form
      setNewPostTitle("");
      setNewPostContent("");
      setNewPostCategory("");
      setCreatePostOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create forum post",
        variant: "destructive",
      });
    },
  });

  // Delete forum post mutation
  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest("DELETE", `/api/forum-posts/${postId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum-posts'] });
      toast({
        title: "Post Deleted",
        description: "Your forum post has been deleted.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete forum post",
        variant: "destructive",
      });
    },
  });

  // Edit post state
  const [editPostOpen, setEditPostOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<{ id: string; title: string; content: string } | null>(null);

  // Edit forum post mutation
  const editPostMutation = useMutation({
    mutationFn: async ({ postId, title, content }: { postId: string; title: string; content: string }) => {
      return await apiRequest("PATCH", `/api/forum-posts/${postId}`, { title, content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum-posts'] });
      toast({
        title: "Post Updated",
        description: "Your forum post has been updated.",
      });
      setEditPostOpen(false);
      setEditingPost(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update forum post",
        variant: "destructive",
      });
    },
  });

  const openEditDialog = (post: { id: string; title: string; content: string }) => {
    setEditingPost({ id: post.id, title: post.title, content: post.content });
    setEditPostOpen(true);
  };

  // Create comment mutation
  const createCommentMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      return await apiRequest("POST", `/api/forum-posts/${postId}/comments`, { content });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum-posts', variables.postId, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/forum-posts'] });
      setNewCommentContent("");
      toast({
        title: "Comment Added",
        description: "Your comment has been posted.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to post comment",
        variant: "destructive",
      });
    },
  });

  // Delete comment mutation
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      return await apiRequest("DELETE", `/api/forum-comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum-posts'] });
      if (expandedPostId) {
        queryClient.invalidateQueries({ queryKey: ['/api/forum-posts', expandedPostId, 'comments'] });
      }
      toast({
        title: "Comment Deleted",
        description: "Your comment has been deleted.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete comment",
        variant: "destructive",
      });
    },
  });

  // Create forum category mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (categoryData: { name: string; description: string }) => {
      return await apiRequest("POST", "/api/forum-categories", categoryData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum-categories'] });
      toast({
        title: "Category Created!",
        description: "Your forum category has been created successfully.",
      });
      setNewCategoryName("");
      setNewCategoryDescription("");
      setCreateCategoryOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create forum category",
        variant: "destructive",
      });
    },
  });

  // Delete forum category mutation
  const deleteCategoryMutation = useMutation({
    mutationFn: async (categoryId: string) => {
      return await apiRequest("DELETE", `/api/forum-categories/${categoryId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum-categories'] });
      setSelectedCategory("all");
      toast({
        title: "Category Deleted",
        description: "Your forum category has been deleted.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete forum category",
        variant: "destructive",
      });
    },
  });

  // Helper function to format date
  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return 'recently';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${month} ${day}, ${year} at ${hours}:${minutes} ${ampm}`;
  };

  // Calculate post counts and last post time per category
  const getCategoryStats = (categoryId: string) => {
    const categoryPosts = allForumPosts.filter(post => post.category === categoryId);
    const postCount = categoryPosts.length;
    
    // Find most recent post in category
    let lastPost = "No posts yet";
    if (categoryPosts.length > 0) {
      const mostRecent = categoryPosts.reduce((latest, post) => {
        const postDate = new Date(post.createdAt || 0);
        const latestDate = new Date(latest.createdAt || 0);
        return postDate > latestDate ? post : latest;
      });
      lastPost = formatDate(mostRecent.createdAt);
    }
    
    return { postCount, lastPost };
  };

  // Default categories (built-in)
  const defaultCategories = [
    {
      id: "general",
      slug: "general",
      name: "General Discussion",
      description: "Chat about art, creativity, and anything else",
      icon: MessageSquare,
      color: "from-blue-500 to-indigo-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("general")
    },
    {
      id: "showcase",
      slug: "showcase",
      name: "Showcase Your Work",
      description: "Share your latest creations and get feedback",
      icon: Palette,
      color: "from-purple-500 to-pink-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("showcase")
    },
    {
      id: "tutorials",
      slug: "tutorials",
      name: "Tutorials & Tips",
      description: "Learn new techniques and share knowledge",
      icon: Lightbulb,
      color: "from-emerald-500 to-teal-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("tutorials")
    },
    {
      id: "jobs",
      slug: "jobs",
      name: "Job Opportunities",
      description: "Discuss freelance work and career advice",
      icon: Briefcase,
      color: "from-orange-500 to-red-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("jobs")
    },
    {
      id: "photography",
      slug: "photography",
      name: "Photography",
      description: "All things photography and visual arts",
      icon: Camera,
      color: "from-cyan-500 to-blue-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("photography")
    },
    {
      id: "music",
      slug: "music",
      name: "Music & Audio",
      description: "Discuss music composition and audio production",
      icon: Music,
      color: "from-violet-500 to-purple-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("music")
    },
    {
      id: "free-resources",
      slug: "free-resources",
      name: "Free Resources",
      description: "Share and discover free tools, assets, and learning materials",
      icon: Gift,
      color: "from-green-500 to-emerald-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("free-resources")
    },
    {
      id: "other",
      slug: "other",
      name: "Other",
      description: "Everything else that doesn't fit other categories",
      icon: MoreHorizontal,
      color: "from-gray-500 to-slate-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("other")
    },
    {
      id: "admin-updates",
      slug: "admin-updates",
      name: "Admin Updates",
      description: "Official announcements and updates from administrators",
      icon: Shield,
      color: "from-red-500 to-rose-600",
      isDefault: true,
      isAdminOnly: true,
      createdBy: null,
      ...getCategoryStats("admin-updates")
    },
    {
      id: "website-to-do-checklist",
      slug: "website-to-do-checklist",
      name: "Website To Do Checklist",
      description: "Track website development tasks and improvements",
      icon: ClipboardList,
      color: "from-indigo-500 to-violet-600",
      isDefault: true,
      isAdminOnly: true,
      createdBy: null,
      ...getCategoryStats("website-to-do-checklist")
    },
    {
      id: "user-feedback",
      slug: "user-feedback",
      name: "User Feedback",
      description: "Share your suggestions, ideas, and feedback about the platform",
      icon: Heart,
      color: "from-pink-500 to-rose-600",
      isDefault: true,
      isAdminOnly: false,
      createdBy: null,
      ...getCategoryStats("user-feedback")
    }
  ];

  // Combine default categories with user-created categories from database
  const userCreatedCategories = dbCategories.map(cat => ({
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description,
    icon: MessageSquare, // Default icon for user-created categories
    color: cat.color || "from-gray-500 to-slate-600",
    isDefault: false,
    isAdminOnly: cat.isAdminOnly || false,
    createdBy: cat.createdBy,
    ...getCategoryStats(cat.slug)
  }));

  const forumCategories = [...defaultCategories, ...userCreatedCategories];

  // Calculate unique active members from forum posts
  const activeMembers = new Set(allForumPosts.map(post => post.userId)).size;

  const forumStats = [
    { label: "Total Posts", value: allForumPosts.length.toString(), icon: MessageSquare },
    { label: "Active Members", value: activeMembers.toString(), icon: Users },
    { label: "Categories", value: forumCategories.length.toString(), icon: Star }
  ];

  const handleCreatePost = () => {
    if (!newPostTitle.trim() || !newPostContent.trim() || !newPostCategory) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to create a post.",
        variant: "destructive",
      });
      return;
    }

    createPostMutation.mutate({
      category: newPostCategory,
      title: newPostTitle,
      content: newPostContent,
    });
  };

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="forum-page">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12" data-testid="forum-hero">
          <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 mb-4" data-testid="forum-badge">
            <MessageSquare className="w-4 h-4 mr-1" />
            Community Forum
          </Badge>
          <EditableContent
            pageSlug="forum"
            sectionKey="hero_title"
            defaultContent="Connect with the Creative Community"
            as="h1"
            className="text-4xl lg:text-5xl font-inter font-bold text-neutral-800 leading-tight mb-6"
            canEdit={canEdit}
          />
          <EditableContent
            pageSlug="forum"
            sectionKey="hero_description"
            defaultContent="Share your work, get feedback, learn new techniques, and connect with fellow artists in our vibrant community forum."
            as="p"
            className="text-xl text-neutral-600 mb-8 leading-relaxed max-w-3xl mx-auto"
            multiline={true}
            canEdit={canEdit}
          />
          {isAuthenticated ? (
            <Button size="lg" onClick={() => setCreatePostOpen(true)} data-testid="create-post-button">
              <Plus className="w-4 h-4 mr-2" />
              Create New Post
            </Button>
          ) : (
            <Button asChild size="lg" data-testid="join-forum-button">
              <Link href="/signup">Sign In / Sign Up to join the discussion</Link>
            </Button>
          )}
        </div>

        {/* Forum Stats */}
        <section className="mb-12" data-testid="forum-stats">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {forumStats.map((stat, index) => (
              <Card key={index} className="text-center" data-testid={`stat-card-${index}`}>
                <CardContent className="p-4">
                  <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-neutral-800" data-testid={`stat-value-${index}`}>
                    {stat.value}
                  </div>
                  <div className="text-sm text-neutral-600" data-testid={`stat-label-${index}`}>
                    {stat.label}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Search and Filters */}
        <section className="mb-8" data-testid="forum-search">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search forum posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="forum-search-input"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid="filter-button">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm" data-testid="sort-button">
                <TrendingUp className="w-4 h-4 mr-2" />
                Sort
              </Button>
            </div>
          </div>
        </section>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Categories Sidebar */}
          <aside className="lg:col-span-1" data-testid="forum-categories">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-inter font-bold">Categories</CardTitle>
                {user?.role === 'admin' && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setCreateCategoryOpen(true)}
                    title="Create new category (Admin only)"
                    data-testid="create-category-button"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                )}
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory("all")}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                      selectedCategory === "all" 
                        ? "bg-primary/10 text-primary font-medium" 
                        : "hover:bg-neutral-100 text-neutral-700"
                    }`}
                    data-testid="category-all"
                  >
                    All Categories
                  </button>
                  {forumCategories.map((category) => (
                    <div
                      key={category.id}
                      className={`flex items-center px-4 py-3 text-sm transition-colors ${
                        selectedCategory === category.slug 
                          ? "bg-primary/10 text-primary font-medium" 
                          : "hover:bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      <button
                        onClick={() => setSelectedCategory(category.slug)}
                        className="flex-1 text-left flex items-center space-x-2"
                        data-testid={`category-${category.slug}`}
                      >
                        <category.icon className="w-4 h-4" />
                        <span className="truncate">{category.name}</span>
                        <span className="ml-auto text-xs text-neutral-500">
                          {category.postCount}
                        </span>
                      </button>
                      {!category.isDefault && user?.role === 'admin' && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="ml-1 p-1 h-6 w-6 text-red-500 hover:text-red-700 hover:bg-red-50"
                              onClick={(e) => e.stopPropagation()}
                              data-testid={`delete-category-${category.slug}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Category?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{category.name}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteCategoryMutation.mutate(category.id)}
                                className="bg-red-500 hover:bg-red-600"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Community Guidelines */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg font-inter font-bold flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                  Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-neutral-600 space-y-2">
                <p>• Be respectful and constructive</p>
                <p>• Share original work only</p>
                <p>• Use appropriate categories</p>
                <p>• No spam or self-promotion</p>
                <p>• Help create a welcoming space</p>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-3" data-testid="forum-main">
            {/* Category Overview */}
            {selectedCategory === "all" && (
              <section className="mb-8" data-testid="category-overview">
                <h2 className="text-2xl font-inter font-bold text-neutral-800 mb-6">
                  Forum Categories
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {forumCategories.map((category) => (
                    <Card 
                      key={category.id} 
                      className="hover:shadow-md transition-shadow cursor-pointer hover:border-primary/50 relative" 
                      onClick={() => setSelectedCategory(category.slug)}
                      data-testid={`category-card-${category.id}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4">
                          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${category.color} p-2.5`}>
                            <category.icon className="w-full h-full text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h3 className="font-semibold text-neutral-800 mb-1">
                                {category.name}
                              </h3>
                              {!category.isDefault && user?.role === 'admin' && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      className="p-1 h-6 w-6 text-red-500 hover:text-red-700 hover:bg-red-50"
                                      onClick={(e) => e.stopPropagation()}
                                      data-testid={`delete-category-card-${category.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete Category?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to delete "{category.name}"? This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => deleteCategoryMutation.mutate(category.id)}
                                        className="bg-red-500 hover:bg-red-600"
                                      >
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </div>
                            <p className="text-sm text-neutral-600 mb-3">
                              {category.description}
                            </p>
                            <div className="flex items-center justify-between text-xs text-neutral-500">
                              <span>{category.postCount} posts</span>
                              <span>Last post {category.lastPost}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Security Warning */}
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3" data-testid="security-warning">
              <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-amber-800 font-medium">Click links at your own risk!</p>
                <p className="text-amber-700 text-sm">Specialized security API still needs to be added!</p>
              </div>
            </div>

            {/* Recent Posts */}
            <section data-testid="recent-posts">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-inter font-bold text-neutral-800">
                  {selectedCategory === "all" ? "Recent Posts" : `${forumCategories.find(c => c.slug === selectedCategory)?.name || selectedCategory} Posts`}
                </h2>
                {isAuthenticated && (() => {
                  const currentCategory = forumCategories.find(c => c.slug === selectedCategory);
                  const isAdminOnlyCategory = currentCategory?.isAdminOnly;
                  const canPost = !isAdminOnlyCategory || user?.role === 'admin';
                  
                  if (isAdminOnlyCategory && user?.role !== 'admin') {
                    return (
                      <Badge variant="secondary" className="bg-red-100 text-red-700">
                        <Shield className="w-3 h-3 mr-1" />
                        Admin Only
                      </Badge>
                    );
                  }
                  
                  return canPost ? (
                    <Button size="sm" onClick={() => setCreatePostOpen(true)} data-testid="new-post-button">
                      <Plus className="w-4 h-4 mr-2" />
                      New Post
                    </Button>
                  ) : null;
                })()}
              </div>

              <div className="space-y-4">
                {isLoading ? (
                  <div className="text-center py-8 text-neutral-500">Loading posts...</div>
                ) : forumPosts.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 text-neutral-400" />
                      <h3 className="text-lg font-semibold text-neutral-800 mb-2">No posts yet</h3>
                      <p className="text-neutral-600 mb-4">
                        Be the first to start a discussion in this category!
                      </p>
                      {isAuthenticated && (() => {
                        const currentCategory = forumCategories.find(c => c.slug === selectedCategory);
                        const isAdminOnlyCategory = currentCategory?.isAdminOnly;
                        const canPost = !isAdminOnlyCategory || user?.role === 'admin';
                        
                        if (isAdminOnlyCategory && user?.role !== 'admin') {
                          return (
                            <p className="text-sm text-neutral-500">Only admins can post in this category.</p>
                          );
                        }
                        
                        return canPost ? (
                          <Button onClick={() => setCreatePostOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create First Post
                          </Button>
                        ) : null;
                      })()}
                    </CardContent>
                  </Card>
                ) : (
                  forumPosts.map((post) => (
                    <Card key={post.id} className="hover:shadow-md transition-shadow" data-testid={`post-card-${post.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center text-primary font-bold" data-testid={`post-avatar-${post.id}`}>
                            {post.authorName?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-2">
                              <Badge variant="outline" className="text-xs">
                                {forumCategories.find(c => c.id === post.category)?.name || post.category}
                              </Badge>
                            </div>
                            <h3 className="font-semibold text-neutral-800 mb-2 hover:text-primary cursor-pointer">
                              {post.title}
                            </h3>
                            <div className="mb-3">
                              <p className={`text-sm text-neutral-600 whitespace-pre-wrap ${
                                expandedContentIds.has(post.id) ? '' : 'line-clamp-3'
                              }`}>
                                {post.content}
                              </p>
                              {post.content && post.content.length > 200 && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="p-0 h-auto text-primary hover:text-primary/80"
                                  onClick={() => toggleContentExpanded(post.id)}
                                  data-testid={`expand-post-${post.id}`}
                                >
                                  {expandedContentIds.has(post.id) ? 'Show less' : 'Show more'}
                                </Button>
                              )}
                            </div>
                            <div className="flex items-center space-x-6 text-sm text-neutral-500">
                              <span>by {post.authorName || 'Anonymous'}</span>
                              <div className="flex items-center space-x-1">
                                <Reply className="w-4 h-4" />
                                <span>{post.replyCount || 0}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Eye className="w-4 h-4" />
                                <span>{post.viewCount || 0}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Clock className="w-4 h-4" />
                                <span>{post.createdAt ? formatDate(post.createdAt) : 'recently'}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col space-y-1">
                            <Button variant="ghost" size="sm" data-testid={`bookmark-${post.id}`}>
                              <Bookmark className="w-4 h-4" />
                            </Button>
                            {user?.id === post.userId && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                onClick={() => openEditDialog(post)}
                                data-testid={`edit-post-${post.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                            )}
                            {(user?.id === post.userId || user?.role === 'admin') && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                    data-testid={`delete-post-${post.id}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Post?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete this post? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deletePostMutation.mutate(post.id)}
                                      className="bg-red-500 hover:bg-red-600"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </div>
                        </div>
                        
                        {/* Comment Section */}
                        {(() => {
                          const adminOnlyCategories = ['admin-updates', 'website-to-do-checklist'];
                          const isAdminOnlyPost = adminOnlyCategories.includes(post.category);
                          const isExpanded = expandedPostId === post.id;
                          
                          return (
                            <div className="mt-4 pt-4 border-t">
                              {isAdminOnlyPost ? (
                                <p className="text-sm text-neutral-400 italic">Comments are disabled for this category.</p>
                              ) : (
                                <>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-neutral-600"
                                    onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                                    data-testid={`toggle-comments-${post.id}`}
                                  >
                                    <MessageSquare className="w-4 h-4 mr-2" />
                                    {isExpanded ? 'Hide Comments' : `View Comments (${post.replyCount || 0})`}
                                  </Button>
                                  
                                  {isExpanded && (
                                    <PostComments 
                                      postId={post.id} 
                                      user={user}
                                      isAuthenticated={isAuthenticated}
                                      newCommentContent={newCommentContent}
                                      setNewCommentContent={setNewCommentContent}
                                      createCommentMutation={createCommentMutation}
                                      deleteCommentMutation={deleteCommentMutation}
                                    />
                                  )}
                                </>
                              )}
                            </div>
                          );
                        })()}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              {/* Load More */}
              <div className="text-center mt-8">
                <Button variant="outline" data-testid="load-more-button">
                  Load More Posts
                </Button>
              </div>
            </section>
          </main>
        </div>
      </main>

      {/* Create Post Dialog */}
      <Dialog open={createPostOpen} onOpenChange={setCreatePostOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Forum Post</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="post-category">Category *</Label>
              <Select value={newPostCategory} onValueChange={setNewPostCategory}>
                <SelectTrigger id="post-category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {forumCategories
                    .filter(category => !category.isAdminOnly || user?.role === 'admin')
                    .map((category) => (
                    <SelectItem key={category.id} value={category.slug}>
                      {category.name}
                      {category.isAdminOnly && <span className="ml-2 text-xs text-red-500">(Admin)</span>}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="post-title">Post Title *</Label>
              <Input
                id="post-title"
                placeholder="What's your post about?"
                value={newPostTitle}
                onChange={(e) => setNewPostTitle(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="post-content">Post Content *</Label>
              <Textarea
                id="post-content"
                placeholder="Share your thoughts, ask questions, or start a discussion..."
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                rows={8}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreatePostOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleCreatePost}>
              Create Post
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Post Dialog */}
      <Dialog open={editPostOpen} onOpenChange={setEditPostOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Forum Post</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-post-title">Post Title *</Label>
              <Input
                id="edit-post-title"
                placeholder="What's your post about?"
                value={editingPost?.title || ''}
                onChange={(e) => setEditingPost(prev => prev ? { ...prev, title: e.target.value } : null)}
                data-testid="edit-post-title"
              />
            </div>

            <div>
              <Label htmlFor="edit-post-content">Post Content *</Label>
              <Textarea
                id="edit-post-content"
                placeholder="Share your thoughts, ask questions, or start a discussion..."
                value={editingPost?.content || ''}
                onChange={(e) => setEditingPost(prev => prev ? { ...prev, content: e.target.value } : null)}
                rows={8}
                data-testid="edit-post-content"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditPostOpen(false);
                setEditingPost(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (editingPost) {
                  editPostMutation.mutate({
                    postId: editingPost.id,
                    title: editingPost.title,
                    content: editingPost.content,
                  });
                }
              }}
              disabled={editPostMutation.isPending || !editingPost?.title.trim() || !editingPost?.content.trim()}
              data-testid="save-edit-post"
            >
              {editPostMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Category Dialog */}
      <Dialog open={createCategoryOpen} onOpenChange={setCreateCategoryOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Category</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="category-name">Category Name *</Label>
              <Input
                id="category-name"
                placeholder="e.g., 3D Art, Web Design, etc."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                data-testid="new-category-name"
              />
            </div>

            <div>
              <Label htmlFor="category-description">Description *</Label>
              <Textarea
                id="category-description"
                placeholder="What is this category about?"
                value={newCategoryDescription}
                onChange={(e) => setNewCategoryDescription(e.target.value)}
                rows={3}
                data-testid="new-category-description"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateCategoryOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (!newCategoryName.trim() || !newCategoryDescription.trim()) {
                  toast({
                    title: "Missing Information",
                    description: "Please fill in both name and description.",
                    variant: "destructive",
                  });
                  return;
                }
                createCategoryMutation.mutate({
                  name: newCategoryName,
                  description: newCategoryDescription,
                });
              }}
              disabled={createCategoryMutation.isPending}
              data-testid="create-category-submit"
            >
              {createCategoryMutation.isPending ? "Creating..." : "Create Category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AIAssistant />
    </div>
  );
}