import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { 
  Image, 
  Users, 
  Palette, 
  ArrowRight, 
  Eye,
  Upload,
  Globe,
  Lock
} from "lucide-react";

export default function Gallery() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Gallery Hub
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explore creative collections from our verified artist community. Choose between 
            browsing public showcases or managing your personal gallery.
          </p>
        </div>

        {/* Gallery Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Public Gallery */}
          <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-purple-200">
            <CardHeader className="text-center pb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform">
                <Globe className="w-10 h-10 text-purple-600" />
              </div>
              <CardTitle className="text-2xl text-gray-900">Public Gallery</CardTitle>
              <p className="text-gray-600">
                Discover amazing creative work from verified artists worldwide
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <Image className="w-4 h-4 text-emerald-600" />
                  <span>Featured Artwork</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-purple-600" />
                  <span>Community Showcase</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Palette className="w-4 h-4 text-rose-600" />
                  <span>All Media Types</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Eye className="w-4 h-4 text-blue-600" />
                  <span>Browse & Discover</span>
                </div>
              </div>
              
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700 group"
                onClick={() => window.location.href = "/public-gallery"}
                data-testid="button-public-gallery"
              >
                <span>Explore Public Gallery</span>
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>

          {/* User Gallery */}
          <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-emerald-200">
            <CardHeader className="text-center pb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform">
                <Lock className="w-10 h-10 text-emerald-600" />
              </div>
              <CardTitle className="text-2xl text-gray-900">My Gallery</CardTitle>
              <p className="text-gray-600">
                {isAuthenticated 
                  ? "Manage your personal creative collection and portfolio"
                  : "Sign in to access your personal gallery and uploads"
                }
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Upload Media</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Eye className="w-4 h-4 text-purple-600" />
                  <span>Private/Public</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Palette className="w-4 h-4 text-rose-600" />
                  <span>Organize Work</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>Portfolio Showcase</span>
                </div>
              </div>
              
              {isAuthenticated ? (
                <Button 
                  className="w-full bg-emerald-600 hover:bg-emerald-700 group"
                  onClick={() => window.location.href = "/user-gallery"}
                  data-testid="button-user-gallery"
                >
                  <span>Open My Gallery</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              ) : (
                <Button 
                  variant="outline"
                  className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50 group"
                  onClick={() => window.location.href = "/api/login"}
                  data-testid="button-sign-in-gallery"
                >
                  <span>Sign In to Access</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
            Gallery Statistics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-600">500+</div>
              <div className="text-sm text-gray-600">Public Artworks</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-emerald-600">150+</div>
              <div className="text-sm text-gray-600">Active Artists</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-rose-600">12</div>
              <div className="text-sm text-gray-600">Media Categories</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">24/7</div>
              <div className="text-sm text-gray-600">New Uploads</div>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-12 text-center">
          <Card className="bg-gradient-to-r from-purple-50 to-emerald-50 border-purple-200">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Need Help Getting Started?
              </h3>
              <p className="text-gray-600 mb-4">
                Our gallery system supports images, videos, audio files, and documents. 
                Upload your creative work to share with the community or keep private for portfolio use.
              </p>
              <div className="flex justify-center space-x-4">
                <Button variant="outline" onClick={() => window.location.href = "/about"}>
                  Learn More
                </Button>
                <Button variant="outline" onClick={() => window.location.href = "/promotion"}>
                  Artist Tips
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}