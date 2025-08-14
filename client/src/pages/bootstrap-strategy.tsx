import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { 
  DollarSign, 
  Zap, 
  Heart, 
  Users, 
  Briefcase, 
  Award,
  Play,
  MessageCircle,
  Shield,
  Palette,
  Video,
  BookOpen,
  TrendingUp,
  Gift,
  Coffee,
  Clock,
  CheckCircle,
  Target,
  Lightbulb,
  Rocket
} from "lucide-react";

export default function BootstrapStrategy() {
  const [phase, setPhase] = useState<'immediate' | 'month1' | 'month3' | 'month6'>('immediate');

  const bootstrapPlan = {
    immediate: {
      title: "Start Today - $0 Investment",
      duration: "Week 1-2",
      totalCost: 0,
      actions: [
        {
          category: "Platform Setup",
          icon: Rocket,
          color: "text-blue-600 bg-blue-100",
          tasks: [
            { task: "Use Replit for free hosting", cost: 0, details: "Deploy on replit.com - free tier supports 10K+ users" },
            { task: "Domain from Freenom or .tk", cost: 0, details: "Free domain for first year or use Replit subdomain" },
            { task: "GitHub for code storage", cost: 0, details: "Free private repositories, collaboration tools" }
          ]
        },
        {
          category: "No-Code MVP",
          icon: Zap,
          color: "text-purple-600 bg-purple-100", 
          tasks: [
            { task: "Build portfolio showcase with existing code", cost: 0, details: "Use current ArtConnect codebase on Replit" },
            { task: "Google Forms for artist applications", cost: 0, details: "Free form builder, automatic responses" },
            { task: "WhatsApp Business for support", cost: 0, details: "Free messaging, automated responses" }
          ]
        },
        {
          category: "Content & Community",
          icon: Users,
          color: "text-emerald-600 bg-emerald-100",
          tasks: [
            { task: "Create social media accounts", cost: 0, details: "Instagram, TikTok, Twitter for artist discovery" },
            { task: "Start Facebook/LinkedIn groups", cost: 0, details: "Build community before platform launch" },
            { task: "Document artist verification process", cost: 0, details: "Manual verification using video calls" }
          ]
        }
      ]
    },
    month1: {
      title: "First Revenue - $50-200 Investment", 
      duration: "Month 1",
      totalCost: 125,
      actions: [
        {
          category: "Basic Monetization",
          icon: DollarSign,
          color: "text-green-600 bg-green-100",
          tasks: [
            { task: "PayPal/Stripe integration", cost: 0, details: "Free setup, 2.9% transaction fees only" },
            { task: "Simple commission system", cost: 0, details: "Manual tracking in spreadsheet initially" },
            { task: "Premium domain (.com)", cost: 15, details: "Professional domain from Namecheap/GoDaddy" }
          ]
        },
        {
          category: "Growth Tools",
          icon: TrendingUp,
          color: "text-orange-600 bg-orange-100",
          tasks: [
            { task: "Mailchimp free plan", cost: 0, details: "Email marketing for up to 2K subscribers" },
            { task: "Canva Pro for content", cost: 15, details: "Professional graphics, templates, branding" },
            { task: "Google Analytics setup", cost: 0, details: "Track user behavior, conversion rates" }
          ]
        },
        {
          category: "First Partnerships",
          icon: Heart,
          color: "text-rose-600 bg-rose-100",
          tasks: [
            { task: "Local nonprofit partnerships", cost: 0, details: "Offer free artist services for testimonials" },
            { task: "Art school collaborations", cost: 0, details: "Student artist verification pipeline" },
            { task: "Coffee shop portfolio displays", cost: 25, details: "Print costs for physical portfolio showcases" }
          ]
        }
      ]
    },
    month3: {
      title: "Scale & Validate - $300-500 Investment",
      duration: "Month 2-3", 
      totalCost: 400,
      actions: [
        {
          category: "Platform Enhancement",
          icon: Shield,
          color: "text-blue-600 bg-blue-100",
          tasks: [
            { task: "Custom domain email", cost: 50, details: "Professional email addresses @artconnect.com" },
            { task: "Basic video hosting", cost: 100, details: "Vimeo Pro for tutorial content hosting" },
            { task: "Simple badge system", cost: 0, details: "Custom badges using existing design tools" }
          ]
        },
        {
          category: "Education Content",
          icon: BookOpen,
          color: "text-purple-600 bg-purple-100",
          tasks: [
            { task: "First tutorial series", cost: 0, details: "Partner with artists for revenue-share content" },
            { task: "Live streaming setup", cost: 150, details: "Basic equipment for educational streams" },
            { task: "Course platform integration", cost: 0, details: "Use Teachable free plan or YouTube" }
          ]
        },
        {
          category: "Community Building",
          icon: Users,
          color: "text-emerald-600 bg-emerald-100",
          tasks: [
            { task: "Discord server setup", cost: 0, details: "Free community platform with verification bots" },
            { task: "Artist spotlight campaigns", cost: 50, details: "Social media promotion, featured posts" },
            { task: "User feedback systems", cost: 0, details: "Google Forms, Discord feedback channels" }
          ]
        }
      ]
    },
    month6: {
      title: "Sustainable Business - $1000-2000 Investment",
      duration: "Month 4-6",
      totalCost: 1500,
      actions: [
        {
          category: "Revenue Optimization",
          icon: Target,
          color: "text-green-600 bg-green-100",
          tasks: [
            { task: "Subscription system", cost: 300, details: "Custom billing integration or Stripe Billing" },
            { task: "Advanced analytics", cost: 100, details: "Mixpanel or Amplitude for user tracking" },
            { task: "A/B testing tools", cost: 0, details: "Google Optimize for conversion optimization" }
          ]
        },
        {
          category: "Social Impact Scale",
          icon: Heart,
          color: "text-rose-600 bg-rose-100",
          tasks: [
            { task: "Impact fund setup", cost: 500, details: "Legal structure for nonprofit partnerships" },
            { task: "Grant application support", cost: 200, details: "Professional grant writing assistance" },
            { task: "Corporate outreach", cost: 0, details: "Partnership proposals to socially conscious companies" }
          ]
        },
        {
          category: "Team & Growth",
          icon: Rocket,
          color: "text-blue-600 bg-blue-100",
          tasks: [
            { task: "Part-time community manager", cost: 400, details: "Student or freelancer for social media, support" },
            { task: "Content creation budget", cost: 200, details: "Professional photos, videos, marketing materials" },
            { task: "Legal compliance", cost: 200, details: "Terms of service, privacy policy, business structure" }
          ]
        }
      ]
    }
  };

  const freeResources = [
    {
      category: "Funding & Grants",
      resources: [
        { name: "SCORE Mentorship", value: "Free business mentoring", url: "score.org" },
        { name: "SBA Resources", value: "Free startup guidance", url: "sba.gov" },
        { name: "Local Small Business Development Centers", value: "Free consulting", url: "Local SBDC" },
        { name: "Arts Council Grants", value: "$500-5000", url: "Local arts councils" },
        { name: "University Innovation Grants", value: "$1000-10000", url: "Nearby universities" }
      ]
    },
    {
      category: "Free Development Tools",
      resources: [
        { name: "Replit", value: "Free hosting + database", url: "replit.com" },
        { name: "Vercel", value: "Free frontend hosting", url: "vercel.com" },
        { name: "Supabase", value: "Free backend + database", url: "supabase.com" },
        { name: "Cloudflare", value: "Free CDN + security", url: "cloudflare.com" },
        { name: "GitHub", value: "Free code repository", url: "github.com" }
      ]
    },
    {
      category: "Marketing & Community",
      resources: [
        { name: "Buffer", value: "Free social media scheduling", url: "buffer.com" },
        { name: "Canva", value: "Free design tools", url: "canva.com" },
        { name: "Mailchimp", value: "Free email marketing (2K contacts)", url: "mailchimp.com" },
        { name: "Discord", value: "Free community platform", url: "discord.com" },
        { name: "YouTube", value: "Free video hosting", url: "youtube.com" }
      ]
    }
  ];

  const revenueTimeline = [
    { month: "Month 1", artists: 10, revenue: 50, details: "First commissions, 5% platform fee" },
    { month: "Month 2", artists: 25, revenue: 200, details: "Growing word-of-mouth, social media traction" },
    { month: "Month 3", artists: 50, revenue: 500, details: "First subscriptions, tutorial sales" },
    { month: "Month 4", artists: 100, revenue: 1200, details: "Corporate partnership, grant funding" },
    { month: "Month 5", artists: 200, revenue: 2500, details: "Education content scaling" },
    { month: "Month 6", artists: 400, revenue: 5000, details: "Break-even achieved, sustainable growth" }
  ];

  const currentPlan = bootstrapPlan[phase];

  return (
    <div className="min-h-screen bg-gray-50" data-testid="bootstrap-strategy-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Bootstrap ArtConnect with $0
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Step-by-step plan to launch and scale without upfront investment
          </p>
          
          {/* Phase Selector */}
          <div className="flex justify-center gap-2 mb-8 flex-wrap">
            {Object.entries(bootstrapPlan).map(([key, data]) => (
              <Button
                key={key}
                onClick={() => setPhase(key as any)}
                variant={phase === key ? "default" : "outline"}
                className="text-sm"
              >
                {data.title.split(' - ')[0]}
              </Button>
            ))}
          </div>
        </div>

        {/* Current Phase Overview */}
        <Card className="mb-8 border-2 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{currentPlan.title}</span>
              <Badge variant="outline" className="text-lg px-4 py-2">
                ${currentPlan.totalCost} Total
              </Badge>
            </CardTitle>
            <p className="text-gray-600">{currentPlan.duration}</p>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              {currentPlan.actions.map((action, index) => (
                <div key={index}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg ${action.color}`}>
                      <action.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold">{action.category}</h3>
                  </div>
                  <div className="space-y-3">
                    {action.tasks.map((task, idx) => (
                      <div key={idx} className="border rounded-lg p-3 bg-white">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-sm">{task.task}</h4>
                          <Badge variant={task.cost === 0 ? "secondary" : "outline"} className="text-xs">
                            {task.cost === 0 ? 'FREE' : `$${task.cost}`}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600">{task.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue Projection */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-green-600" />
              Revenue Timeline - Bootstrap to Profitability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {revenueTimeline.map((data, index) => (
                <div key={index} className="border rounded-lg p-4 bg-gradient-to-br from-green-50 to-blue-50">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold">{data.month}</h4>
                    <Badge className="bg-green-100 text-green-700">${data.revenue}</Badge>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    {data.artists} artists • ${data.revenue} revenue
                  </div>
                  <p className="text-xs text-gray-500">{data.details}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 bg-green-100 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Key Success Factors</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Start with manual processes, automate as you grow</li>
                <li>• Focus on artist quality over quantity initially</li>
                <li>• Use social proof and testimonials for marketing</li>
                <li>• Partner with nonprofits for credibility and PR</li>
                <li>• Reinvest all early revenue into growth</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Free Resources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Gift className="w-6 h-6 text-purple-600" />
              Free Resources & Tools
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid lg:grid-cols-3 gap-6">
              {freeResources.map((category, index) => (
                <div key={index}>
                  <h4 className="font-semibold mb-4 text-gray-900">{category.category}</h4>
                  <div className="space-y-3">
                    {category.resources.map((resource, idx) => (
                      <div key={idx} className="border rounded-lg p-3 bg-white hover:shadow-md transition-shadow">
                        <div className="font-medium text-sm text-gray-900">{resource.name}</div>
                        <div className="text-xs text-gray-600">{resource.value}</div>
                        <div className="text-xs text-blue-600 mt-1">{resource.url}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Plan */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-blue-600" />
              Your Next Steps (Start Today)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">This Week</h4>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                  <li>Deploy current ArtConnect code on Replit (free)</li>
                  <li>Create social media accounts for artist outreach</li>
                  <li>Set up Google Forms for artist applications</li>
                  <li>Contact 5 local artists for initial partnerships</li>
                  <li>Write first social media posts about your mission</li>
                </ol>
              </div>
              <div>
                <h4 className="font-semibold mb-3">This Month</h4>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                  <li>Get first 10 verified artists on platform</li>
                  <li>Set up PayPal for commission payments</li>
                  <li>Partner with one local nonprofit</li>
                  <li>Create first educational content (video/blog)</li>
                  <li>Apply for local small business grants</li>
                </ol>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Bootstrap Success Formula</h4>
              <p className="text-sm text-blue-700">
                Start with <strong>0 investment</strong> → Get first <strong>$50 revenue</strong> in week 2 → 
                Reinvest 100% into growth → Reach <strong>$5000/month</strong> by month 6 → 
                Then consider seeking investment for acceleration.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <AIAssistant />
    </div>
  );
}