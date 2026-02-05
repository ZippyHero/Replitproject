import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, Lock, FileText, Ban, Heart } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <Helmet>
        <title>Terms of Service - ArtConnect</title>
        <meta name="description" content="ArtConnect's artist-friendly Terms of Service. Artists retain full ownership of their work. No AI training permitted." />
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
                  <span><strong>You own your work.</strong> Period. Uploading here doesn't change that.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We will never use your art for AI training.</strong> Not now, not ever.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>We don't sell your data.</strong> No data brokers, no third-party sales.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Scrapers are banned.</strong> We actively block AI crawlers and data harvesters.</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                1. Your Ownership Rights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                <strong>You are the owner of everything you create and upload.</strong> When you upload artwork, photos, music, or any creative content to ArtConnect:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>You keep 100% of the copyright and intellectual property rights</li>
                <li>You can remove your content at any time</li>
                <li>You can use your content anywhere else, anytime</li>
                <li>We don't claim any ownership over your work</li>
              </ul>
              <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                <p className="text-sm">
                  <strong>Why we need a license:</strong> We do need a limited license just to display your work on the site (so people can see your portfolio). This license only allows us to show your work as you intended—nothing else.
                </p>
              </div>
            </CardContent>
          </Card>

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
              <p>This includes but is not limited to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Image generation AI (like Stable Diffusion, DALL-E, Midjourney)</li>
                <li>Large language models (like ChatGPT, Claude)</li>
                <li>Any form of machine learning dataset</li>
                <li>Computer vision or pattern recognition training</li>
                <li>Any AI or automated system that learns from content</li>
              </ul>
              <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm">
                  <strong>Our commitment:</strong> We use robots.txt, meta tags, and technical measures to block AI crawlers. We embed protective metadata in uploaded images. We will pursue legal action against any entity that scrapes our platform for AI training.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-600" />
                3. No Data Scraping or Selling
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p><strong>We do not sell access to your data.</strong> Specifically:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>We don't sell your personal information to advertisers</li>
                <li>We don't provide bulk access to artwork for any purpose</li>
                <li>We don't allow third parties to scrape our site</li>
                <li>We don't partner with AI companies to access user content</li>
              </ul>
              <p>
                <strong>Scraping is prohibited.</strong> Anyone using automated tools to collect content from ArtConnect violates these terms and may face legal action.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                4. Community Standards
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>To keep ArtConnect a positive space for all creators:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Be respectful to other artists and community members</li>
                <li>Don't upload content that isn't yours (respect others' copyright)</li>
                <li>Don't use AI-generated images as your own artwork</li>
                <li>Don't spam, harass, or engage in fraudulent activity</li>
                <li>Follow applicable laws regarding content</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-neutral-600" />
                5. Account Responsibilities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>You're responsible for keeping your login secure</li>
                <li>You must be 13+ to use ArtConnect (or the legal age in your country)</li>
                <li>Information you provide should be accurate</li>
                <li>You can delete your account and content at any time</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-orange-600" />
                6. Our Responsibilities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p><strong>What we promise to do:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Protect your content with reasonable security measures</li>
                <li>Respond to DMCA takedown requests promptly</li>
                <li>Be transparent about any changes to these terms</li>
                <li>Remove content that violates these terms</li>
                <li>Continuously improve our AI protection measures</li>
              </ul>
              <p className="mt-4"><strong>What we can't guarantee:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>The site will be available 100% of the time (we're not perfect)</li>
                <li>Complete protection against all possible threats (the internet is unpredictable)</li>
                <li>That bad actors won't try to circumvent our protections (but we'll keep fighting them)</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
            <CardContent className="py-8 text-center">
              <Heart className="w-12 h-12 mx-auto mb-4 text-purple-600" />
              <h3 className="text-xl font-bold mb-2 text-neutral-900 dark:text-white">
                Built for Artists, by People Who Care
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 max-w-lg mx-auto">
                These terms exist to protect you. If you ever have questions or concerns, reach out to us. We're here to help artists thrive in a world that respects their work.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
