import { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { EditableContent, useCanEditPage } from "@/components/EditableContent";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Search,
  X,
  GraduationCap,
  BookOpen,
  TrendingUp,
  Award,
  Palette,
  Music,
  Video,
  Camera,
  Lightbulb,
  Database,
  Edit,
  Check,
  X as CloseIcon,
  DollarSign
} from "lucide-react";
import { Link } from "wouter";

export default function Learn() {
  const { user } = useAuth();
  const canEdit = useCanEditPage("learn", user?.role);
  const [careerSearchQuery, setCareerSearchQuery] = useState("");
  const [expandedFields, setExpandedFields] = useState<Set<number>>(new Set());
  const [editingField, setEditingField] = useState<number | null>(null);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [customJobTitles, setCustomJobTitles] = useState<{[key: number]: string[]}>({});

  const creativeFields = [
    {
      title: "Traditional & Fine Arts",
      genre: "Traditional & Fine Arts",
      icon: <Palette className="w-8 h-8 text-amber-600" />,
      description: "Classical artistic techniques and mediums with timeless appeal and personal expression",
      roles: ["Portrait Painter ($30-80K)", "Landscape Painter ($25-70K)", "Abstract Artist ($20-90K)", "Muralist ($35-85K)", "Commissioned Fine Artist ($25-100K)", "Watercolor Illustrator ($30-75K)", "Oil Painter ($25-85K)", "Acrylic Painter ($25-75K)", "Mixed Media Artist ($30-80K)", "Printmaker ($28-65K)", "Charcoal Artist ($25-60K)", "Pastel Artist ($30-70K)", "Art Exhibition Artist ($25-120K)", "Still Life Painter ($25-65K)", "Urban Sketcher ($20-55K)", "Figure Drawing Artist ($25-70K)", "Plein Air Painter ($25-75K)", "Calligrapher ($30-65K)", "Book Illustrator ($35-85K)", "Children's Book Illustrator ($40-90K)"],
      averageSalary: "$20K - $120K",
      growthRate: "Steady",
      skills: ["Drawing", "Painting", "Art History", "Color Theory", "Composition", "Traditional Media"],
      education: "Fine Arts degree or extensive portfolio and training",
      dailyTasks: ["Creating original artwork", "Commissioning portraits", "Teaching art classes", "Preparing for exhibitions"]
    },
    {
      title: "Digital Art & Design",
      genre: "Digital Art & Design",
      icon: <Palette className="w-8 h-8 text-purple-600" />,
      description: "Modern digital creation with cutting-edge tools and technology integration",
      roles: ["UI/UX Designer ($48-192K)", "Digital Painter ($45-95K)", "Graphic Designer ($37-103K)", "Web Designer ($50-100K)", "Digital Matte Painter ($70-140K)", "Vector Artist ($40-85K)", "Pixel Artist ($35-80K)", "Mobile Game Artist ($55-120K)", "Motion Graphics Artist ($65-125K)", "VR/AR Artist ($70-160K)", "NFT Artist ($30-210K)", "Video Game Texture Artist ($50-110K)", "Game Environment Artist ($60-140K)", "Game Prop Artist ($50-105K)", "Logo Designer ($40-90K)", "Emote/Sticker Artist ($25-75K)", "Social Media Content Illustrator ($35-85K)", "Digital Children's Book Illustrator ($45-95K)"],
      averageSalary: "$25K - $210K",
      growthRate: "Very High",
      skills: ["Adobe Creative Suite", "Figma", "Digital Painting", "Typography", "AI Tools", "3D Software"],
      education: "Bachelor's in Design or self-taught portfolio",
      dailyTasks: ["Creating visual mockups", "Collaborating with development teams", "User research and testing", "Brand identity development"]
    },
    {
      title: "Illustration & Concept Design",
      genre: "Digital Art & Design",
      icon: <Lightbulb className="w-8 h-8 text-green-600" />,
      description: "Visual storytelling and creative concept development for various media",
      roles: ["Character Designer ($50-120K)", "Creature Designer ($55-125K)", "Concept Artist - Video Games ($60-140K)", "Concept Artist - Film ($65-150K)", "Storyboard Artist ($55-130K)", "Comic Book Artist ($30-100K)", "Graphic Novel Illustrator ($35-95K)", "Manga Artist ($25-85K)", "Fantasy Map Illustrator ($30-80K)", "Editorial Illustrator ($40-90K)", "Medical Illustrator ($60-130K)", "Scientific Illustrator ($50-110K)", "Botanical Illustrator ($35-85K)", "Product Illustrator ($45-95K)", "Advertising Illustrator ($50-110K)", "Packaging Illustrator ($45-100K)", "Fashion Illustrator ($40-95K)", "Infographic Illustrator ($45-100K)", "Coloring Book Artist ($25-65K)", "Caricature Artist ($20-60K)"],
      averageSalary: "$20K - $150K",
      growthRate: "High Growth",
      skills: ["Concept Development", "Storytelling", "Character Design", "Digital Illustration", "Traditional Drawing"],
      education: "Art degree or strong portfolio",
      dailyTasks: ["Concept development", "Character design", "Storyboarding", "Client collaboration"]
    },
    {
      title: "3D Art & Sculpture",
      genre: "Traditional & Fine Arts",
      icon: <Award className="w-8 h-8 text-stone-600" />,
      description: "Three-dimensional creation from traditional sculpture to digital modeling",
      roles: ["Clay Sculptor ($30-85K)", "Stone Sculptor ($35-90K)", "Metal Sculptor ($40-95K)", "Wood Sculptor ($30-80K)", "Glass Artist ($35-90K)", "Ceramics/Pottery Artist ($25-70K)", "Resin Sculptor ($30-75K)", "3D Modeler - Games/Film ($55-140K)", "3D Character Artist ($60-150K)", "3D Environment Artist ($65-145K)", "Stop-Motion Puppet Maker ($45-100K)", "Miniature Model Maker ($35-85K)", "Toy Designer ($45-105K)", "Prop Fabricator ($40-95K)", "Jewelry Designer ($35-90K)", "Mask Maker ($30-75K)", "Figurine Painter ($25-65K)", "Architectural Model Maker ($45-100K)", "Set Designer ($50-120K)", "Themed Sculpture Installer ($40-95K)"],
      averageSalary: "$25K - $150K",
      growthRate: "High Growth",
      skills: ["3D Modeling", "Sculpting", "Maya", "Blender", "ZBrush", "Material Knowledge", "Fabrication"],
      education: "Fine Arts degree with sculpture focus or apprenticeship",
      dailyTasks: ["Sculpting and modeling", "Material preparation", "Gallery installations", "Commission work"]
    },
    {
      title: "Animation & Motion Graphics",
      genre: "Digital Art & Design", 
      icon: <Video className="w-8 h-8 text-red-600" />,
      description: "Bringing art to life through movement, storytelling, and visual effects",
      roles: ["2D Animator ($50-110K)", "Special Effects Artist ($57-175K)", "Motion Graphics Designer ($65-125K)", "Video Editor ($37-146K)", "VFX Artist ($70-150K)", "2D Cutout Animation Artist ($45-105K)", "Stop-Motion Animator ($50-120K)", "Character Animator ($55-130K)", "Technical Animator ($65-145K)", "Compositing Artist ($60-135K)"],
      averageSalary: "$37K - $175K",
      growthRate: "Very High",
      skills: ["After Effects", "Maya", "Cinema 4D", "Storytelling", "Animation Principles", "Compositing"],
      education: "Film/Animation degree or strong demo reel",
      dailyTasks: ["Storyboarding sequences", "Creating animations and effects", "Video editing and color correction", "Project planning and timelines"]
    },
    {
      title: "Photography & Video",
      genre: "Traditional & Fine Arts",
      icon: <Camera className="w-8 h-8 text-green-600" />,
      description: "Capturing and creating visual stories through advanced imaging and editing",
      roles: ["Commercial Photographer ($40-120K)", "Video Editor ($39-146K)", "Cinematographer ($55-140K)", "Photo Retoucher ($35-85K)", "Wedding Photographer ($30-100K)", "Product Photographer ($40-95K)", "Portrait Photographer ($30-85K)", "Event Photographer ($25-75K)", "Documentary Filmmaker ($35-120K)", "Drone Photographer ($40-90K)"],
      averageSalary: "$25K - $146K",
      growthRate: "Moderate Growth",
      skills: ["Camera Operation", "Lightroom", "Premiere Pro", "Lighting", "Composition", "Color Grading"],
      education: "Photography degree or professional portfolio",
      dailyTasks: ["Photo shoots and direction", "Image editing and retouching", "Client meetings and planning", "Equipment maintenance"]
    },
    {
      title: "Music & Audio Production",
      genre: "Traditional & Fine Arts",
      icon: <Music className="w-8 h-8 text-blue-600" />,
      description: "Creating and producing sonic experiences, compositions, and audio content",
      roles: ["Music Producer ($25-200K)", "Sound Designer ($45-110K)", "Audio Engineer ($40-95K)", "Composer ($35-150K)", "Mixing Engineer ($40-120K)", "Mastering Engineer ($45-130K)", "Podcast Producer ($35-85K)", "Foley Artist ($40-90K)", "Music Supervisor ($50-140K)", "Jingle Writer ($30-100K)"],
      averageSalary: "$25K - $200K",
      growthRate: "Growing",
      skills: ["DAW Software", "Mixing", "Music Theory", "Sound Engineering", "Audio Post-Production"],
      education: "Music degree or extensive portfolio and experience",
      dailyTasks: ["Recording and mixing audio", "Creating original compositions", "Sound editing and mastering", "Client consultations"]
    },
    {
      title: "Game Development Arts",
      genre: "Digital Art & Design",
      icon: <Award className="w-8 h-8 text-indigo-600" />,
      description: "Creating immersive visual experiences for interactive entertainment and VR",
      roles: ["Game Artist ($55-130K)", "Environment Artist ($60-140K)", "Character Designer ($50-120K)", "UI Designer - Games ($65-135K)", "Technical Artist ($70-150K)", "Lighting Artist ($60-130K)", "Concept Artist - Games ($60-140K)", "Texture Artist ($50-110K)", "VFX Artist - Games ($65-145K)", "Level Designer ($55-125K)"],
      averageSalary: "$50K - $150K",
      growthRate: "Very High",
      skills: ["Unity", "Unreal Engine", "3D Modeling", "Concept Art", "Game Design", "Technical Implementation"],
      education: "Game development degree or strong portfolio",
      dailyTasks: ["Asset creation", "Environment design", "Character modeling", "Technical implementation"]
    },
    {
      title: "Applied & Commercial Arts",
      genre: "Digital Art & Design",
      icon: <Lightbulb className="w-8 h-8 text-teal-600" />,
      description: "Artistic skills applied to commercial products and custom client work",
      roles: ["Tattoo Artist ($30-100K)", "Henna Artist ($20-60K)", "T-shirt Graphic Artist ($25-70K)", "Poster Designer ($35-85K)", "Album Cover Artist ($40-95K)", "Book Cover Artist ($35-90K)", "Custom Sneaker Artist ($25-75K)", "Vehicle Wrap Designer ($40-90K)", "Wall Decal Illustrator ($30-75K)", "Merchandise Illustrator ($35-80K)", "Greeting Card Artist ($25-65K)", "Stationery Designer ($30-75K)", "Board Game Illustrator ($35-85K)", "Trading Card Artist ($40-95K)", "Puzzle Artwork Creator ($30-70K)", "Menu Illustrator ($25-60K)", "Festival Art Vendor ($20-80K)", "Custom Portrait Artist ($25-85K)", "Sign Painter ($30-75K)", "Live Event Painter ($40-120K)"],
      averageSalary: "$20K - $120K",
      growthRate: "Steady Growth",
      skills: ["Custom Design", "Client Relations", "Brand Design", "Production Techniques", "Marketing"],
      education: "Art training or portfolio-based experience",
      dailyTasks: ["Custom design work", "Client consultations", "Production coordination", "Marketing and promotion"]
    },
    {
      title: "Emerging Creative Tech",
      genre: "Digital Art & Design",
      icon: <Lightbulb className="w-8 h-8 text-pink-600" />,
      description: "Cutting-edge creative roles integrating AI, blockchain, and new technologies",
      roles: ["AI Prompt Engineer - Creative ($60-140K)", "Content Creator/Strategist ($50-120K)", "Social Media Designer ($40-90K)", "UX Content Strategist ($55-125K)", "VR Experience Designer ($70-160K)", "AR Content Creator ($65-150K)", "Blockchain Artist ($40-180K)", "Digital Fashion Designer ($50-130K)", "Metaverse Content Creator ($55-140K)", "Interactive Media Artist ($60-135K)"],
      averageSalary: "$40K - $180K",
      growthRate: "Explosive Growth",
      skills: ["AI Tools", "Emerging Tech", "Digital Platforms", "Blockchain", "Creative Strategy", "Innovation"],
      education: "Adaptable learning and portfolio focus",
      dailyTasks: ["Technology integration", "Creative strategy", "Platform optimization", "Innovation research"]
    }
  ];

  // Filter creative fields based on career search query
  const filteredCreativeFields = useMemo(() => {
    if (!careerSearchQuery.trim()) {
      return creativeFields;
    }

    const query = careerSearchQuery.toLowerCase();
    return creativeFields.filter((field) => 
      field.title.toLowerCase().includes(query) ||
      field.genre.toLowerCase().includes(query) ||
      field.description.toLowerCase().includes(query) ||
      field.roles.some((role) => role.toLowerCase().includes(query)) ||
      field.skills.some((skill) => skill.toLowerCase().includes(query)) ||
      field.dailyTasks.some((task) => task.toLowerCase().includes(query))
    );
  }, [creativeFields, careerSearchQuery]);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900" data-testid="explore-careers-page">
      <Helmet>
        <title>Explore Careers - Creative Career Paths & Opportunities | ArtConnect</title>
        <meta name="description" content="Discover diverse creative career paths in digital art, traditional arts, animation, photography, music, and more. Explore salaries, skills, and job opportunities across 100+ creative roles." />
        <meta property="og:title" content="Explore Careers - Creative Career Paths & Opportunities | ArtConnect" />
        <meta property="og:description" content="Explore diverse creative career opportunities and learn what it takes to succeed in digital art, illustration, 3D arts, animation, photography, music, and emerging creative tech." />
        <meta name="twitter:title" content="Explore Careers - Creative Career Paths | ArtConnect" />
      </Helmet>
      <AIAssistant />
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Intro Section */}
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-purple-200 dark:border-purple-800 mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Lightbulb className="w-5 h-5 text-purple-600 dark:text-purple-300" />
              </div>
              <div className="flex-1">
                <EditableContent
                  pageSlug="learn"
                  sectionKey="hero_title"
                  defaultContent="Discover Your Creative Path"
                  as="h2"
                  className="text-lg font-semibold text-neutral-800 dark:text-white mb-1"
                  canEdit={canEdit}
                />
                <EditableContent
                  pageSlug="learn"
                  sectionKey="hero_description"
                  defaultContent="Explore diverse creative career opportunities and learn what it takes to succeed."
                  as="p"
                  className="text-neutral-600 dark:text-neutral-300 text-sm mb-3"
                  multiline={true}
                  canEdit={canEdit}
                />
                <div className="flex flex-wrap gap-2 items-center">
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-xs">Career Planning</Badge>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs">Skill Development</Badge>
                  <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs">Industry Insights</Badge>
                  <Link href="/sources">
                    <Button variant="link" size="sm" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 p-0 h-auto text-xs">
                      <Database className="w-3 h-3 mr-1" />
                      View Data Sources
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Combined Search Bar and Quick Filters */}
        <Card className="border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 mb-6">
          <CardContent className="p-3">
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="flex items-center space-x-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-neutral-500 dark:text-neutral-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <Input
                    type="text"
                    placeholder="Search careers, roles, or skills..."
                    value={careerSearchQuery}
                    onChange={(e) => setCareerSearchQuery(e.target.value)}
                    className="pl-10 pr-4 bg-white dark:bg-neutral-800 text-sm"
                    data-testid="career-search-input"
                  />
                </div>
                {careerSearchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCareerSearchQuery("")}
                    data-testid="clear-career-search"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Quick Filters */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">Quick Filters:</span>
                <div className="flex flex-wrap gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("UI UX Design")}
                    className="hover:bg-purple-50 hover:border-purple-300 dark:hover:bg-purple-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-ui-ux"
                  >
                    <Palette className="w-3 h-3 mr-1" />
                    UI/UX Design
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("Graphic Design")}
                    className="hover:bg-blue-50 hover:border-blue-300 dark:hover:bg-blue-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-graphic-design"
                  >
                    <Palette className="w-3 h-3 mr-1" />
                    Graphic Design
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("Illustration")}
                    className="hover:bg-green-50 hover:border-green-300 dark:hover:bg-green-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-illustration"
                  >
                    <Palette className="w-3 h-3 mr-1" />
                    Illustration
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("Video Animation")}
                    className="hover:bg-red-50 hover:border-red-300 dark:hover:bg-red-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-video-animation"
                  >
                    <Video className="w-3 h-3 mr-1" />
                    Video & Animation
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("Photography")}
                    className="hover:bg-yellow-50 hover:border-yellow-300 dark:hover:bg-yellow-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-photography"
                  >
                    <Camera className="w-3 h-3 mr-1" />
                    Photography
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("3D Arts")}
                    className="hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-indigo-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-3d-arts"
                  >
                    <Award className="w-3 h-3 mr-1" />
                    3D Arts
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("Music Audio Production")}
                    className="hover:bg-teal-50 hover:border-teal-300 dark:hover:bg-teal-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-music-audio"
                  >
                    <Music className="w-3 h-3 mr-1" />
                    Music & Audio
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("Traditional Fine Arts")}
                    className="hover:bg-amber-50 hover:border-amber-300 dark:hover:bg-amber-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-traditional-arts"
                  >
                    <Palette className="w-3 h-3 mr-1" />
                    Traditional Arts
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("Digital Art")}
                    className="hover:bg-pink-50 hover:border-pink-300 dark:hover:bg-pink-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-digital-art"
                  >
                    <Lightbulb className="w-3 h-3 mr-1" />
                    Digital Art
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCareerSearchQuery("")}
                    className="hover:bg-gray-50 hover:border-gray-300 dark:hover:bg-gray-900/30 bg-white dark:bg-neutral-800"
                    data-testid="career-filter-clear-all"
                  >
                    <X className="w-3 h-3 mr-1" />
                    Clear All
                  </Button>
                </div>
              </div>

              {/* Search Results Info */}
              {careerSearchQuery && (
                <div className="pt-3 border-t border-neutral-200 dark:border-neutral-700">
                  <span className="text-sm text-neutral-600 dark:text-neutral-400" data-testid="career-search-results">
                    {filteredCreativeFields.length === 0 
                      ? `No career fields found for "${careerSearchQuery}"` 
                      : `Found ${filteredCreativeFields.length} career field${filteredCreativeFields.length !== 1 ? 's' : ''} matching "${careerSearchQuery}"`
                    }
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Creative Fields Grid */}
        {filteredCreativeFields.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
          {filteredCreativeFields.map((field, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300" data-testid={`career-field-${index}`}>
              <CardHeader>
                <div className="flex items-center space-x-3 mb-3">
                  {field.icon}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-lg">{field.title}</CardTitle>
                      <Badge variant="secondary" className="text-xs">
                        {field.genre}
                      </Badge>
                    </div>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">{field.description}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Key Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
                      <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Average Salary</span>
                    </div>
                    <p className="text-lg font-semibold text-green-700 dark:text-green-400">{field.averageSalary}</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Job Growth</span>
                    </div>
                    <p className="text-lg font-semibold text-blue-700 dark:text-blue-400">{field.growthRate}</p>
                  </div>
                </div>

                {/* Popular Roles - Simple Clickable Titles with Edit Feature */}
                <div>
                  <h4 className="font-medium text-neutral-800 dark:text-neutral-200 mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <Award className="w-4 h-4 mr-2" />
                      Popular Roles - Click to Learn More
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingField(editingField === index ? null : index);
                        setNewJobTitle("");
                      }}
                      className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 p-1 h-auto"
                      data-testid={`edit-roles-${index}`}
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Add Role
                    </Button>
                  </h4>
                  
                  {/* Add New Job Title Form */}
                  {editingField === index && (
                    <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-md">
                      <div className="flex items-center gap-2 mb-2">
                        <Input
                          type="text"
                          placeholder="Enter new job title..."
                          value={newJobTitle}
                          onChange={(e) => setNewJobTitle(e.target.value)}
                          className="flex-1 text-sm"
                          data-testid={`new-job-input-${index}`}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (newJobTitle.trim()) {
                              const currentCustom = customJobTitles[index] || [];
                              setCustomJobTitles({
                                ...customJobTitles,
                                [index]: [...currentCustom, newJobTitle.trim()]
                              });
                              setNewJobTitle("");
                              setEditingField(null);
                            }
                          }}
                          className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/30 p-1"
                          data-testid={`add-job-confirm-${index}`}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingField(null);
                            setNewJobTitle("");
                          }}
                          className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 p-1"
                          data-testid={`add-job-cancel-${index}`}
                        >
                          <CloseIcon className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">
                        Add custom job titles that users can explore. Type a job title and click the checkmark to add it.
                      </p>
                    </div>
                  )}

                  <div className="space-y-1">
                    {/* Display original roles */}
                    {(expandedFields.has(index) ? field.roles : field.roles.slice(0, 6)).map((role, roleIndex) => {
                      const roleTitle = role.split(' (')[0];
                      const salaryMatch = role.match(/\(([^)]+)\)/);
                      const salary = salaryMatch ? salaryMatch[1] : '';
                      
                      return (
                        <div key={roleIndex} className="flex items-center justify-between">
                          <Link 
                            href={`/jobs/${encodeURIComponent(roleTitle)}`}
                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline font-medium text-sm cursor-pointer"
                            data-testid={`job-role-${roleIndex}`}
                          >
                            {roleTitle}
                          </Link>
                          {salary && (
                            <span className="text-xs text-green-600 dark:text-green-400 font-medium ml-2">
                              {salary}
                            </span>
                          )}
                        </div>
                      );
                    })}
                    
                    {/* Display custom added roles */}
                    {customJobTitles[index]?.map((customRole, customIndex) => (
                      <div key={`custom-${customIndex}`} className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded">
                        <Link 
                          href={`/jobs/${encodeURIComponent(customRole)}`}
                          className="text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline font-medium text-sm cursor-pointer"
                          data-testid={`custom-job-role-${customIndex}`}
                        >
                          {customRole}
                        </Link>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium ml-2">
                          User Added
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  {field.roles.length > 6 && (
                    <div className="mt-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const newExpanded = new Set(expandedFields);
                          if (expandedFields.has(index)) {
                            newExpanded.delete(index);
                          } else {
                            newExpanded.add(index);
                          }
                          setExpandedFields(newExpanded);
                        }}
                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-0 h-auto font-medium"
                        data-testid={`expand-roles-${index}`}
                      >
                        {expandedFields.has(index) 
                          ? `Show Less` 
                          : `+${field.roles.length - 6} more roles available - Show More`
                        }
                      </Button>
                    </div>
                  )}
                </div>

                {/* Required Skills */}
                <div>
                  <h4 className="font-medium text-neutral-800 dark:text-neutral-200 mb-2 flex items-center">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Key Skills
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {field.skills.map((skill, skillIndex) => (
                      <Badge key={skillIndex} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Daily Tasks */}
                <div>
                  <h4 className="font-medium text-neutral-800 dark:text-neutral-200 mb-2">What You'll Do Daily:</h4>
                  <ul className="text-sm text-neutral-600 dark:text-neutral-400 space-y-1">
                    {field.dailyTasks.slice(0, 3).map((task, taskIndex) => (
                      <li key={taskIndex} className="flex items-start">
                        <span className="w-1 h-1 bg-neutral-400 dark:bg-neutral-600 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                        {task}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Education Path - Smaller */}
                <div className="bg-neutral-50 dark:bg-neutral-800 p-2 rounded-lg">
                  <h4 className="font-medium text-neutral-800 dark:text-neutral-200 text-sm flex items-center mb-1">
                    <GraduationCap className="w-3 h-3 mr-1" />
                    How to Get Started
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">{field.education}</p>
                </div>
              </CardContent>
            </Card>
          ))}
          </div>
        ) : (
          <Card className="text-center py-12 mb-8">
            <CardContent>
              <Search className="w-16 h-16 text-neutral-400 dark:text-neutral-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200 mb-2">No career fields found</h3>
              <p className="text-neutral-600 dark:text-neutral-400 mb-4">
                No career fields match your search for "{careerSearchQuery}". Try searching by genre like "Traditional & Fine Arts" or "Digital Art & Design", or use keywords like "music", "video", or "photography".
              </p>
              <Button
                variant="outline"
                onClick={() => setCareerSearchQuery("")}
                data-testid="clear-career-search-no-results"
              >
                Clear Search
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
              Ready to Start Your Creative Journey?
            </h3>
            <p className="text-neutral-600 dark:text-neutral-400 mb-4">
              Browse available positions and connect with employers looking for creative talent.
            </p>
            <Button size="lg" className="mr-3" asChild data-testid="view-job-listings">
              <Link href="/opportunities">View Job Listings</Link>
            </Button>
            <Button variant="outline" size="lg" asChild data-testid="browse-artist-profiles">
              <Link href="/browse-artists">Browse Artist Profiles</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
