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
  Award
} from "lucide-react";
import { Link } from "wouter";

export default function Forum() {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("");

  const forumCategories = [
    {
      id: "general",
      name: "General Discussion",
      description: "Chat about art, creativity, and anything else",
      icon: MessageSquare,
      color: "from-blue-500 to-indigo-600",
      postCount: 1247,
      lastPost: "2 hours ago"
    },
    {
      id: "showcase",
      name: "Showcase Your Work",
      description: "Share your latest creations and get feedback",
      icon: Palette,
      color: "from-purple-500 to-pink-600",
      postCount: 892,
      lastPost: "15 minutes ago"
    },
    {
      id: "tutorials",
      name: "Tutorials & Tips",
      description: "Learn new techniques and share knowledge",
      icon: Lightbulb,
      color: "from-emerald-500 to-teal-600",
      postCount: 634,
      lastPost: "1 hour ago"
    },
    {
      id: "jobs",
      name: "Job Opportunities",
      description: "Discuss freelance work and career advice",
      icon: Briefcase,
      color: "from-orange-500 to-red-600",
      postCount: 523,
      lastPost: "3 hours ago"
    },
    {
      id: "photography",
      name: "Photography",
      description: "All things photography and visual arts",
      icon: Camera,
      color: "from-cyan-500 to-blue-600",
      postCount: 445,
      lastPost: "45 minutes ago"
    },
    {
      id: "music",
      name: "Music & Audio",
      description: "Discuss music composition and audio production",
      icon: Music,
      color: "from-violet-500 to-purple-600",
      postCount: 378,
      lastPost: "2 hours ago"
    }
  ];

  const recentPosts = [
    {
      id: 1,
      title: "Tips for Creating Engaging Character Designs",
      author: "ArtisticSoul",
      category: "tutorials",
      replies: 23,
      views: 156,
      likes: 45,
      lastActivity: "15 minutes ago",
      isPinned: true,
      authorAvatar: "/api/placeholder/32/32"
    },
    {
      id: 2,
      title: "Freelance Pricing Guide - What Should I Charge?",
      author: "DigitalDesigner",
      category: "jobs",
      replies: 67,
      views: 423,
      likes: 89,
      lastActivity: "1 hour ago",
      isPinned: false,
      authorAvatar: "/api/placeholder/32/32"
    },
    {
      id: 3,
      title: "Photography Portfolio Review - Looking for Feedback",
      author: "LensArtist",
      category: "showcase",
      replies: 12,
      views: 98,
      likes: 34,
      lastActivity: "2 hours ago",
      isPinned: false,
      authorAvatar: "/api/placeholder/32/32"
    },
    {
      id: 4,
      title: "Best Software for Digital Painting in 2024?",
      author: "PaintMaster",
      category: "general",
      replies: 45,
      views: 289,
      likes: 67,
      lastActivity: "3 hours ago",
      isPinned: false,
      authorAvatar: "/api/placeholder/32/32"
    },
    {
      id: 5,
      title: "Music Licensing for Art Projects - Need Advice",
      author: "MusicMaker",
      category: "music",
      replies: 18,
      views: 134,
      likes: 28,
      lastActivity: "4 hours ago",
      isPinned: false,
      authorAvatar: "/api/placeholder/32/32"
    }
  ];

  const forumStats = [
    { label: "Total Posts", value: "4,192", icon: MessageSquare },
    { label: "Active Members", value: "1,847", icon: Users },
    { label: "Categories", value: "6", icon: Star },
    { label: "Online Now", value: "234", icon: Eye }
  ];

  const filteredPosts = selectedCategory === "all" 
    ? recentPosts 
    : recentPosts.filter(post => post.category === selectedCategory);

  const handleCreatePost = () => {
    if (!newPostTitle.trim() || !newPostContent.trim() || !newPostCategory) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to create a post.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Post Created!",
      description: "Your forum post has been created successfully.",
    });

    // Reset form
    setNewPostTitle("");
    setNewPostContent("");
    setNewPostCategory("");
    setCreatePostOpen(false);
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
          <h1 className="text-4xl lg:text-5xl font-inter font-bold text-neutral-800 leading-tight mb-6" data-testid="forum-title">
            Connect with the
            <span className="text-primary block">Creative Community</span>
          </h1>
          <p className="text-xl text-neutral-600 mb-8 leading-relaxed max-w-3xl mx-auto" data-testid="forum-description">
            Share your work, get feedback, learn new techniques, and connect with fellow artists in our vibrant community forum.
          </p>
          {isAuthenticated ? (
            <Button size="lg" onClick={() => setCreatePostOpen(true)} data-testid="create-post-button">
              <Plus className="w-4 h-4 mr-2" />
              Create New Post
            </Button>
          ) : (
            <Button asChild size="lg" data-testid="join-forum-button">
              <Link href="/signup">Join the Discussion</Link>
            </Button>
          )}
        </div>

        {/* Forum Stats */}
        <section className="mb-12" data-testid="forum-stats">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                    <Card key={category.id} className="hover:shadow-md transition-shadow" data-testid={`category-card-${category.id}`}>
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
                {filteredPosts.map((post) => (
                  <Card key={post.id} className="hover:shadow-md transition-shadow" data-testid={`post-card-${post.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <img
                          src={post.authorAvatar}
                          alt={post.author}
                          className="w-10 h-10 rounded-full"
                          data-testid={`post-avatar-${post.id}`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            {post.isPinned && (
                              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                <Star className="w-3 h-3 mr-1" />
                                Pinned
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-xs">
                              {forumCategories.find(c => c.id === post.category)?.name}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-neutral-800 mb-2 hover:text-primary cursor-pointer">
                            {post.title}
                          </h3>
                          <div className="flex items-center space-x-6 text-sm text-neutral-500">
                            <span>by {post.author}</span>
                            <div className="flex items-center space-x-1">
                              <Reply className="w-4 h-4" />
                              <span>{post.replies}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Eye className="w-4 h-4" />
                              <span>{post.views}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Heart className="w-4 h-4" />
                              <span>{post.likes}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{post.lastActivity}</span>
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" data-testid={`bookmark-${post.id}`}>
                          <Bookmark className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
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