import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import LegalFooter from "@/components/legal-footer";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, HelpCircle, Building, Eye, FileText, ExternalLink, Shield, Clock, MessageSquare } from "lucide-react";
import { Link } from "wouter";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <Helmet>
        <title>Contact & Support - ArtConnect</title>
        <meta name="description" content="Get help and support from ArtConnect. Contact our team for account issues, copyright concerns, legal inquiries, and privacy requests. Learn about our transparency commitments." />
        <meta property="og:title" content="Contact & Support - ArtConnect" />
        <meta property="og:description" content="Get help and support from ArtConnect. Contact our team, learn about our transparency commitments, and find quick links to our legal pages." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
      </Helmet>
      <AIAssistant />
      <Navigation />

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <MessageSquare className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white mb-4">
            Contact & Support
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            We're here to help. Reach out to our team or explore our resources for answers. We believe in transparency and making it easy to get the support you need.
          </p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600" />
                Support Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-neutral-500" />
                <span>Response time: within <strong>48 hours</strong></span>
              </div>
              <div className="space-y-3 ml-4">
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 mt-1 text-blue-600" />
                  <div>
                    <p className="font-medium">General Support</p>
                    <a href="mailto:support@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">support@artconnect.com</a>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 mt-1 text-red-600" />
                  <div>
                    <p className="font-medium">Urgent Copyright Issues</p>
                    <a href="mailto:dmca@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">dmca@artconnect.com</a>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 mt-1 text-amber-600" />
                  <div>
                    <p className="font-medium">Legal Inquiries</p>
                    <a href="mailto:legal@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">legal@artconnect.com</a>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Eye className="w-4 h-4 mt-1 text-green-600" />
                  <div>
                    <p className="font-medium">Privacy Requests</p>
                    <a href="mailto:privacy@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">privacy@artconnect.com</a>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-green-600" />
                How to Get Help
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-neutral-700 dark:text-neutral-300">
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold mt-0.5">•</span>
                  <span><strong>Account issues:</strong> Use your <Link href="/account/settings" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">Account Settings</Link></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold mt-0.5">•</span>
                  <span><strong>Copyright concerns:</strong> Visit our <Link href="/dmca" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">DMCA page</Link></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold mt-0.5">•</span>
                  <span><strong>Community guidelines:</strong> Visit our <Link href="/rules" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">Rules page</Link></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold mt-0.5">•</span>
                  <span><strong>Technical issues:</strong> Email <a href="mailto:support@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">support@artconnect.com</a></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold mt-0.5">•</span>
                  <span><strong>Report content:</strong> Use the in-app reporting feature on any content</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5 text-purple-600" />
                Platform Identity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <span className="font-medium min-w-[130px]">Platform name:</span>
                  <span>ArtConnect</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-medium min-w-[130px]">Mission:</span>
                  <span>Connecting verified human artists with meaningful creative opportunities</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-medium min-w-[130px]">Founded:</span>
                  <span>2025</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-medium min-w-[130px]">Platform type:</span>
                  <span>Creative careers and portfolio platform</span>
                </div>
              </div>
              <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <p className="font-medium mb-2">We are NOT:</p>
                <ul className="space-y-1 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-red-600 font-bold">✗</span>
                    <span>An AI art platform</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-red-600 font-bold">✗</span>
                    <span>A stock photo site</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-red-600 font-bold">✗</span>
                    <span>A data broker</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-amber-600" />
                Transparency
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-neutral-700 dark:text-neutral-300">
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>We publish our Terms of Service and Privacy Policy in plain language</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>We track consent with timestamps and versions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>We maintain audit logs of critical platform actions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>We process payments through Stripe (PCI-compliant)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>We respond to DMCA takedowns within 48 hours</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>We never sell user data or allow AI training on user content</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                Legal Pages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link href="/terms" className="flex items-center gap-2 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-neutral-700 dark:text-neutral-300">
                  <FileText className="w-4 h-4 text-purple-600" />
                  <span className="font-medium">Terms of Service</span>
                  <ExternalLink className="w-3 h-3 ml-auto text-neutral-400" />
                </Link>
                <Link href="/privacy" className="flex items-center gap-2 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-neutral-700 dark:text-neutral-300">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="font-medium">Privacy Policy</span>
                  <ExternalLink className="w-3 h-3 ml-auto text-neutral-400" />
                </Link>
                <Link href="/dmca" className="flex items-center gap-2 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-neutral-700 dark:text-neutral-300">
                  <Shield className="w-4 h-4 text-red-600" />
                  <span className="font-medium">DMCA & Copyright</span>
                  <ExternalLink className="w-3 h-3 ml-auto text-neutral-400" />
                </Link>
                <Link href="/rules" className="flex items-center gap-2 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-neutral-700 dark:text-neutral-300">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                  <span className="font-medium">Community Guidelines</span>
                  <ExternalLink className="w-3 h-3 ml-auto text-neutral-400" />
                </Link>
                <Link href="/subscription" className="flex items-center gap-2 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-neutral-700 dark:text-neutral-300 sm:col-span-2">
                  <Building className="w-4 h-4 text-amber-600" />
                  <span className="font-medium">Subscription Plans</span>
                  <ExternalLink className="w-3 h-3 ml-auto text-neutral-400" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <LegalFooter />
    </div>
  );
}