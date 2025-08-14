import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { 
  DollarSign, 
  Star, 
  Crown, 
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
  Gift
} from "lucide-react";

export default function MonetizationStrategy() {
  const [selectedTier, setSelectedTier] = useState<string>('creator');

  const revenueStreams = [
    {
      category: "Subscription Tiers",
      icon: Crown,
      color: "text-purple-600 bg-purple-100",
      strategies: [
        {
          name: "ArtConnect Basic",
          price: "Free",
          features: ["Basic portfolio", "Join 3 projects/month", "Community access", "Human verification"],
          target: "New artists getting started"
        },
        {
          name: "Creator Pro",
          price: "$9.99/month",
          features: ["Unlimited projects", "Advanced analytics", "Priority support", "Custom badges", "Live streaming", "Tutorial uploads"],
          target: "Active professional artists"
        },
        {
          name: "Impact Partner",
          price: "$19.99/month", 
          features: ["All Creator Pro features", "Social impact project matching", "Nonprofit collaboration tools", "Revenue sharing bonuses", "Exclusive mentorship"],
          target: "Artists focused on social impact"
        },
        {
          name: "Studio Enterprise",
          price: "$49.99/month",
          features: ["Team collaboration", "Client management", "White-label portfolios", "Advanced project tracking", "Custom integrations"],
          target: "Art studios and agencies"
        }
      ]
    },
    {
      category: "Badge & Recognition System",
      icon: Award,
      color: "text-emerald-600 bg-emerald-100",
      strategies: [
        {
          name: "Verification Badges",
          price: "$2.99 each",
          features: ["Human-Verified Artist", "Social Impact Champion", "Master Mentor", "Community Leader"],
          target: "Artists wanting credibility"
        },
        {
          name: "Achievement Badges",
          price: "Earned/Purchased",
          features: ["Project Milestone badges", "Skill mastery badges", "Community contribution badges", "Special event badges"],
          target: "Gamification and recognition"
        }
      ]
    },
    {
      category: "Live Streaming Features",
      icon: Video,
      color: "text-blue-600 bg-blue-100",
      strategies: [
        {
          name: "Stream Pro Tools",
          price: "$4.99/month",
          features: ["HD streaming", "Screen recording", "Virtual backgrounds", "Multi-camera support", "Stream scheduling"],
          target: "Artists doing live tutorials"
        },
        {
          name: "Super Chat & Tips",
          price: "30% platform fee",
          features: ["Highlighted messages", "Virtual gifts", "Tip jar", "Fan funding", "Creator appreciation"],
          target: "Revenue sharing with creators"
        }
      ]
    },
    {
      category: "Commission & Transaction Fees",
      icon: DollarSign,
      color: "text-rose-600 bg-rose-100",
      strategies: [
        {
          name: "Platform Commission",
          price: "5% of transaction",
          features: ["Payment processing", "Dispute resolution", "Secure escrow", "Invoice generation"],
          target: "All paid commissions"
        },
        {
          name: "Premium Listings",
          price: "$9.99/listing",
          features: ["Featured placement", "Enhanced visibility", "Priority in search", "Analytics boost"],
          target: "Artists wanting more exposure"
        }
      ]
    },
    {
      category: "Educational Content",
      icon: BookOpen,
      color: "text-orange-600 bg-orange-100",
      strategies: [
        {
          name: "Masterclass Access",
          price: "$29.99/course",
          features: ["Expert-led courses", "Interactive workshops", "Certification", "1-on-1 mentorship"],
          target: "Skill development revenue"
        },
        {
          name: "Learning Subscription",
          price: "$14.99/month",
          features: ["Unlimited course access", "New content weekly", "Learning paths", "Progress tracking"],
          target: "Continuous learning model"
        }
      ]
    },
    {
      category: "Social Impact Features",
      icon: Heart,
      color: "text-pink-600 bg-pink-100",
      strategies: [
        {
          name: "Impact Fund Contributions",
          price: "Optional 1-3%",
          features: ["Nonprofit project funding", "Community initiative support", "Scholarship programs", "Impact tracking"],
          target: "Voluntary social impact"
        },
        {
          name: "Corporate Partnerships",
          price: "Revenue sharing",
          features: ["Brand collaboration tools", "CSR project matching", "Impact reporting", "Enterprise solutions"],
          target: "B2B revenue stream"
        }
      ]
    }
  ];

  const competitorAnalysis = [
    {
      platform: "VGen",
      model: "5% commission only",
      limitations: "No subscription, limited features, invite-only",
      opportunity: "We offer more revenue streams + open access"
    },
    {
      platform: "Discord Nitro",
      model: "$9.99/month for premium features",
      limitations: "Not art-focused, no monetization for creators",
      opportunity: "Art-specific features + creator monetization"
    },
    {
      platform: "Reddit Premium",
      model: "$5.99/month for ad-free + badges",
      limitations: "Limited creator revenue sharing",
      opportunity: "Direct creator support + better revenue split"
    },
    {
      platform: "Patreon",
      model: "5-12% platform fees",
      limitations: "No verification, no live streaming, no social impact",
      opportunity: "Lower fees + unique positioning"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50" data-testid="monetization-strategy-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ArtConnect Monetization Strategy
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Multiple revenue streams that support artists and create sustainable platform growth
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">$15M+</div>
              <div className="text-sm text-gray-600">Projected Annual Revenue</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-600">6</div>
              <div className="text-sm text-gray-600">Revenue Streams</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">70%</div>
              <div className="text-sm text-gray-600">Creator Revenue Share</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-rose-600">5%</div>
              <div className="text-sm text-gray-600">Platform Commission</div>
            </div>
          </div>
        </div>

        {/* Revenue Streams */}
        <div className="space-y-8 mb-12">
          {revenueStreams.map((stream, index) => (
            <Card key={index} className="border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${stream.color}`}>
                    <stream.icon className="w-6 h-6" />
                  </div>
                  <span>{stream.category}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {stream.strategies.map((strategy, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold text-gray-900">{strategy.name}</h4>
                        <Badge variant="outline" className="font-medium">
                          {strategy.price}
                        </Badge>
                      </div>
                      <ul className="text-sm text-gray-600 space-y-1 mb-3">
                        {strategy.features.map((feature, fidx) => (
                          <li key={fidx} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-gray-500 italic">{strategy.target}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Competitive Analysis */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              Competitive Analysis & Market Opportunity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {competitorAnalysis.map((comp, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">{comp.platform}</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Model:</span>
                      <span className="text-gray-600 ml-2">{comp.model}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Limitations:</span>
                      <span className="text-gray-600 ml-2">{comp.limitations}</span>
                    </div>
                    <div>
                      <span className="font-medium text-emerald-700">Our Opportunity:</span>
                      <span className="text-emerald-600 ml-2">{comp.opportunity}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Implementation Roadmap */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-yellow-600" />
              Implementation Roadmap
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-lg border">
                <Badge className="bg-emerald-100 text-emerald-700">Phase 1</Badge>
                <div>
                  <h4 className="font-semibold">Basic Subscriptions & Commission System</h4>
                  <p className="text-sm text-gray-600">Launch Creator Pro tier, implement 5% commission, basic badge system</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border">
                <Badge className="bg-blue-100 text-blue-700">Phase 2</Badge>
                <div>
                  <h4 className="font-semibold">Live Streaming & Enhanced Features</h4>
                  <p className="text-sm text-gray-600">Add streaming capabilities, super chat, advanced analytics, premium listings</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-4 bg-purple-50 rounded-lg border">
                <Badge className="bg-purple-100 text-purple-700">Phase 3</Badge>
                <div>
                  <h4 className="font-semibold">Educational Platform & Social Impact</h4>
                  <p className="text-sm text-gray-600">Launch masterclasses, impact fund, corporate partnerships, enterprise features</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <AIAssistant />
    </div>
  );
}