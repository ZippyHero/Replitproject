import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { ExternalLink, Database, TrendingUp, DollarSign, Calendar, Globe } from "lucide-react";
import { Link } from "wouter";

export default function Sources() {
  return (
    <div className="min-h-screen bg-neutral-50" data-testid="sources-page">
      <AIAssistant />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Database className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-neutral-800">Data Sources & Research</h1>
          </div>
          <p className="text-lg text-neutral-600 max-w-3xl">
            All creative career data, salary ranges, and industry insights are sourced from authoritative 
            industry reports, government statistics, and professional platforms. Last updated: January 2025
          </p>
        </div>

        <div className="grid gap-6">
          {/* Primary Government Sources */}
          <Card className="border-2 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="w-5 h-5 text-blue-600" />
                <span>Government & Official Statistics</span>
                <Badge variant="outline" className="bg-blue-100 text-blue-800">Primary Sources</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">U.S. Bureau of Labor Statistics (BLS)</h4>
                  <p className="text-sm text-neutral-600">
                    Official salary data for graphic designers ($37,600-$103,030), 
                    special effects artists ($57,220-$174,630), and film/video editors ($39,170-$145,900)
                  </p>
                  <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                    <a href="https://www.bls.gov/ooh/arts-and-design/" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      BLS Occupational Outlook Handbook
                    </a>
                  </Button>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">Occupational Employment Statistics</h4>
                  <p className="text-sm text-neutral-600">
                    Median salary data updated May 2024, including 21,100 annual graphic design openings 
                    and 6,700 animator positions
                  </p>
                  <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                    <a href="https://www.bls.gov/oes/" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      OES Data
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Industry Research Sources */}
          <Card className="border-2 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span>Industry Research & Analysis</span>
                <Badge variant="outline" className="bg-green-100 text-green-800">2024-2025 Data</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">Graphic Design USA</h4>
                  <p className="text-sm text-neutral-600">
                    2024 salary trends, creative industry employment data, and emerging role analysis. 
                    Source for motion graphics demand and AI integration trends.
                  </p>
                  <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                    <a href="https://gdusa.com/career/" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      GDUSA Career Research
                    </a>
                  </Button>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">Robert Half Creative Salary Guide</h4>
                  <p className="text-sm text-neutral-600">
                    2025 marketing and creative hiring trends, in-demand roles analysis, 
                    and specialized salary data for UX/UI designers and content creators.
                  </p>
                  <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                    <a href="https://www.roberthalf.com/us/en/insights/research" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Robert Half Research
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Technology & Platform Sources */}
          <Card className="border-2 border-purple-200 bg-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-purple-600" />
                <span>Salary Platforms & Job Market Data</span>
                <Badge variant="outline" className="bg-purple-100 text-purple-800">Live Data</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">ZipRecruiter & Salary.com</h4>
                  <p className="text-sm text-neutral-600">
                    Real-time salary data for video animators ($21.88-$63.94/hour), 
                    digital artists ($24-$81/hour), and 11,577+ active creative job listings.
                  </p>
                  <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                    <a href="https://www.ziprecruiter.com/Jobs/Digital-Artist" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Live Job Market Data
                    </a>
                  </Button>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">Web3.career & Fiverr Market Analysis</h4>
                  <p className="text-sm text-neutral-600">
                    NFT artist opportunities (5,826+ jobs), blockchain creative roles ($30-210K range), 
                    and emerging technology creative positions.
                  </p>
                  <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                    <a href="https://web3.career/nft-jobs" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Web3 Creative Jobs
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Educational & Professional Sources */}
          <Card className="border-2 border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-amber-600" />
                <span>Educational Institutions & Professional Organizations</span>
                <Badge variant="outline" className="bg-amber-100 text-amber-800">Academic Sources</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">Research.com Career Analysis</h4>
                  <p className="text-sm text-neutral-600">
                    Comprehensive art and design career guide covering education requirements, 
                    growth projections, and detailed role descriptions for traditional and digital arts.
                  </p>
                  <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                    <a href="https://research.com/careers/art-and-design-careers" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Academic Career Research
                    </a>
                  </Button>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">World Economic Forum</h4>
                  <p className="text-sm text-neutral-600">
                    Future of Jobs Report 2025, skills transformation data showing 39% of creative skills 
                    expected to change by 2030 due to AI and technology integration.
                  </p>
                  <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                    <a href="https://www.weforum.org/reports/the-future-of-jobs-report-2025/" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Future of Jobs Report
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Methodology */}
          <Card className="border-2 border-neutral-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-neutral-600" />
                <span>Data Methodology & Quality Standards</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">Salary Data Sources</h4>
                  <ul className="text-sm text-neutral-600 space-y-1">
                    <li>• U.S. Bureau of Labor Statistics (Primary)</li>
                    <li>• ZipRecruiter live market data</li>
                    <li>• Salary.com industry surveys</li>
                    <li>• Robert Half salary guides</li>
                    <li>• Glassdoor company reports</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">Growth Rate Calculations</h4>
                  <ul className="text-sm text-neutral-600 space-y-1">
                    <li>• BLS 10-year employment projections</li>
                    <li>• Industry hiring trend analysis</li>
                    <li>• Technology adoption impact studies</li>
                    <li>• Market demand indicators</li>
                    <li>• Regional variation analysis</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-neutral-800">Quality Assurance</h4>
                  <ul className="text-sm text-neutral-600 space-y-1">
                    <li>• Cross-referenced multiple sources</li>
                    <li>• Updated January 2025</li>
                    <li>• Geographic adjustments included</li>
                    <li>• Experience level differentiation</li>
                    <li>• Industry sector variations</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Important Notes */}
          <Card className="border-l-4 border-l-blue-500 bg-blue-50">
            <CardContent className="p-6">
              <h3 className="font-semibold text-neutral-800 mb-3">Important Notes</h3>
              <div className="space-y-2 text-sm text-neutral-700">
                <p>
                  <strong>Salary Ranges:</strong> Reflect geographic variations, experience levels, and industry sectors. 
                  California and New York markets typically pay 20-40% above national averages.
                </p>
                <p>
                  <strong>Growth Rates:</strong> Based on 2024-2034 BLS projections and industry analysis. 
                  AI integration and remote work trends significantly impact certain creative roles.
                </p>
                <p>
                  <strong>Emerging Roles:</strong> NFT artists, AI prompt engineers, and VR content creators represent 
                  new career paths with limited historical data. Ranges based on current market analysis.
                </p>
                <p>
                  <strong>Traditional Arts:</strong> Income can be highly variable and project-based. 
                  Ranges include both employed positions and successful freelance/commission work.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Back to Careers Button */}
          <div className="text-center pt-6">
            <Link href="/jobs">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Back to Creative Careers Hub
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}