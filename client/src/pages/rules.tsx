import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Shield, Users, BookOpen, Heart, AlertTriangle, CheckCircle } from "lucide-react";

export default function Rules() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Shield className="w-16 h-16 mx-auto mb-6" />
          <h1 className="text-4xl font-bold mb-4" data-testid="rules-title">
            Community Guidelines & Rules
          </h1>
          <p className="text-xl opacity-90 max-w-3xl mx-auto" data-testid="rules-subtitle">
            Creating a safe, respectful, and authentic creative community for all users
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-8">
          
          {/* Core Values */}
          <Card data-testid="core-values-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Heart className="w-6 h-6 text-red-500" />
                Our Core Values
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Users className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                  <h3 className="font-semibold text-blue-900">Human-First</h3>
                  <p className="text-sm text-blue-700">100% verified human creativity</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <BookOpen className="w-8 h-8 mx-auto mb-2 text-green-600" />
                  <h3 className="font-semibold text-green-900">Educational</h3>
                  <p className="text-sm text-green-700">Learning and skill development</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Heart className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                  <h3 className="font-semibold text-purple-900">Social Impact</h3>
                  <p className="text-sm text-purple-700">Supporting meaningful causes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Community Rules */}
          <Card data-testid="community-rules-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-500" />
                Community Rules
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                
                {/* Respectful Interaction */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-blue-900">1. Respectful Interaction</h3>
                  <ul className="space-y-2 ml-4">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Treat all community members with respect and professionalism</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Communicate clearly and constructively in all interactions</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Provide honest feedback and maintain professional standards</span>
                    </li>
                  </ul>
                </div>

                {/* Authentic Content */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-blue-900">2. Authentic Human Content Only</h3>
                  <ul className="space-y-2 ml-4">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>All artwork and creative content must be 100% human-created</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 mt-1 flex-shrink-0" />
                      <span>AI-generated content is strictly prohibited</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Artists must verify their work through our authentication process</span>
                    </li>
                  </ul>
                </div>

                {/* Professional Conduct */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-blue-900">3. Professional Conduct</h3>
                  <ul className="space-y-2 ml-4">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Honor all project commitments and deadlines</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Maintain transparent pricing and project scope discussions</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Resolve disputes through our mediation system</span>
                    </li>
                  </ul>
                </div>

                {/* Content Standards */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-blue-900">4. Content Standards & Safety</h3>
                  <ul className="space-y-2 ml-4">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Submit only original work or properly licensed content</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 mt-1 flex-shrink-0" />
                      <span>No plagiarism, copyright infringement, or stolen artwork</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 mt-1 flex-shrink-0" />
                      <span><strong>Child Safety:</strong> No content depicting children in sexual, suggestive, or fetish contexts</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 mt-1 flex-shrink-0" />
                      <span><strong>Adult Content:</strong> No pornography or fetish content. Tasteful artistic nudity (life drawing) is permitted for adults only</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 mt-1 flex-shrink-0" />
                      <span><strong>Harmful Content:</strong> No hateful, threatening, or content that promotes harm to individuals or groups</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Maintain high quality standards and appropriate content in all submissions</span>
                    </li>
                  </ul>
                </div>

                {/* Social Impact Focus */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-blue-900">5. Social Impact Commitment</h3>
                  <ul className="space-y-2 ml-4">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Support our goal of 20% social impact projects</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Participate in educational and mentorship opportunities</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                      <span>Contribute to community learning initiatives</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Content Guidelines */}
          <Card data-testid="detailed-content-guidelines">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-red-500" />
                Detailed Content Guidelines
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-red-900 mb-3">Child Safety (Zero Tolerance)</h4>
                  <div className="bg-red-50 border-l-4 border-red-400 p-4">
                    <ul className="space-y-2 text-red-800">
                      <li>• No depictions of children in sexual, suggestive, or fetish contexts</li>
                      <li>• No sexualized drawings, photos, or artistic representations of minors</li>
                      <li>• Life drawing and artistic nudity must feature adults only</li>
                      <li>• Violations result in immediate permanent account termination</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-orange-900 mb-3">Adult Content Guidelines</h4>
                  <div className="bg-orange-50 border-l-4 border-orange-400 p-4">
                    <ul className="space-y-2 text-orange-800">
                      <li>• No pornographic content or explicit sexual material</li>
                      <li>• No fetish content or sexual fetishization</li>
                      <li>• Tasteful artistic nudity (life drawing) is permitted for educational/artistic purposes</li>
                      <li>• Mild lewd artistic content may be acceptable if tasteful and not explicit</li>
                      <li>• All adult content must be appropriately tagged and age-restricted</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-blue-900 mb-3">Harmful Content Prohibition</h4>
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                    <ul className="space-y-2 text-blue-800">
                      <li>• No hateful content targeting individuals or groups based on identity</li>
                      <li>• No content promoting violence, harm, or dangerous activities</li>
                      <li>• No harassment, bullying, or targeted abuse</li>
                      <li>• No content that threatens or intimidates others</li>
                      <li>• Report harmful content immediately through our support system</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enforcement and Consequences */}
          <Card data-testid="enforcement-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-orange-500" />
                Rule Enforcement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-700">
                  We take our community guidelines seriously to maintain a positive environment for all users.
                </p>
                
                <div className="bg-orange-50 border-l-4 border-orange-400 p-4">
                  <h4 className="font-semibold text-orange-900 mb-2">Violation Consequences:</h4>
                  <ul className="space-y-1 text-orange-800">
                    <li>• First violation: Warning and educational guidance</li>
                    <li>• Repeated violations: Temporary account suspension</li>
                    <li>• Severe violations: Permanent account termination</li>
                    <li>• AI content violations: Immediate removal and account review</li>
                    <li>• <strong>Child safety violations: Immediate permanent ban</strong></li>
                    <li>• <strong>Harmful/hateful content: Immediate removal and account suspension</strong></li>
                  </ul>
                </div>

                <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">Reporting Issues:</h4>
                  <p className="text-blue-800">
                    If you encounter rule violations or inappropriate behavior, please report them through our 
                    support system. We review all reports promptly and take appropriate action.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact and Support */}
          <Card data-testid="support-section">
            <CardHeader>
              <CardTitle>Questions or Concerns?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                If you have questions about these rules or need clarification on any guidelines, 
                we're here to help. Our community is built on open communication and mutual support.
              </p>
              <div className="flex flex-wrap gap-3">
                <Badge variant="outline" className="px-3 py-1">
                  Community Support
                </Badge>
                <Badge variant="outline" className="px-3 py-1">
                  Rule Clarification
                </Badge>
                <Badge variant="outline" className="px-3 py-1">
                  Dispute Resolution
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* AI Assistant */}
      <AIAssistant />
    </div>
  );
}