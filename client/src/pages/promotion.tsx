import { useState } from "react";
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
import type { ForumPost } from "@shared/schema";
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
  MoreHorizontal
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

export default function Forum() {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const canEdit = useCanEditPage("forum", user?.role);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("");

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

  // Helper function to format date
  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return 'recently';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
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

  const forumCategories = [
    {
      id: "general",
      name: "General Discussion",
      description: "Chat about art, creativity, and anything else",
      icon: MessageSquare,
      color: "from-blue-500 to-indigo-600",
      ...getCategoryStats("general")
    },
    {
      id: "showcase",
      name: "Showcase Your Work",
      description: "Share your latest creations and get feedback",
      icon: Palette,
      color: "from-purple-500 to-pink-600",
      ...getCategoryStats("showcase")
    },
    {
      id: "tutorials",
      name: "Tutorials & Tips",
      description: "Learn new techniques and share knowledge",
      icon: Lightbulb,
      color: "from-emerald-500 to-teal-600",
      ...getCategoryStats("tutorials")
    },
    {
      id: "jobs",
      name: "Job Opportunities",
      description: "Discuss freelance work and career advice",
      icon: Briefcase,
      color: "from-orange-500 to-red-600",
      ...getCategoryStats("jobs")
    },
    {
      id: "photography",
      name: "Photography",
      description: "All things photography and visual arts",
      icon: Camera,
      color: "from-cyan-500 to-blue-600",
      ...getCategoryStats("photography")
    },
    {
      id: "music",
      name: "Music & Audio",
      description: "Discuss music composition and audio production",
      icon: Music,
      color: "from-violet-500 to-purple-600",
      ...getCategoryStats("music")
    },
    {
      id: "free-resources",
      name: "Free Resources",
      description: "Share and discover free tools, assets, and learning materials",
      icon: Gift,
      color: "from-green-500 to-emerald-600",
      ...getCategoryStats("free-resources")
    },
    {
      id: "other",
      name: "Other",
      description: "Everything else that doesn't fit other categories",
      icon: MoreHorizontal,
      color: "from-gray-500 to-slate-600",
      ...getCategoryStats("other")
    }
  ];

  // Calculate unique active members from forum posts
  const activeMembers = new Set(allForumPosts.map(post => post.userId)).size;

  const forumStats = [
    { label: "Total Posts", value: allForumPosts.length.toString(), icon: MessageSquare },
    { label: "Active Members", value: activeMembers.toString(), icon: Users },
    { label: "Categories", value: "6", icon: Star }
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
              <CardHeader>
                <CardTitle className="text-lg font-inter font-bold">Categories</CardTitle>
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
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                        selectedCategory === category.id 
                          ? "bg-primary/10 text-primary font-medium" 
                          : "hover:bg-neutral-100 text-neutral-700"
                      }`}
                      data-testid={`category-${category.id}`}
                    >
                      <div className="flex items-center space-x-2">
                        <category.icon className="w-4 h-4" />
                        <span>{category.name}</span>
                        <span className="ml-auto text-xs text-neutral-500">
                          {category.postCount}
                        </span>
                      </div>
                    </button>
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
                      className="hover:shadow-md transition-shadow cursor-pointer hover:border-primary/50" 
                      onClick={() => setSelectedCategory(category.id)}
                      data-testid={`category-card-${category.id}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4">
                          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${category.color} p-2.5`}>
                            <category.icon className="w-full h-full text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-neutral-800 mb-1">
                              {category.name}
                            </h3>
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

            {/* Recent Posts */}
            <section data-testid="recent-posts">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-inter font-bold text-neutral-800">
                  {selectedCategory === "all" ? "Recent Posts" : `${forumCategories.find(c => c.id === selectedCategory)?.name} Posts`}
                </h2>
                {isAuthenticated && (
                  <Button size="sm" onClick={() => setCreatePostOpen(true)} data-testid="new-post-button">
                    <Plus className="w-4 h-4 mr-2" />
                    New Post
                  </Button>
                )}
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
                      {isAuthenticated && (
                        <Button onClick={() => setCreatePostOpen(true)}>
                          <Plus className="w-4 h-4 mr-2" />
                          Create First Post
                        </Button>
                      )}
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
                            <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
                              {post.content}
                            </p>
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
                  {forumCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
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

      <AIAssistant />
    </div>
  );
}