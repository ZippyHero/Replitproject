import { Badge } from "@/components/ui/badge";
import { Crown, Shield, Star, Award } from "lucide-react";

interface BadgeDisplayProps {
  badges?: Array<{
    id: string;
    name: string;
    badgeType: string;
    rarity: string;
    iconUrl?: string;
  }>;
  maxDisplay?: number;
  className?: string;
}

export function BadgeDisplay({ badges = [], maxDisplay = 3, className = "" }: BadgeDisplayProps) {
  // Ensure badges is always an array to prevent .slice errors
  const safeBadges = Array.isArray(badges) ? badges : [];
  const displayBadges = safeBadges.slice(0, maxDisplay);
  const remainingCount = safeBadges.length - maxDisplay;

  const getBadgeIcon = (badgeType: string, rarity: string) => {
    switch (badgeType) {
      case 'premium':
        return <Crown className="w-3 h-3" />;
      case 'verified':
        return <Shield className="w-3 h-3" />;
      case 'achievement':
        return <Award className="w-3 h-3" />;
      default:
        return <Star className="w-3 h-3" />;
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary':
        return "bg-gradient-to-r from-yellow-400 to-orange-500 text-white";
      case 'epic':
        return "bg-gradient-to-r from-purple-500 to-pink-500 text-white";
      case 'rare':
        return "bg-gradient-to-r from-blue-500 to-cyan-500 text-white";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (safeBadges.length === 0) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        {/* Empty badge slots for template */}
        {Array.from({ length: maxDisplay }).map((_, index) => (
          <div
            key={index}
            className="w-8 h-8 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center"
            data-testid={`empty-badge-slot-${index}`}
          >
            <span className="text-gray-400 text-xs">+</span>
          </div>
        ))}
        <span className="text-xs text-gray-500">Badge slots available</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`} data-testid="badge-display">
      {displayBadges.map((badge) => (
        <Badge
          key={badge.id}
          className={`flex items-center space-x-1 text-xs ${getRarityColor(badge.rarity)}`}
          data-testid={`badge-${badge.id}`}
        >
          {getBadgeIcon(badge.badgeType, badge.rarity)}
          <span>{badge.name}</span>
        </Badge>
      ))}
      
      {remainingCount > 0 && (
        <Badge variant="outline" className="text-xs" data-testid="badge-overflow">
          +{remainingCount}
        </Badge>
      )}
      
      {/* Show empty slots for premium users */}
      {displayBadges.length < maxDisplay && (
        <>
          {Array.from({ length: maxDisplay - displayBadges.length }).map((_, index) => (
            <div
              key={`empty-${index}`}
              className="w-8 h-8 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center"
              data-testid={`empty-badge-slot-${displayBadges.length + index}`}
            >
              <span className="text-gray-400 text-xs">+</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}