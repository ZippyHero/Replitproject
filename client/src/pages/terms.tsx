import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import LegalFooter from "@/components/legal-footer";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, Lock, FileText, Ban, Heart, CreditCard, Scale, AlertTriangle, Mail, Gavel, RefreshCw, Eye, UserX } from "lucide-react";
import { Link } from "wouter";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <Helmet>
        <title>Terms of Service - ArtConnect</title>
        <meta name="description" content="ArtConnect's artist-friendly Terms of Service. Artists retain full ownership of their work. No AI training permitted. Read our comprehensive, plain-language terms." />
        <meta property="og:title" content="Terms of Service - ArtConnect" />
        <meta property="og:description" content="Artist-friendly Terms of Service. You own your work. No AI training. No data selling. Read our plain-language terms." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
      </Helmet>
      <AIAssistant />
      <Navigation />

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900 mb-4">
            <FileText className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white mb-4">
            Terms of Service
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            Written in plain language, because legal jargon shouldn't be a barrier to understanding your rights.
          </p>
          <p className="text-sm text-neutral-500 mt-2">Last updated: February 2026</p>
        </div>

        <div className="space-y-8">
          {/* TL;DR Summary */}
          <Card className="border-2 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <Heart className="w-5 h-5" />
                The Short Version (TL;DR)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-neutral-700 dark:text-neutral-300">
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>You own your work.</strong> Period. Uploading here doesn't change that. You retain 100% of your copyright.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We only get a limited display license.</strong> Just enough to show your work on ArtConnect—nothing more.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We will never use your art for AI training.</strong> Not now, not ever. No scraping, no datasets.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We don't sell your data.</strong> No data brokers, no third-party sales, no advertiser access.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Delete your account anytime.</strong> You can request full deletion of your account and data whenever you want.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Refunds within 14 days.</strong> Subscription refunds are available within a 14-day window.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Must be 13+ to use ArtConnect.</strong> Or the minimum legal age in your jurisdiction.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Governed by Delaware law.</strong> Disputes are resolved through arbitration first, then Delaware courts.</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Section 1: Your Ownership Rights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                1. Your Ownership Rights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                <strong>You are the owner of everything you create and upload.</strong> When you upload artwork, photos, music, writing, or any creative content to ArtConnect:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>You retain 100% of the copyright and all intellectual property rights</li>
                <li>You can remove your content at any time, for any reason</li>
                <li>You can use, license, sell, or distribute your content anywhere else</li>
                <li>We do not claim any ownership over your work, in whole or in part</li>
                <li>We will never sublicense your content to any third party</li>
              </ul>
              <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                <p className="text-sm">
                  <strong>Why we need a limited license:</strong> By uploading content, you grant ArtConnect a limited, non-exclusive, revocable license solely to display, reproduce, and distribute your content on the ArtConnect platform as necessary to operate the service (e.g., showing your portfolio, generating thumbnails, displaying in search results). This license is for display purposes only and terminates immediately when you remove the content from ArtConnect. We will never sublicense, sell, or transfer this license to any third party.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: No AI Training */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ban className="w-5 h-5 text-red-600" />
                2. No AI Training. Ever.
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p className="font-semibold text-lg">
                Your artwork will NEVER be used to train artificial intelligence or machine learning models.
              </p>
              <p>We explicitly prohibit:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Use of any content on ArtConnect for training image generation AI (including but not limited to Stable Diffusion, DALL-E, Midjourney, and similar systems)</li>
                <li>Use of content for training large language models (such as ChatGPT, Claude, Gemini, or similar)</li>
                <li>Inclusion of any ArtConnect content in machine learning datasets of any kind</li>
                <li>Computer vision training, pattern recognition, or style transfer model development</li>
                <li>Any automated system that learns from, analyzes, or derives models from user content</li>
                <li>Creation of derivative datasets, embeddings, or feature vectors from user content</li>
              </ul>
              <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm mb-2">
                  <strong>Technical Measures We Employ:</strong>
                </p>
                <ul className="text-sm list-disc list-inside space-y-1 ml-2">
                  <li>robots.txt directives blocking all known AI crawlers and scrapers</li>
                  <li>Meta tags (including ai-disallow and similar directives) on all content pages</li>
                  <li>Active monitoring and blocking of known AI training crawlers and bots</li>
                  <li>Protective metadata embedded in uploaded images</li>
                </ul>
                <p className="text-sm mt-3 font-semibold">
                  ArtConnect will pursue legal action against any individual, company, or entity that scrapes our platform for AI training purposes, including seeking injunctive relief and damages.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: No Data Scraping or Selling */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-600" />
                3. No Data Scraping or Selling
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p><strong>We do not sell, rent, or provide access to your data.</strong> Specifically:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>We do not sell your personal information to advertisers, data brokers, or any third party</li>
                <li>We do not provide bulk access to artwork or user data for any commercial purpose</li>
                <li>We do not allow third parties to scrape, crawl, or systematically download content from our platform</li>
                <li>We do not partner with AI companies, data aggregators, or analytics firms to access user content</li>
                <li>We do not monetize your data through behavioral advertising or profiling</li>
              </ul>
              <p>
                <strong>Automated collection is strictly prohibited.</strong> The use of bots, spiders, scrapers, or any automated tools to collect content, user information, or metadata from ArtConnect is a violation of these Terms and may result in legal action, including claims under the Computer Fraud and Abuse Act (CFAA) and equivalent international laws.
              </p>
            </CardContent>
          </Card>

          {/* Section 4: Account Creation & Eligibility */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                4. Account Creation & Eligibility
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p><strong>To create an account on ArtConnect, you must meet the following requirements:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Minimum age:</strong> You must be at least 13 years of age, or the minimum legal age required in your jurisdiction, whichever is higher</li>
                <li><strong>Age verification:</strong> You will be asked to confirm your age during the signup process. By creating an account, you affirm that you meet the minimum age requirement</li>
                <li><strong>Accurate information:</strong> You must provide truthful, accurate, and complete information when creating your account and keep it up to date</li>
                <li><strong>One account per person:</strong> Each individual may only maintain one active account unless explicitly authorized by ArtConnect</li>
                <li><strong>Account security:</strong> You are responsible for maintaining the confidentiality of your login credentials and for all activity under your account</li>
              </ul>
              <div className="bg-amber-50 dark:bg-amber-900/30 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-sm">
                  <strong>False age claims:</strong> If we discover that an account holder does not meet the minimum age requirement or has provided false age information, we will immediately terminate the account and delete all associated data in compliance with COPPA and applicable child protection laws.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section 5: Community Standards */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-600" />
                5. Community Standards
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                ArtConnect is committed to maintaining a safe, respectful, and creative community. All users are expected to follow our{" "}
                <Link href="/rules" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                  Community Guidelines
                </Link>{" "}
                at all times.
              </p>
              <p><strong>Prohibited conduct includes, but is not limited to:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Harassment, bullying, threats, or intimidation of other users</li>
                <li>Uploading content that infringes on another person's copyright or intellectual property</li>
                <li>Presenting AI-generated images as your own original artwork</li>
                <li>Spam, unsolicited advertising, or promotional content outside designated areas</li>
                <li>Fraudulent activity, including impersonation of other artists or organizations</li>
                <li>Uploading illegal content or content that violates applicable laws</li>
                <li>Attempting to circumvent security measures, access restrictions, or content protections</li>
                <li>Engaging in any activity that disrupts or degrades the platform experience for others</li>
              </ul>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                For full details on acceptable conduct, content policies, and enforcement, please review our{" "}
                <Link href="/rules" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                  Community Guidelines
                </Link>.
              </p>
            </CardContent>
          </Card>

          {/* Section 6: Account Termination */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-red-600" />
                6. Account Termination
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p><strong>When we may terminate or suspend your account:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Repeated or severe violations of these Terms of Service or Community Guidelines</li>
                <li>Fraudulent activity, including payment fraud or identity misrepresentation</li>
                <li>Extended account inactivity (accounts inactive for more than 24 months may be flagged for removal with prior notice)</li>
                <li>Court orders or legal requirements compelling us to disable the account</li>
                <li>Behavior that poses a risk to the safety of other users or the integrity of the platform</li>
              </ul>
              <p><strong>What happens to your content upon termination:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>If <em>you</em> delete your account: All your content, profile data, and personal information will be removed from our active systems within 30 days. Backup copies may persist for up to 90 days before being permanently purged.</li>
                <li>If <em>we</em> terminate your account for violations: Content that violates our terms will be removed immediately. Non-violating content will be retained for 30 days to allow you to request a data export before permanent deletion.</li>
              </ul>
              <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                <p className="text-sm">
                  <strong>Your right to delete:</strong> You may delete your account at any time from your Account Settings. Upon deletion, we will initiate the data removal process described above. You may also request a copy of your data before deletion by contacting us.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section 7: Payments & Refunds */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-green-600" />
                7. Payments & Refunds
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p><strong>Payment Processing:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>All payments are processed securely through <strong>Stripe</strong>, a PCI-DSS compliant third-party payment processor</li>
                <li>ArtConnect does not store your credit card numbers, CVV codes, or full payment details on our servers</li>
                <li>By making a purchase, you agree to Stripe's terms of service in addition to ours</li>
              </ul>
              <p><strong>Subscription Billing:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Subscriptions are billed on a recurring basis (monthly or annually, depending on your plan)</li>
                <li>You will be notified before any price changes take effect</li>
                <li>You may cancel your subscription at any time; access continues until the end of the current billing period</li>
              </ul>
              <p><strong>Refund Policy:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>14-day refund window:</strong> You may request a full refund of subscription fees within 14 days of your initial purchase or renewal</li>
                <li><strong>Pro-rated refunds:</strong> After the 14-day window, refunds for annual subscriptions may be issued on a pro-rated basis at our discretion</li>
                <li><strong>Non-refundable items:</strong> Completed commissions, one-time digital purchases, and promotional credits are non-refundable once delivered or redeemed</li>
              </ul>
              <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm">
                  <strong>How to request a refund:</strong> To request a refund, visit your Account Settings or contact our support team through the{" "}
                  <Link href="/contact" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                    Contact page
                  </Link>. Please include your account email and order details. Refund requests are typically processed within 5–10 business days.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section 8: Content Moderation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-indigo-600" />
                8. Content Moderation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p><strong>How reports are handled:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Any user may report content or accounts that they believe violate these Terms or our Community Guidelines</li>
                <li>Reports are reviewed by our moderation team, typically within 48 hours</li>
                <li>Both the reporter and the reported user may be contacted for additional information during the review</li>
              </ul>
              <p><strong>When content may be removed:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Content that violates these Terms of Service or our Community Guidelines</li>
                <li>Content subject to a valid DMCA takedown notice</li>
                <li>Content that is illegal under applicable law</li>
                <li>Content that poses a safety risk to users or the public</li>
              </ul>
              <p><strong>When accounts may be banned:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Repeated violations after warnings have been issued</li>
                <li>A single severe violation (e.g., posting illegal content, significant fraud)</li>
                <li>Circumventing a previous suspension or ban</li>
              </ul>
              <div className="bg-indigo-50 dark:bg-indigo-900/30 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800">
                <p className="text-sm">
                  <strong>Appeals process:</strong> If your content is removed or your account is suspended, you may submit an appeal within 30 days by contacting our support team. Appeals are reviewed by a senior moderator not involved in the original decision. You will receive a written response within 14 business days.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section 9: DMCA & Copyright */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="w-5 h-5 text-amber-600" />
                9. DMCA & Copyright
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                ArtConnect respects the intellectual property rights of all creators and complies with the Digital Millennium Copyright Act (DMCA). For our full DMCA policy, including how to file a takedown notice or counter-notification, please visit our{" "}
                <Link href="/dmca" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300">
                  DMCA Policy page
                </Link>.
              </p>
              <p><strong>Brief overview of our takedown process:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Filing a claim:</strong> Copyright owners (or their authorized agents) may submit a DMCA takedown notice identifying the infringing content</li>
                <li><strong>Review & removal:</strong> Upon receiving a valid takedown notice, we will promptly remove or disable access to the allegedly infringing content</li>
                <li><strong>Counter-notification:</strong> The affected user may file a counter-notification if they believe the takedown was made in error</li>
                <li><strong>Repeat infringers:</strong> Accounts with repeated valid DMCA claims will be permanently terminated</li>
              </ul>
            </CardContent>
          </Card>

          {/* Section 10: Limitation of Liability */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                10. Limitation of Liability
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                <strong>ArtConnect is provided on an "as is" and "as available" basis.</strong> While we strive to provide a reliable and secure platform, we make no warranties, express or implied, regarding the operation of the service.
              </p>
              <p>To the fullest extent permitted by applicable law, ArtConnect shall not be liable for:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>User-generated content:</strong> We are not responsible for content uploaded by users, including its accuracy, legality, or potential infringement of third-party rights</li>
                <li><strong>Third-party actions:</strong> We are not liable for the actions of third parties, including other users, payment processors, or external services linked from ArtConnect</li>
                <li><strong>Data loss:</strong> While we implement reasonable security and backup measures, we cannot guarantee against data loss due to unforeseen technical failures, cyberattacks, or force majeure events</li>
                <li><strong>Service interruptions:</strong> Temporary unavailability due to maintenance, updates, or circumstances beyond our reasonable control</li>
                <li><strong>Indirect damages:</strong> Any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform</li>
              </ul>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                In no event shall ArtConnect's total liability exceed the amount you paid to ArtConnect in the twelve (12) months preceding the event giving rise to the claim.
              </p>
            </CardContent>
          </Card>

          {/* Section 11: Governing Law */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-blue-600" />
                11. Governing Law
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                These Terms of Service and any disputes arising from or related to your use of ArtConnect shall be governed by and construed in accordance with the <strong>laws of the State of Delaware, United States of America</strong>, without regard to its conflict of law provisions.
              </p>
              <p><strong>Dispute Resolution:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Informal resolution first:</strong> Before initiating any formal proceeding, you agree to contact us and attempt to resolve the dispute informally for at least 30 days</li>
                <li><strong>Binding arbitration:</strong> If informal resolution is unsuccessful, disputes shall be resolved through binding arbitration administered by the American Arbitration Association (AAA) under its Commercial Arbitration Rules</li>
                <li><strong>Court jurisdiction:</strong> For disputes not subject to arbitration, or to enforce an arbitration award, you consent to the exclusive jurisdiction of the state and federal courts located in the State of Delaware</li>
                <li><strong>Class action waiver:</strong> You agree that any dispute resolution proceedings will be conducted only on an individual basis and not in a class, consolidated, or representative action</li>
              </ul>
            </CardContent>
          </Card>

          {/* Section 12: Changes to Terms */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-teal-600" />
                12. Changes to Terms
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                We may update these Terms of Service from time to time to reflect changes in our services, legal requirements, or business practices.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>30-day advance notice:</strong> For any material changes to these Terms, we will provide at least 30 days' notice via email and/or a prominent notice on the platform before the changes take effect</li>
                <li><strong>Continued use constitutes acceptance:</strong> Your continued use of ArtConnect after the updated Terms take effect constitutes your acceptance of the revised Terms</li>
                <li><strong>Right to discontinue:</strong> If you do not agree with the updated Terms, you may close your account before the changes take effect without penalty</li>
                <li><strong>Version history:</strong> Previous versions of these Terms will be archived and made available upon request</li>
              </ul>
            </CardContent>
          </Card>

          {/* Contact Section */}
          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
            <CardContent className="py-8 text-center">
              <Mail className="w-12 h-12 mx-auto mb-4 text-purple-600" />
              <h3 className="text-xl font-bold mb-2 text-neutral-900 dark:text-white">
                Questions About These Terms?
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 max-w-lg mx-auto mb-4">
                We believe in transparency. If you have any questions, concerns, or feedback about these Terms of Service, we're here to help.
              </p>
              <div className="space-y-2 text-neutral-700 dark:text-neutral-300">
                <p>
                  Visit our{" "}
                  <Link href="/contact" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300 font-semibold">
                    Contact page
                  </Link>
                </p>
                <p>
                  Email:{" "}
                  <a href="mailto:legal@artconnect.com" className="text-purple-600 dark:text-purple-400 underline hover:text-purple-800 dark:hover:text-purple-300 font-semibold">
                    legal@artconnect.com
                  </a>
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
