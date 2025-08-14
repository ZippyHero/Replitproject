import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { 
  DollarSign, 
  Server, 
  Users, 
  GraduationCap,
  Heart,
  TrendingUp,
  Shield,
  Zap,
  BookOpen,
  Video,
  Cloud,
  Code,
  Headphones,
  BarChart3,
  AlertCircle
} from "lucide-react";

export default function OperationalCosts() {
  const [timeframe, setTimeframe] = useState<'monthly' | 'annual'>('monthly');
  const [userScale, setUserScale] = useState<'startup' | 'growth' | 'scale'>('startup');

  const costBreakdown = {
    startup: {
      users: "0-10K users",
      infrastructure: {
        hosting: { cost: 500, desc: "Replit deployments, CDN, database" },
        storage: { cost: 200, desc: "Object storage for portfolios/media" },
        streaming: { cost: 800, desc: "Live streaming infrastructure" },
        security: { cost: 300, desc: "SSL, monitoring, backup systems" }
      },
      development: {
        team: { cost: 15000, desc: "2 developers + 1 designer (contractors)" },
        tools: { cost: 500, desc: "Development tools, licenses, APIs" },
        testing: { cost: 300, desc: "QA testing, user feedback systems" }
      },
      education: {
        content: { cost: 3000, desc: "Expert instructor payments" },
        production: { cost: 1500, desc: "Video editing, course materials" },
        platform: { cost: 400, desc: "Learning management system" }
      },
      socialImpact: {
        fund: { cost: 2000, desc: "Initial impact fund seeding" },
        verification: { cost: 800, desc: "Artist verification process" },
        partnerships: { cost: 500, desc: "Nonprofit partnership development" }
      },
      operations: {
        marketing: { cost: 2000, desc: "User acquisition, social media" },
        legal: { cost: 800, desc: "Terms, privacy, compliance" },
        support: { cost: 1200, desc: "Customer support tools/staff" }
      }
    },
    growth: {
      users: "10K-100K users",
      infrastructure: {
        hosting: { cost: 2000, desc: "Scaled hosting, multiple regions" },
        storage: { cost: 800, desc: "Increased media storage needs" },
        streaming: { cost: 3000, desc: "HD streaming, multiple concurrent streams" },
        security: { cost: 800, desc: "Enhanced security, compliance" }
      },
      development: {
        team: { cost: 35000, desc: "5 developers + 2 designers + 1 PM" },
        tools: { cost: 1200, desc: "Advanced dev tools, analytics" },
        testing: { cost: 800, desc: "Automated testing, user research" }
      },
      education: {
        content: { cost: 8000, desc: "Multiple expert instructors" },
        production: { cost: 4000, desc: "Professional video production" },
        platform: { cost: 1000, desc: "Advanced LMS features" }
      },
      socialImpact: {
        fund: { cost: 10000, desc: "Growing impact fund contributions" },
        verification: { cost: 2000, desc: "Scaled verification team" },
        partnerships: { cost: 1500, desc: "Corporate partnership development" }
      },
      operations: {
        marketing: { cost: 8000, desc: "Performance marketing, events" },
        legal: { cost: 2000, desc: "Expanded legal compliance" },
        support: { cost: 4000, desc: "Dedicated support team" }
      }
    },
    scale: {
      users: "100K+ users",
      infrastructure: {
        hosting: { cost: 8000, desc: "Enterprise hosting, global CDN" },
        storage: { cost: 3000, desc: "Massive media storage, backup" },
        streaming: { cost: 12000, desc: "Enterprise streaming platform" },
        security: { cost: 2000, desc: "Enterprise security, SOC compliance" }
      },
      development: {
        team: { cost: 80000, desc: "15+ person engineering team" },
        tools: { cost: 3000, desc: "Enterprise tools, infrastructure" },
        testing: { cost: 2000, desc: "Comprehensive QA, security testing" }
      },
      education: {
        content: { cost: 25000, desc: "Premium instructor network" },
        production: { cost: 10000, desc: "Studio-quality production" },
        platform: { cost: 3000, desc: "Custom education platform" }
      },
      socialImpact: {
        fund: { cost: 50000, desc: "Major impact fund operations" },
        verification: { cost: 5000, desc: "Automated + human verification" },
        partnerships: { cost: 8000, desc: "Corporate partnership team" }
      },
      operations: {
        marketing: { cost: 30000, desc: "Full marketing team, campaigns" },
        legal: { cost: 5000, desc: "Legal team, compliance officers" },
        support: { cost: 12000, desc: "24/7 support, multiple languages" }
      }
    }
  };

  const currentCosts = costBreakdown[userScale];
  
  const calculateTotal = (category: any) => {
    return Object.values(category).reduce((sum: number, item: any) => sum + item.cost, 0);
  };

  const totalMonthlyCost = Object.values(currentCosts)
    .filter(category => typeof category === 'object' && 'cost' in Object.values(category)[0])
    .reduce((sum, category) => sum + calculateTotal(category), 0);

  const revenueProjections = {
    startup: { monthly: 5000, break_even_months: 6 },
    growth: { monthly: 25000, break_even_months: 4 },
    scale: { monthly: 150000, break_even_months: 2 }
  };

  const investmentNeeds = {
    startup: {
      seed: 200000,
      runway: 12,
      description: "Build MVP, establish core team, initial user base"
    },
    growth: {
      seed: 1000000,
      runway: 18,
      description: "Scale team, expand features, marketing push"
    },
    scale: {
      seed: 5000000,
      runway: 24,
      description: "International expansion, enterprise features"
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="operational-costs-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ArtConnect Operational Cost Analysis
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Real-world budget planning for education and social impact focus
          </p>
          
          {/* Scale Selector */}
          <div className="flex justify-center gap-4 mb-8">
            {Object.entries(costBreakdown).map(([scale, data]) => (
              <Button
                key={scale}
                onClick={() => setUserScale(scale as any)}
                variant={userScale === scale ? "default" : "outline"}
                className="capitalize"
              >
                {scale} ({data.users})
              </Button>
            ))}
          </div>
        </div>

        {/* Cost Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="text-center">
            <CardContent className="pt-6">
              <DollarSign className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                ${totalMonthlyCost.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Monthly Operating Cost</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="pt-6">
              <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                ${(totalMonthlyCost * 12).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Annual Operating Cost</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="pt-6">
              <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {currentCosts.users}
              </div>
              <div className="text-sm text-gray-600">Target User Base</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="pt-6">
              <BarChart3 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                ${revenueProjections[userScale].monthly.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Projected Monthly Revenue</div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Cost Breakdown */}
        <div className="space-y-6 mb-8">
          {/* Infrastructure Costs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Server className="w-6 h-6 text-blue-600" />
                Infrastructure & Technology
                <Badge variant="outline">${calculateTotal(currentCosts.infrastructure).toLocaleString()}/month</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(currentCosts.infrastructure).map(([key, item]) => (
                  <div key={key} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium capitalize">{key}</div>
                      <div className="text-sm text-gray-600">{item.desc}</div>
                    </div>
                    <div className="font-semibold">${item.cost}/mo</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Development Team */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Code className="w-6 h-6 text-purple-600" />
                Development Team
                <Badge variant="outline">${calculateTotal(currentCosts.development).toLocaleString()}/month</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(currentCosts.development).map(([key, item]) => (
                  <div key={key} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium capitalize">{key}</div>
                      <div className="text-sm text-gray-600">{item.desc}</div>
                    </div>
                    <div className="font-semibold">${item.cost}/mo</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Education Platform */}
          <Card className="border-2 border-emerald-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <GraduationCap className="w-6 h-6 text-emerald-600" />
                Education Platform Investment
                <Badge variant="outline" className="bg-emerald-50">${calculateTotal(currentCosts.education).toLocaleString()}/month</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(currentCosts.education).map(([key, item]) => (
                  <div key={key} className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
                    <div>
                      <div className="font-medium capitalize">{key}</div>
                      <div className="text-sm text-gray-600">{item.desc}</div>
                    </div>
                    <div className="font-semibold">${item.cost}/mo</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-4 bg-emerald-100 rounded-lg">
                <div className="text-sm text-emerald-800">
                  <strong>ROI Potential:</strong> Education content typically generates 3-5x revenue vs. cost through course sales, subscriptions, and premium memberships.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Social Impact */}
          <Card className="border-2 border-rose-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Heart className="w-6 h-6 text-rose-600" />
                Social Impact Programs
                <Badge variant="outline" className="bg-rose-50">${calculateTotal(currentCosts.socialImpact).toLocaleString()}/month</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(currentCosts.socialImpact).map(([key, item]) => (
                  <div key={key} className="flex justify-between items-center p-3 bg-rose-50 rounded-lg">
                    <div>
                      <div className="font-medium capitalize">{key}</div>
                      <div className="text-sm text-gray-600">{item.desc}</div>
                    </div>
                    <div className="font-semibold">${item.cost}/mo</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-4 bg-rose-100 rounded-lg">
                <div className="text-sm text-rose-800">
                  <strong>Strategic Value:</strong> Social impact programs attract corporate partnerships, grants, and premium users willing to pay for purpose-driven platform access.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Operations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-gray-600" />
                Operations & Marketing
                <Badge variant="outline">${calculateTotal(currentCosts.operations).toLocaleString()}/month</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(currentCosts.operations).map(([key, item]) => (
                  <div key={key} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium capitalize">{key}</div>
                      <div className="text-sm text-gray-600">{item.desc}</div>
                    </div>
                    <div className="font-semibold">${item.cost}/mo</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Investment & Funding Needs */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-yellow-600" />
              Investment Requirements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              {Object.entries(investmentNeeds).map(([phase, data]) => (
                <div key={phase} className={`p-4 rounded-lg border-2 ${
                  phase === userScale ? 'border-blue-200 bg-blue-50' : 'border-gray-200'
                }`}>
                  <h4 className="font-semibold text-lg capitalize mb-2">{phase} Phase</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-2xl font-bold text-blue-600">
                        ${data.seed.toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-600 ml-2">initial investment</span>
                    </div>
                    <div>
                      <span className="font-medium">{data.runway} months</span>
                      <span className="text-sm text-gray-600 ml-2">runway</span>
                    </div>
                    <p className="text-sm text-gray-600">{data.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Break-even Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-green-600" />
              Break-Even Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold mb-4">Current Phase: {userScale.charAt(0).toUpperCase() + userScale.slice(1)}</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Monthly Costs:</span>
                    <span className="font-semibold">${totalMonthlyCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Projected Revenue:</span>
                    <span className="font-semibold text-green-600">${revenueProjections[userScale].monthly.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span>Monthly Profit/Loss:</span>
                    <span className={`font-semibold ${
                      revenueProjections[userScale].monthly - totalMonthlyCost > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ${(revenueProjections[userScale].monthly - totalMonthlyCost).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Break-even Timeline:</span>
                    <span className="font-semibold">{revenueProjections[userScale].break_even_months} months</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-3 text-blue-800">Key Financial Insights</h4>
                <ul className="text-sm space-y-2 text-blue-700">
                  <li>• Education content has highest ROI potential (3-5x)</li>
                  <li>• Social impact attracts corporate partnerships</li>
                  <li>• Streaming features justify premium pricing</li>
                  <li>• Human verification creates competitive moat</li>
                  <li>• Multiple revenue streams reduce risk</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <AIAssistant />
    </div>
  );
}