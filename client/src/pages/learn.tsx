import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Helmet } from "react-helmet-async";
import { useToast } from "@/hooks/use-toast";
import { 
  BookOpen, 
  Briefcase, 
  DollarSign, 
  GraduationCap, 
  TrendingUp, 
  Users, 
  Award,
  Search,
  Clock,
  Target,
  Lightbulb,
  FileText,
  Video
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "wouter";

interface Resource {
  id: string;
  title: string;
  description: string;
  category: 'career-path' | 'skill-building' | 'business' | 'portfolio' | 'industry-insights';
  type: 'article' | 'guide' | 'video' | 'checklist';
  readTime: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  icon: ReactNode;
}

const educationalResources: Resource[] = [
  {
    id: '1',
    title: 'Complete Guide to Becoming a Digital Artist',
    description: 'A comprehensive roadmap from beginner to professional digital artist, covering essential software, skills, and career opportunities.',
    category: 'career-path',
    type: 'guide',
    readTime: '15 min',
    level: 'beginner',
    icon: <GraduationCap className="w-5 h-5" />
  },
  {
    id: '2',
    title: 'Building Your First Professional Portfolio',
    description: 'Learn what employers look for in creative portfolios and how to showcase your best work effectively.',
    category: 'portfolio',
    type: 'guide',
    readTime: '10 min',
    level: 'beginner',
    icon: <Briefcase className="w-5 h-5" />
  },
  {
    id: '3',
    title: 'Freelance Pricing Guide for Creatives',
    description: 'How to price your work, calculate hourly rates, and negotiate with clients to ensure fair compensation.',
    category: 'business',
    type: 'article',
    readTime: '12 min',
    level: 'intermediate',
    icon: <DollarSign className="w-5 h-5" />
  },
  {
    id: '4',
    title: 'The Game Art Career Path: From Junior to Lead',
    description: 'Explore the journey from entry-level game artist to art director, including skills needed at each stage.',
    category: 'career-path',
    type: 'article',
    readTime: '8 min',
    level: 'beginner',
    icon: <TrendingUp className="w-5 h-5" />
  },
  {
    id: '5',
    title: '2025 Creative Industry Salary Report',
    description: 'Real salary data across creative fields including illustration, animation, photography, and design.',
    category: 'industry-insights',
    type: 'article',
    readTime: '6 min',
    level: 'beginner',
    icon: <DollarSign className="w-5 h-5" />
  },
  {
    id: '6',
    title: 'Mastering Character Design Fundamentals',
    description: 'Essential techniques for creating compelling characters, from concept to final render.',
    category: 'skill-building',
    type: 'guide',
    readTime: '20 min',
    level: 'intermediate',
    icon: <Award className="w-5 h-5" />
  },
  {
    id: '7',
    title: 'How to Land Your First Creative Job',
    description: 'Practical tips for job searching, interviewing, and standing out in the competitive creative industry.',
    category: 'career-path',
    type: 'guide',
    readTime: '14 min',
    level: 'beginner',
    icon: <Target className="w-5 h-5" />
  },
  {
    id: '8',
    title: 'Building a Personal Brand as an Artist',
    description: 'Learn how to market yourself, build an audience, and establish your unique creative identity.',
    category: 'business',
    type: 'article',
    readTime: '11 min',
    level: 'intermediate',
    icon: <Users className="w-5 h-5" />
  },
  {
    id: '9',
    title: 'Understanding the Animation Pipeline',
    description: 'Behind-the-scenes look at how animation studios work, from pre-production to final delivery.',
    category: 'industry-insights',
    type: 'video',
    readTime: '18 min',
    level: 'beginner',
    icon: <Video className="w-5 h-5" />
  },
  {
    id: '10',
    title: 'Portfolio Review Checklist',
    description: 'A step-by-step checklist to ensure your portfolio is ready for job applications and client pitches.',
    category: 'portfolio',
    type: 'checklist',
    readTime: '5 min',
    level: 'beginner',
    icon: <FileText className="w-5 h-5" />
  },
  {
    id: '11',
    title: 'Transitioning from Traditional to Digital Art',
    description: 'A guide for traditional artists looking to expand into digital mediums and adapt their skills.',
    category: 'skill-building',
    type: 'guide',
    readTime: '13 min',
    level: 'beginner',
    icon: <Lightbulb className="w-5 h-5" />
  },
  {
    id: '12',
    title: 'Understanding Creative Industry Contracts',
    description: 'Learn to read, negotiate, and protect yourself with proper contracts as a freelance creative.',
    category: 'business',
    type: 'article',
    readTime: '16 min',
    level: 'advanced',
    icon: <FileText className="w-5 h-5" />
  }
];

const categoryInfo = {
  'career-path': { label: 'Career Paths', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
  'skill-building': { label: 'Skill Building', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' },
  'business': { label: 'Business & Freelancing', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
  'portfolio': { label: 'Portfolio', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' },
  'industry-insights': { label: 'Industry Insights', color: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200' }
};

const typeIcons = {
  'article': <FileText className="w-4 h-4" />,
  'guide': <BookOpen className="w-4 h-4" />,
  'video': <Video className="w-4 h-4" />,
  'checklist': <FileText className="w-4 h-4" />
};

export default function Learn() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');

  const filteredResources = educationalResources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    const matchesLevel = selectedLevel === 'all' || resource.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const categories = Object.keys(categoryInfo) as Array<keyof typeof categoryInfo>;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900" data-testid="learn-page">
      <Helmet>
        <title>Learning Center - Free Creative Career Guides | ArtConnect</title>
        <meta name="description" content="Free guides, resources, and insights to help you succeed in the creative industry. Learn about career paths, skill building, freelancing, portfolio development, and industry trends." />
        <meta property="og:title" content="Learning Center - Free Creative Career Guides | ArtConnect" />
        <meta property="og:description" content="Access 12+ free learning resources covering career paths, skill building, business tips, and industry insights for creative professionals." />
        <meta name="twitter:title" content="Learning Center - Free Creative Career Guides | ArtConnect" />
      </Helmet>
      <AIAssistant />
      <Navigation />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 mb-4" data-testid="learning-badge">
              <GraduationCap className="w-4 h-4 mr-1" />
              Learning Center
            </Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-neutral-900 dark:text-white mb-6" data-testid="learn-title">
              Grow Your Creative Career
            </h1>
            <p className="text-xl text-neutral-600 dark:text-neutral-300 mb-8">
              Free guides, resources, and insights to help you succeed in the creative industry
            </p>
            <div className="flex items-center gap-4 max-w-xl mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search guides and resources..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-resources"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-12 bg-white dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 mb-3">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-300" />
              </div>
              <div className="text-3xl font-bold text-neutral-900 dark:text-white">12</div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">Learning Resources</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900 mb-3">
                <GraduationCap className="w-6 h-6 text-purple-600 dark:text-purple-300" />
              </div>
              <div className="text-3xl font-bold text-neutral-900 dark:text-white">5</div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">Career Paths</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 mb-3">
                <Users className="w-6 h-6 text-green-600 dark:text-green-300" />
              </div>
              <div className="text-3xl font-bold text-neutral-900 dark:text-white">Free</div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">For Everyone</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900 mb-3">
                <Clock className="w-6 h-6 text-orange-600 dark:text-orange-300" />
              </div>
              <div className="text-3xl font-bold text-neutral-900 dark:text-white">2hr</div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">Total Content</div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-neutral-50 dark:bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">Filter by Category</h3>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedCategory === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory('all')}
                  data-testid="filter-category-all"
                >
                  All Topics
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                    data-testid={`filter-category-${category}`}
                  >
                    {categoryInfo[category].label}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">Skill Level</h3>
              <div className="flex gap-2">
                <Button
                  variant={selectedLevel === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedLevel('all')}
                  data-testid="filter-level-all"
                >
                  All Levels
                </Button>
                <Button
                  variant={selectedLevel === 'beginner' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedLevel('beginner')}
                  data-testid="filter-level-beginner"
                >
                  Beginner
                </Button>
                <Button
                  variant={selectedLevel === 'intermediate' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedLevel('intermediate')}
                  data-testid="filter-level-intermediate"
                >
                  Intermediate
                </Button>
                <Button
                  variant={selectedLevel === 'advanced' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedLevel('advanced')}
                  data-testid="filter-level-advanced"
                >
                  Advanced
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredResources.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-neutral-600 dark:text-neutral-400">No resources found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((resource) => (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow" data-testid={`resource-card-${resource.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {resource.icon}
                        <Badge className={categoryInfo[resource.category].color}>
                          {categoryInfo[resource.category].label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-neutral-500">
                        {typeIcons[resource.type]}
                        <span className="capitalize">{resource.type}</span>
                      </div>
                    </div>
                    <CardTitle className="text-xl">{resource.title}</CardTitle>
                    <CardDescription>{resource.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-400 mb-4">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {resource.readTime}
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {resource.level}
                      </Badge>
                    </div>
                    <Button 
                      className="w-full" 
                      variant="default" 
                      data-testid={`read-resource-${resource.id}`}
                      onClick={() => {
                        toast({
                          title: "Resource Coming Soon",
                          description: `We're preparing this ${resource.type} for you. In the meantime, check out our job board!`,
                        });
                      }}
                    >
                      {resource.type === 'video' ? 'Watch Now' : 'Read Guide'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-4">
            Ready to Start Your Creative Career?
          </h2>
          <p className="text-lg text-neutral-600 dark:text-neutral-300 mb-8">
            Browse thousands of creative job opportunities from verified employers
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg" data-testid="button-browse-jobs">
              <Link href="/opportunities">Browse Opportunities</Link>
            </Button>
            <Button asChild variant="outline" size="lg" data-testid="button-create-profile">
              <Link href="/">Create Artist Profile</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
