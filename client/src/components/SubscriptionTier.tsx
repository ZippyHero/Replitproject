import { Badge } from "@/components/ui/badge";
import { Crown, Zap, Gem } from "lucide-react";

interface SubscriptionTierProps {
  tier: 'free' | 'pro' | 'enterprise';
  className?: string;
}

export function SubscriptionTier({ tier, className = "" }: SubscriptionTierProps) {
  const getTierConfig = (tier: string) => {
    switch (tier) {
      case 'pro':
        return {
          icon: <Crown className="w-3 h-3" />,
          label: 'Pro',
          color: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
          description: 'Advanced features unlocked'
        };
      case 'enterprise':
        return {
          icon: <Gem className="w-3 h-3" />,
          label: 'Enterprise',
          color: 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white',
          description: 'Full platform access'
        };
      default:
        return {
          icon: <Zap className="w-3 h-3" />,
          label: 'Free',
          color: 'bg-gray-100 text-gray-700',
          description: 'Basic features available'
        };
    }
  };

  const config = getTierConfig(tier);

  return (
    <div className={`flex items-center space-x-2 ${className}`} data-testid={`subscription-tier-${tier}`}>
      <Badge className={`flex items-center space-x-1 text-xs ${config.color}`}>
        {config.icon}
        <span>{config.label}</span>
      </Badge>
      <span className="text-xs text-gray-500">{config.description}</span>
    </div>
  );
}