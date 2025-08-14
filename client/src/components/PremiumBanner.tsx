import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Sparkles } from "lucide-react";

interface PremiumBannerProps {
  hasAccess?: boolean;
  bannerImageUrl?: string;
  className?: string;
}

export function PremiumBanner({ hasAccess = false, bannerImageUrl, className = "" }: PremiumBannerProps) {
  if (!hasAccess) {
    return (
      <Card className={`relative overflow-hidden bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-dashed border-purple-300 ${className}`}>
        <div className="p-6 text-center">
          <div className="flex items-center justify-center mb-3">
            <Crown className="w-6 h-6 text-purple-600 mr-2" />
            <span className="text-purple-600 font-semibold">Premium Banner Space</span>
          </div>
          <p className="text-purple-700 text-sm mb-4">
            Showcase your brand with a custom banner. Stand out from the crowd!
          </p>
          <Button size="sm" className="bg-purple-600 hover:bg-purple-700" data-testid="upgrade-banner-button">
            <Sparkles className="w-4 h-4 mr-2" />
            Upgrade to Unlock
          </Button>
        </div>
      </Card>
    );
  }

  if (!bannerImageUrl) {
    return (
      <Card className={`relative overflow-hidden bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-dashed border-blue-300 ${className}`}>
        <div className="p-6 text-center">
          <div className="flex items-center justify-center mb-3">
            <Crown className="w-6 h-6 text-blue-600 mr-2" />
            <span className="text-blue-600 font-semibold">Your Premium Banner</span>
          </div>
          <p className="text-blue-700 text-sm mb-4">
            Upload a custom banner to showcase your work and brand
          </p>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" data-testid="upload-banner-button">
            Upload Banner
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`relative overflow-hidden ${className}`} data-testid="premium-banner">
      <img 
        src={bannerImageUrl} 
        alt="Premium profile banner"
        className="w-full h-32 object-cover"
      />
      <div className="absolute top-2 right-2">
        <div className="bg-black/50 text-white px-2 py-1 rounded-full text-xs flex items-center">
          <Crown className="w-3 h-3 mr-1" />
          Premium
        </div>
      </div>
    </Card>
  );
}