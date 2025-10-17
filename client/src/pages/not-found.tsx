import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Home, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <Navigation />
      <div className="w-full flex items-center justify-center py-20 px-4">
        <Card className="w-full max-w-lg shadow-lg">
          <CardContent className="pt-12 pb-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-red-100 dark:bg-red-900/20 rounded-full p-4">
                <AlertCircle className="h-16 w-16 text-red-600 dark:text-red-400" />
              </div>
            </div>

            <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-4">
              404 - Page Not Found
            </h1>

            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
              Oops! The page you're looking for doesn't exist or may have been moved.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/">
                <Button 
                  size="lg" 
                  className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto"
                  data-testid="button-home"
                >
                  <Home className="w-5 h-5 mr-2" />
                  Go to Home Page
                </Button>
              </Link>
              
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => window.history.back()}
                className="w-full sm:w-auto"
                data-testid="button-back"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Go Back
              </Button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                Looking for something specific?
              </p>
              <div className="flex flex-wrap gap-2 justify-center text-sm">
                <Link href="/jobs">
                  <Button variant="link" className="text-emerald-600 hover:text-emerald-700">
                    Browse Jobs
                  </Button>
                </Link>
                <span className="text-slate-300 dark:text-slate-600">•</span>
                <Link href="/browse-artists">
                  <Button variant="link" className="text-emerald-600 hover:text-emerald-700">
                    Find Artists
                  </Button>
                </Link>
                <span className="text-slate-300 dark:text-slate-600">•</span>
                <Link href="/about">
                  <Button variant="link" className="text-emerald-600 hover:text-emerald-700">
                    About Us
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <AIAssistant />
    </div>
  );
}
