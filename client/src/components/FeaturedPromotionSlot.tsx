import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, TrendingUp, Clock } from "lucide-react";

interface FeaturedPromotionSlotProps {
  isFeatured?: boolean;
  featuredUntil?: Date;
  creditsRemaining?: number;
  className?: string;
}

export function FeaturedPromotionSlot({ 
  isFeatured = false, 
  featuredUntil, 
  creditsRemaining = 0, 
  className = "" 
}: FeaturedPromotionSlotProps) {
  
  if (isFeatured && featuredUntil) {
    const timeRemaining = Math.max(0, Math.floor((featuredUntil.getTime() - Date.now()) / (1000 * 60 * 60)));
    
    return (
      <Card className={`bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 ${className}`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
              <Sparkles className="w-3 h-3 mr-1" />
              Featured
            </Badge>
            <div className="flex items-center text-orange-600 text-xs">
              <Clock className="w-3 h-3 mr-1" />
              {timeRemaining}h remaining
            </div>
          </div>
          <p className="text-orange-700 text-sm">
            Your profile is currently featured and getting extra visibility!
          </p>
        </div>
      </Card>
    );
  }

  if (creditsRemaining > 0) {
    return (
      <Card className={`bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 ${className}`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <TrendingUp className="w-4 h-4 text-green-600 mr-2" />
              <span className="text-green-600 font-semibold text-sm">Promotion Available</span>
            </div>
            <Badge variant="outline" className="text-green-600 border-green-300">
              {creditsRemaining} credits
            </Badge>
          </div>
          <p className="text-green-700 text-sm mb-3">
            Use your promotion credits to feature your profile and get more visibility.
          </p>
          <Button size="sm" className="bg-green-600 hover:bg-green-700 w-full" data-testid="promote-profile-button">
            <Sparkles className="w-4 h-4 mr-2" />
            Promote Profile
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200 border-dashed ${className}`}>
      <div className="p-4 text-center">
        <div className="flex items-center justify-center mb-2">
          <TrendingUp className="w-5 h-5 text-gray-400 mr-2" />
          <span className="text-gray-500 font-medium">Promotion Slot</span>
        </div>
        <p className="text-gray-600 text-sm mb-3">
          Feature your profile to appear at the top of search results and get more views.
        </p>
        <Button size="sm" variant="outline" className="w-full" data-testid="get-promotion-credits-button">
          <Sparkles className="w-4 h-4 mr-2" />
          Get Promotion Credits
        </Button>
      </div>
    </Card>
  );
}