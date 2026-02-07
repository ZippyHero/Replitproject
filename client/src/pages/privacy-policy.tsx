import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import LegalFooter from "@/components/legal-footer";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Eye, Lock, Users, Database, FileText, Globe, Cookie, Baby, Bell, Mail } from "lucide-react";
import { Link } from "wouter";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <Helmet>
        <title>Privacy Policy - ArtConnect</title>
        <meta name="description" content="ArtConnect's Privacy Policy. We collect minimal data, never sell your information, and never use it for AI training. Read our transparent privacy practices." />
        <meta property="og:title" content="Privacy Policy - ArtConnect" />
        <meta property="og:description" content="We collect minimal data. We don't sell your data. We don't use data for AI training. Read our transparent privacy practices." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
      </Helmet>
      <AIAssistant />
      <Navigation />

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <Shield className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            Your privacy matters to us. Here's exactly what data we collect, why we collect it, and how we protect it—written in plain language.
          </p>
          <p className="text-sm text-neutral-500 mt-2">Last updated: February 2026</p>
        </div>

        <div className="space-y-8">
          <Card className="border-2 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <Shield className="w-5 h-5" />
                The Short Version (TL;DR)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-neutral-700 dark:text-neutral-300">
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We collect minimal data.</strong> Only what's necessary to run the platform and provide you a great experience.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We don't sell your data.</strong> Not to advertisers, data brokers, or anyone else. Ever.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We don't use data for AI training.</strong> Your information and content are never used to train machine learning models.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>You can request deletion anytime.</strong> Delete your account and all associated data whenever you want.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We use industry-standard security.</strong> Encryption, hashing, access controls, and regular reviews protect your data.</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" />
                1. Information We Collect
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>We collect only the information necessary to provide and improve our services:</p>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-1">Account Information</h4>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>Name and email address</li>
                    <li>Password (securely hashed—we never store plaintext passwords)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Profile Information</h4>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>Bio and description</li>
                    <li>Skills and artistic disciplines</li>
                    <li>Portfolio content you upload</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Usage Data</h4>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>Pages visited and features used</li>
                    <li>Timestamps of activity</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Technical Data</h4>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>IP address</li>
                    <li>Browser type and version</li>
                    <li>Device information</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Payment Data</h4>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>Payments are processed securely by <strong>Stripe</strong></li>
                    <li>We do not store credit card numbers, CVVs, or full payment details on our servers</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Communications</h4>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>Messages exchanged between users on the platform</li>
                    <li>Support requests and correspondence</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-purple-600" />
                2. Why We Collect It
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>Every piece of data we collect has a specific, legitimate purpose:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Account management and authentication:</strong> To create, secure, and manage your account</li>
                <li><strong>Displaying your portfolio and profile:</strong> To showcase your work and connect you with other artists and clients</li>
                <li><strong>Processing payments and subscriptions:</strong> To handle transactions securely through Stripe</li>
                <li><strong>Content moderation and safety:</strong> To maintain a safe, respectful community for all users</li>
                <li><strong>Platform improvement and analytics:</strong> To understand how the platform is used and make it better</li>
                <li><strong>Legal compliance and audit logging:</strong> To meet legal obligations and maintain security audit trails</li>
              </ul>
              <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                <p className="text-sm">
                  We will never use your data for purposes beyond those listed above without obtaining your explicit consent first.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-green-600" />
                3. How We Store & Protect Your Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>We take the security of your data seriously and employ multiple layers of protection:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Encrypted at rest and in transit:</strong> All data is protected using TLS/SSL encryption during transmission and encryption at rest in our databases</li>
                <li><strong>Passwords hashed with bcrypt:</strong> Your password is never stored in plaintext—it is securely hashed using the bcrypt algorithm</li>
                <li><strong>PostgreSQL database with access controls:</strong> Our database infrastructure uses strict role-based access controls to limit who can access your data</li>
                <li><strong>Regular security reviews:</strong> We conduct periodic security audits and reviews to identify and address potential vulnerabilities</li>
                <li><strong>Session-based authentication with HTTP-only cookies:</strong> Your login sessions use secure, HTTP-only cookies that cannot be accessed by client-side scripts</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-orange-600" />
                4. Third Parties Who Receive Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>We share data with a very limited number of third parties, and only as necessary to operate the platform:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Stripe:</strong> For payment processing only. Stripe is PCI-DSS compliant and handles all payment card data securely.</li>
                <li><strong>Email service provider:</strong> For transactional emails only (e.g., password resets, account notifications). We do not send marketing emails without your consent.</li>
              </ul>
              <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm font-semibold mb-2">We explicitly do NOT share data with:</p>
                <ul className="text-sm list-disc list-inside space-y-1 ml-2">
                  <li>Data brokers or data resellers</li>
                  <li>Advertisers or ad networks</li>
                  <li>AI or machine learning companies</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-600" />
                5. No AI Training or Data Sales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p className="font-semibold text-lg">
                Your data will NEVER be used for AI or machine learning training. Period.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Your personal information and content are never used to train AI/ML models of any kind</li>
                <li>Your data is never sold, rented, or provided to third parties for any purpose</li>
                <li>We do not engage in data mining or user profiling for advertising purposes</li>
                <li>We employ <code className="bg-neutral-100 dark:bg-neutral-800 px-1 rounded">robots.txt</code> directives and technical measures to block known AI scrapers and crawlers</li>
              </ul>
              <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm">
                  ArtConnect will take legal action against any entity that scrapes user data or content from our platform for AI training, data mining, or any unauthorized commercial use.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                6. Your Rights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>Regardless of where you are located, we provide all users with the following rights over their data:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Right to access your data:</strong> You can request a copy of all personal data we hold about you</li>
                <li><strong>Right to correct your data:</strong> You can update or correct any inaccurate personal information</li>
                <li><strong>Right to delete your account and data:</strong> You can request full deletion of your account and all associated personal data</li>
                <li><strong>Right to export your data:</strong> You can request a portable copy of your data in a standard format</li>
                <li><strong>Right to withdraw consent:</strong> You can withdraw consent for any optional data processing at any time</li>
              </ul>
              <div className="bg-indigo-50 dark:bg-indigo-900/30 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800">
                <p className="text-sm">
                  <strong>How to exercise these rights:</strong> You can manage most of these settings directly from your{" "}
                  <Link href="/account/settings" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                    Account Settings
                  </Link>
                  . For data export or deletion requests, visit your account settings or contact us at{" "}
                  <a href="mailto:privacy@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                    privacy@artconnect.com
                  </a>. We will respond to all requests within 30 days.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-teal-600" />
                7. Data Retention
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>We retain your data only as long as necessary:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Active accounts:</strong> Your data is retained for as long as your account remains active</li>
                <li><strong>Deleted accounts:</strong> Upon account deletion, all personal data is removed from our active systems. Anonymized audit logs may be retained for security and legal purposes</li>
                <li><strong>Payment records:</strong> Transaction records are retained as required by applicable tax and financial regulations</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cookie className="w-5 h-5 text-amber-600" />
                8. Cookies & Tracking
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>We use cookies sparingly and only for essential purposes:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Session cookies for authentication (essential):</strong> These cookies keep you logged in and are required for the platform to function</li>
                <li><strong>No third-party tracking cookies:</strong> We do not use cookies from Google Analytics, Facebook Pixel, or any other third-party tracking service</li>
                <li><strong>No advertising cookies:</strong> We do not serve ads and do not use cookies for advertising or behavioral profiling</li>
              </ul>
              <div className="bg-amber-50 dark:bg-amber-900/30 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-sm">
                  Because we only use essential cookies required for the platform to function, no cookie consent banner is necessary. You can manage cookies in your browser settings at any time.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Baby className="w-5 h-5 text-pink-600" />
                9. Children's Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                ArtConnect is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13.
              </p>
              <p>
                If we discover that we have inadvertently collected data from a child under 13, we will promptly delete the account and all associated data in compliance with the Children's Online Privacy Protection Act (COPPA).
              </p>
              <p>
                If you believe a child under 13 has created an account on ArtConnect, please contact us immediately at{" "}
                <a href="mailto:privacy@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                  privacy@artconnect.com
                </a>.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-600" />
                10. Changes to This Policy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                We may update this Privacy Policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>30-day advance notice:</strong> For any material changes to this policy, we will notify you at least 30 days before the changes take effect via email and/or a prominent notice on the platform</li>
                <li><strong>Last updated date:</strong> The date of the most recent revision is always displayed at the top of this page</li>
                <li>Continued use of ArtConnect after changes take effect constitutes acceptance of the updated policy</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
            <CardContent className="py-8 text-center">
              <Mail className="w-12 h-12 mx-auto mb-4 text-purple-600" />
              <h3 className="text-xl font-bold mb-2 text-neutral-900 dark:text-white">
                Questions About Your Privacy?
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 max-w-lg mx-auto mb-4">
                If you have any questions, concerns, or requests regarding this Privacy Policy or your personal data, we're here to help.
              </p>
              <div className="space-y-2 text-neutral-700 dark:text-neutral-300">
                <p>
                  Email:{" "}
                  <a href="mailto:privacy@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                    privacy@artconnect.com
                  </a>
                </p>
                <p>
                  Or visit our{" "}
                  <Link href="/contact" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                    Contact page
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <LegalFooter />
    </div>
  );
}
