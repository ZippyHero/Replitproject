import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import { Check, Sparkles, Crown, Zap, Loader2, Diamond, CreditCard } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Ticket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TierSettings {
  tierKey: string;
  name: string;
  price: string;
  publicArtworkLimit: number;
  totalArtworkLimit: number;
  featuredArtworkLimit: number;
  features: string[];
  sortOrder: number;
}

export default function Subscription() {
  const { user, refetch } = useAuth();
  const currentTier = user?.subscriptionTier?.toLowerCase() || 'free';
  const { toast } = useToast();
  const [couponCode, setCouponCode] = useState("");
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [dialogCouponCode, setDialogCouponCode] = useState("");

  // Handle Stripe redirect messages
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
      toast({
        title: "Payment Successful!",
        description: "Your subscription has been upgraded. Enjoy your new features!",
      });
      refetch();
      // Clean up URL
      window.history.replaceState({}, '', '/subscription');
    } else if (urlParams.get('canceled') === 'true') {
      toast({
        title: "Payment Canceled",
        description: "Your subscription was not changed. You can try again anytime.",
        variant: "destructive",
      });
      // Clean up URL
      window.history.replaceState({}, '', '/subscription');
    }
  }, [toast, refetch]);

  const { data: tierSettings = [], isLoading: tierSettingsLoading } = useQuery<TierSettings[]>({
    queryKey: ['/api/tier-settings']
  });

  const upgradeMutation = useMutation({
    mutationFn: async ({ tier, bypassPayment, couponCode }: { tier: string; bypassPayment?: boolean; couponCode?: string }) => {
      const res = await apiRequest("POST", "/api/subscriptions/upgrade", { tier, bypassPayment, couponCode });
      return res.json();
    },
    onSuccess: async (data: { checkoutUrl?: string; success?: boolean; message?: string }) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else if (data.success) {
        toast({
          title: "Success!",
          description: data.message || "Your subscription has been updated.",
        });
        await refetch();
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upgrade subscription",
        variant: "destructive",
      });
    },
  });

  const openUpgradeDialog = (tier: string) => {
    setSelectedTier(tier);
    setDialogCouponCode(couponCode); // Copy any existing coupon code
    setUpgradeDialogOpen(true);
  };

  const handleUpgrade = (tier: string, bypassPayment: boolean = false) => {
    upgradeMutation.mutate({ tier, bypassPayment, couponCode: couponCode || undefined });
  };

  const confirmUpgrade = () => {
    if (!selectedTier) return;
    const tierConfig = tierSettings.find(t => t.tierKey === selectedTier);
    const price = tierConfig ? parseFloat(tierConfig.price) : 0;
    
    // If free tier or has coupon, proceed directly
    upgradeMutation.mutate({ 
      tier: selectedTier, 
      bypassPayment: false, 
      couponCode: dialogCouponCode || undefined 
    });
    setUpgradeDialogOpen(false);
  };

  const tierIcons = {
    free: Zap,
    intermediate: Sparkles,
    pro: Crown,
    ultimate: Diamond,
  };

  // Tier order for comparison (lower = less premium)
  const tierOrder: Record<string, number> = {
    free: 0,
    intermediate: 1,
    pro: 2,
    ultimate: 3,
  };

  const isDowngrade = (targetTier: string) => {
    return tierOrder[targetTier] < tierOrder[currentTier];
  };

  const tierColors = {
    free: "text-gray-600",
    intermediate: "text-purple-600",
    pro: "text-yellow-600",
    ultimate: "text-rose-600",
  };

  const tierBgColors = {
    free: "bg-gray-50 border-gray-200",
    intermediate: "bg-purple-50 border-purple-200",
    pro: "bg-yellow-50 border-yellow-200",
    ultimate: "bg-rose-50 border-rose-200",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upgrade your subscription to showcase more artwork and reach more clients
          </p>
          {user && (
            <div className="mt-4">
              <Badge className="text-lg px-4 py-2 bg-emerald-100 text-emerald-700">
                Current Plan: {tierSettings.find(t => t.tierKey === currentTier)?.name || currentTier}
              </Badge>
            </div>
          )}
          
          {/* Coupon Code Input */}
          <div className="mt-6 max-w-md mx-auto">
            <div className="flex items-center gap-2 p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
              <Ticket className="w-5 h-5 text-purple-500" />
              <Input
                type="text"
                placeholder="Have a coupon code? Enter it here"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              />
              {couponCode && (
                <Badge className="bg-purple-100 text-purple-700 whitespace-nowrap">
                  Coupon Applied
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        {tierSettingsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {tierSettings.map((config) => {
            const tier = config.tierKey;
            const Icon = tierIcons[tier as keyof typeof tierIcons] || Zap;
            const isCurrentTier = currentTier === tier;
            const price = parseFloat(config.price);
            
            return (
              <Card 
                key={tier}
                className={`relative ${tierBgColors[tier as keyof typeof tierBgColors] || 'bg-gray-50 border-gray-200'} ${
                  isCurrentTier ? 'ring-2 ring-emerald-500' : ''
                } ${tier === 'pro' ? 'md:scale-105 shadow-xl' : ''}`}
                data-testid={`tier-card-${tier}`}
              >
                {tier === 'pro' && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-yellow-500 text-white font-bold px-4 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                {isCurrentTier && (
                  <div className="absolute -top-4 right-4">
                    <Badge className="bg-emerald-500 text-white font-bold px-3 py-1">
                      Current Plan
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto w-16 h-16 ${tierBgColors[tier as keyof typeof tierBgColors] || 'bg-gray-50 border-gray-200'} rounded-full flex items-center justify-center mb-4`}>
                    <Icon className={`w-8 h-8 ${tierColors[tier as keyof typeof tierColors] || 'text-gray-600'}`} />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {config.name}
                  </CardTitle>
                  <CardDescription className="text-3xl font-bold text-gray-900 mt-4">
                    {price === 0 ? 'Free' : `$${config.price}/mo`}
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4 mb-6">
                    <div className="text-center py-3 bg-white rounded-lg border-2 border-gray-200">
                      <p className="text-sm text-gray-600 font-medium">Public Artwork</p>
                      <p className="text-3xl font-bold text-gray-900">{config.publicArtworkLimit === 0 ? 'Unlimited' : config.publicArtworkLimit}</p>
                      <p className="text-xs text-gray-500">{config.publicArtworkLimit === 0 ? '' : `piece${config.publicArtworkLimit > 1 ? 's' : ''}`}</p>
                    </div>

                    <div className="text-center py-3 bg-white rounded-lg border-2 border-gray-200">
                      <p className="text-sm text-gray-600 font-medium">Total Artwork</p>
                      <p className="text-3xl font-bold text-gray-900">{config.totalArtworkLimit === 0 ? 'Unlimited' : config.totalArtworkLimit}</p>
                      <p className="text-xs text-gray-500">{config.totalArtworkLimit === 0 ? '' : `piece${config.totalArtworkLimit > 1 ? 's' : ''}`}</p>
                    </div>

                    <div className="text-center py-3 bg-white rounded-lg border-2 border-gray-200">
                      <p className="text-sm text-gray-600 font-medium">Featured Artwork</p>
                      <p className="text-3xl font-bold text-gray-900">{(config.featuredArtworkLimit || 0) === 0 ? '0' : config.featuredArtworkLimit}</p>
                      <p className="text-xs text-gray-500">{(config.featuredArtworkLimit || 0) === 0 ? '' : `piece${config.featuredArtworkLimit > 1 ? 's' : ''}`}</p>
                    </div>
                  </div>

                  {user ? (
                    isCurrentTier ? (
                      <Button 
                        disabled 
                        className="w-full"
                        data-testid={`button-current-${tier}`}
                      >
                        Current Plan
                      </Button>
                    ) : (
                      <div className="space-y-2">
                        <Button 
                          className={`w-full ${isDowngrade(tier) ? 'bg-gray-500 hover:bg-gray-600' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                          data-testid={`button-upgrade-${tier}`}
                          onClick={() => isDowngrade(tier) ? handleUpgrade(tier) : openUpgradeDialog(tier)}
                          disabled={upgradeMutation.isPending}
                        >
                          {upgradeMutation.isPending ? 'Processing...' : isDowngrade(tier) ? 'Downgrade' : 'Upgrade Now'}
                        </Button>
                      </div>
                    )
                  ) : (
                    <Link href="/signin">
                      <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        data-testid={`button-signin-${tier}`}
                      >
                        Sign In to Subscribe
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
        )}

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Can I change my plan anytime?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">What happens if I downgrade?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  If you have more public artwork than your new plan allows, your existing artwork will remain visible but you won't be able to add more until you upgrade again.
                </p>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>

      {/* Upgrade Confirmation Dialog */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              Upgrade to {tierSettings.find(t => t.tierKey === selectedTier)?.name || selectedTier}
            </DialogTitle>
            <DialogDescription>
              {(() => {
                const tierConfig = tierSettings.find(t => t.tierKey === selectedTier);
                const price = tierConfig ? parseFloat(tierConfig.price) : 0;
                return price > 0 
                  ? `This plan costs $${tierConfig?.price}/month. Enter a coupon code for a free upgrade, or proceed to payment.`
                  : "Complete your upgrade below.";
              })()}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Coupon Code (Optional)</label>
              <div className="flex items-center gap-2 p-2 border rounded-lg">
                <Ticket className="w-5 h-5 text-purple-500" />
                <Input
                  type="text"
                  placeholder="Enter coupon code for free upgrade"
                  value={dialogCouponCode}
                  onChange={(e) => setDialogCouponCode(e.target.value)}
                  className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <p className="text-xs text-gray-500">
                If you have a valid coupon, your upgrade will be free. Otherwise, you'll be redirected to our secure payment page.
              </p>
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setUpgradeDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={confirmUpgrade}
              disabled={upgradeMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {upgradeMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : dialogCouponCode ? (
                "Apply Coupon & Upgrade"
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Proceed to Payment
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
