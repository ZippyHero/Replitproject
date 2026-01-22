import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { 
  BookOpen, 
  Palette, 
  Briefcase, 
  ShoppingCart, 
  MessageSquare, 
  User, 
  Upload, 
  Search,
  CreditCard,
  Shield,
  HelpCircle,
  ArrowRight
} from "lucide-react";
import { Link } from "wouter";

export default function UserGuide() {
  const sections = [
    {
      id: "getting-started",
      icon: <BookOpen className="w-6 h-6" />,
      title: "Getting Started",
      color: "bg-blue-500",
      content: [
        { title: "Create an Account", description: "Sign up with your email or use Replit authentication to get started." },
        { title: "Choose Your Role", description: "Select whether you're an Artist, Client, or Employer to customize your experience." },
        { title: "Complete Your Profile", description: "Add your bio, skills, and profile picture to stand out." }
      ]
    },
    {
      id: "for-artists",
      icon: <Palette className="w-6 h-6" />,
      title: "For Artists",
      color: "bg-purple-500",
      content: [
        { title: "Build Your Portfolio", description: "Upload your best work to showcase your skills. You can add images, audio clips, and video trailers." },
        { title: "Set Visibility", description: "Choose which pieces are public or private. Public works appear in the gallery." },
        { title: "Apply for Jobs", description: "Browse opportunities and apply with a personalized message." },
        { title: "Respond to Commissions", description: "Find commission requests from clients looking for custom work." }
      ]
    },
    {
      id: "for-clients",
      icon: <ShoppingCart className="w-6 h-6" />,
      title: "For Clients & Collectors",
      color: "bg-emerald-500",
      content: [
        { title: "Browse the Gallery", description: "Explore artwork from verified artists across various styles and mediums." },
        { title: "Purchase Artwork", description: "Click 'Add to Cart' on any available piece and checkout securely." },
        { title: "Post Commissions", description: "Describe your project and budget to receive proposals from artists." },
        { title: "Message Artists", description: "Contact artists directly to discuss custom work or ask questions." }
      ]
    },
    {
      id: "for-employers",
      icon: <Briefcase className="w-6 h-6" />,
      title: "For Employers",
      color: "bg-amber-500",
      content: [
        { title: "Post Job Listings", description: "Create detailed job postings with requirements, budget, and category." },
        { title: "Review Applications", description: "View artist portfolios and applications from the 'My Postings' page." },
        { title: "Hire Talent", description: "Connect with artists who match your project needs." }
      ]
    },
    {
      id: "gallery",
      icon: <Search className="w-6 h-6" />,
      title: "Using the Gallery",
      color: "bg-pink-500",
      content: [
        { title: "Browse & Filter", description: "Use category filters and search to find specific styles or artists." },
        { title: "View Details", description: "Click any artwork to see full details, pricing, and artist information." },
        { title: "Play Media", description: "Artwork with audio or video companions shows play buttons - click to preview." },
        { title: "Save Favorites", description: "Bookmark pieces you love to find them later in your saved items." }
      ]
    },
    {
      id: "opportunities",
      icon: <Briefcase className="w-6 h-6" />,
      title: "Finding Opportunities",
      color: "bg-indigo-500",
      content: [
        { title: "Jobs Tab", description: "Browse job listings posted by employers seeking creative talent." },
        { title: "Commissions Tab", description: "Find clients looking for custom artwork and creative projects." },
        { title: "Apply with Confidence", description: "Each listing shows requirements, budget range, and deadline." }
      ]
    },
    {
      id: "payments",
      icon: <CreditCard className="w-6 h-6" />,
      title: "Payments & Checkout",
      color: "bg-green-500",
      content: [
        { title: "Secure Checkout", description: "All payments are processed securely through Stripe." },
        { title: "Cart Management", description: "Add multiple items to your cart before checking out." },
        { title: "Order History", description: "View your past purchases in your profile." }
      ]
    },
    {
      id: "messaging",
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Messaging",
      color: "bg-cyan-500",
      content: [
        { title: "Start a Conversation", description: "Click 'Message' on any artist's profile to start chatting." },
        { title: "Inbox", description: "Access all your conversations from the Messages icon in the navigation." },
        { title: "Notifications", description: "Get notified when you receive new messages." }
      ]
    },
    {
      id: "ai-assistant",
      icon: <HelpCircle className="w-6 h-6" />,
      title: "AI Career Assistant",
      color: "bg-violet-500",
      content: [
        { title: "Ask Questions", description: "Click the chat bubble in the corner to ask about careers, art, or the platform." },
        { title: "Get Guidance", description: "Receive personalized advice on career paths, salaries, and skill development." },
        { title: "Platform Help", description: "Ask about how to use any feature on ArtConnect." }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      <Helmet>
        <title>User Guide - ArtConnect</title>
        <meta name="description" content="Learn how to use ArtConnect - your complete guide to finding creative jobs, buying artwork, and building your artistic career." />
      </Helmet>
      
      <AIAssistant />
      <Navigation />

      <section className="relative bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 mb-4">
              <BookOpen className="w-4 h-4 mr-1" />
              Help Center
            </Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-neutral-800 mb-4">
              User Guide
            </h1>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Everything you need to know about using ArtConnect to find opportunities, buy artwork, and grow your creative career.
            </p>
          </div>
        </div>
      </section>

      <section className="py-8 border-b bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="px-4 py-2 rounded-full text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                {section.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {sections.map((section) => (
            <Card key={section.id} id={section.id} className="scroll-mt-24">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-lg ${section.color} text-white`}>
                    {section.icon}
                  </div>
                  <CardTitle className="text-2xl">{section.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {section.content.map((item, index) => (
                    <div key={index} className="flex gap-3 p-4 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-colors">
                      <ArrowRight className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-neutral-800">{item.title}</h4>
                        <p className="text-neutral-600">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
            <CardContent className="p-8 text-center">
              <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-neutral-800 mb-2">Still Need Help?</h3>
              <p className="text-neutral-600 mb-4">
                Our AI assistant is always available to answer your questions. Click the chat bubble in the corner!
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link href="/about" className="text-primary hover:underline font-medium">
                  About Us
                </Link>
                <Link href="/rules" className="text-primary hover:underline font-medium">
                  Community Guidelines
                </Link>
                <Link href="/learn" className="text-primary hover:underline font-medium">
                  Career Resources
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
