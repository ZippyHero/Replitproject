import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import PortfolioGrid from "@/components/portfolio-grid";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { BadgeDisplay } from "@/components/BadgeDisplay";
import { PremiumBanner } from "@/components/PremiumBanner";
import { SubscriptionTier } from "@/components/SubscriptionTier";
import { FeaturedPromotionSlot } from "@/components/FeaturedPromotionSlot";
import { PremiumContentSlot } from "@/components/PremiumContentSlot";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { 
  MapPin, 
  DollarSign, 
  Clock, 
  Star, 
  Shield, 
  MessageSquare, 
  Briefcase,
  Globe,
  Instagram,
  Twitter,
  Linkedin
} from "lucide-react";

export default function ArtistProfile() {
  const { userId } = useParams<{ userId: string }>();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Fetch artist profile to get the artist name
  const { data: artistProfile, isLoading: profileLoading, error } = useQuery({
    queryKey: ["/api/artist-profiles", userId],
    queryFn: async () => {
      const res = await fetch(`/api/artist-profiles/${userId}`);
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`${res.status}: ${errorText}`);
      }
      return res.json();
    },
    retry: false,
    enabled: !!userId,
  });

  // Redirect to public gallery with artist filter when profile loads
  useEffect(() => {
    if (artistProfile && userId) {
      const artistName = artistProfile.displayName || 
                        `${artistProfile.user?.firstName || ''} ${artistProfile.user?.lastName || ''}`.trim() || 
                        'Unknown Artist';
      const params = new URLSearchParams({
        artistId: userId,
        artistName: artistName
      });
      setLocation(`/public-gallery?${params.toString()}`);
    }
  }, [artistProfile, userId, setLocation]);

  // Handle other errors (authentication not required for public artist profiles)
  useEffect(() => {
    if (error && !isUnauthorizedError(error as Error)) {
      toast({
        title: "Error",
        description: "Failed to load artist profile. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const formatSpecialty = (specialty: string) => {
    return specialty
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatExperience = (experience: string) => {
    return experience
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatAvailability = (availability: string) => {
    return availability
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getSocialIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'website':
        return Globe;
      case 'instagram':
        return Instagram;
      case 'twitter':
        return Twitter;
      case 'linkedin':
        return Linkedin;
      default:
        return Globe;
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-50" data-testid="artist-profile-page">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12" data-testid="error-state">
            <p className="text-neutral-500 mb-4">
              Artist profile not found or failed to load.
            </p>
            <Button onClick={() => setLocation("/browse-artists")} data-testid="back-button">
              Back to Artists
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (!artistProfile) {
    return (
      <div className="min-h-screen bg-neutral-50" data-testid="artist-profile-page">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12" data-testid="not-found">
            <h3 className="text-lg font-semibold text-neutral-800 mb-2">Artist profile not found</h3>
            <p className="text-neutral-600 mb-4">This artist may not have completed their profile yet.</p>
            <Button onClick={() => setLocation("/browse-artists")} data-testid="back-button">
              Back to Artists
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const isOwnProfile = user?.id === userId;

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="artist-profile-page">
      <AIAssistant />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Revenue Template Spaces */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <PremiumBanner hasAccess={true} bannerImageUrl={artistProfile?.bannerImageUrl} />
          <FeaturedPromotionSlot 
            isFeatured={artistProfile?.featuredUntil ? new Date(artistProfile.featuredUntil) > new Date() : false}
            featuredUntil={artistProfile?.featuredUntil ? new Date(artistProfile.featuredUntil) : undefined}
            creditsRemaining={artistProfile?.profileBoosts || 0}
          />
        </div>

        {/* Artist Header */}
        <Card className="mb-8" data-testid="artist-header">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-shrink-0">
                <Avatar className="w-32 h-32" data-testid="artist-avatar">
                  <AvatarImage src={artistProfile.user?.profileImageUrl} alt={artistProfile.displayName} />
                  <AvatarFallback className="text-2xl">
                    {artistProfile.displayName?.charAt(0) || 'A'}
                  </AvatarFallback>
                </Avatar>
              </div>
              
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <h1 className="text-3xl font-inter font-bold text-neutral-800" data-testid="artist-name">
                          {artistProfile.displayName}
                        </h1>
                        {artistProfile.user?.isVerified && (
                          <Badge className="bg-accent/10 text-accent" data-testid="verified-badge">
                            <Shield className="w-4 h-4 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <SubscriptionTier tier={artistProfile.user?.subscriptionTier || "free"} />
                    </div>
                    <p className="text-xl text-neutral-600 mb-2" data-testid="artist-specialty">
                      {formatSpecialty(artistProfile.specialty)}
                    </p>
                    {artistProfile.location && (
                      <p className="text-neutral-500 flex items-center mb-3" data-testid="artist-location">
                        <MapPin className="w-4 h-4 mr-1" />
                        {artistProfile.location}
                      </p>
                    )}
                    {/* Badge Display */}
                    <BadgeDisplay 
                      badges={artistProfile.activeBadges || []} 
                      maxDisplay={artistProfile.user?.badgeSlots || 3}
                    />
                  </div>
                  
                  <div className="flex space-x-3">
                    {!isOwnProfile && (
                      <>
                        <Button data-testid="message-button">
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Message
                        </Button>
                        <Button variant="outline" data-testid="hire-button">
                          <Briefcase className="w-4 h-4 mr-2" />
                          Hire
                        </Button>
                      </>
                    )}
                    {isOwnProfile && (
                      <Button onClick={() => setLocation("/create-profile")} data-testid="edit-profile-button">
                        Edit Profile
                      </Button>
                    )}
                  </div>
                </div>

                {artistProfile.bio && (
                  <p className="text-neutral-700 mb-6 leading-relaxed" data-testid="artist-bio">
                    {artistProfile.bio}
                  </p>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {artistProfile.experience && (
                    <div data-testid="experience-info">
                      <p className="text-sm text-neutral-500 mb-1">Experience</p>
                      <p className="font-semibold text-neutral-800">{formatExperience(artistProfile.experience)}</p>
                    </div>
                  )}
                  
                  {artistProfile.hourlyRate && (
                    <div data-testid="rate-info">
                      <p className="text-sm text-neutral-500 mb-1">Hourly Rate</p>
                      <p className="font-semibold text-neutral-800 flex items-center">
                        <DollarSign className="w-4 h-4 mr-1" />
                        {artistProfile.hourlyRate}/hr
                      </p>
                    </div>
                  )}
                  
                  {artistProfile.availability && (
                    <div data-testid="availability-info">
                      <p className="text-sm text-neutral-500 mb-1">Availability</p>
                      <p className="font-semibold text-neutral-800 flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {formatAvailability(artistProfile.availability)}
                      </p>
                    </div>
                  )}
                  
                  <div data-testid="rating-info">
                    <p className="text-sm text-neutral-500 mb-1">Rating</p>
                    <p className="font-semibold text-neutral-800 flex items-center">
                      <Star className="w-4 h-4 mr-1 text-yellow-400" />
                      4.9 (127 reviews)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Skills */}
            {artistProfile.skills && artistProfile.skills.length > 0 && (
              <>
                <Separator className="my-6" />
                <div data-testid="skills-section">
                  <h3 className="text-lg font-semibold text-neutral-800 mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {artistProfile.skills.map((skill: string, index: number) => (
                      <Badge key={index} variant="outline" data-testid={`skill-${index}`}>
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Social Links */}
            {artistProfile.socialLinks && Object.keys(artistProfile.socialLinks).length > 0 && (
              <>
                <Separator className="my-6" />
                <div data-testid="social-links-section">
                  <h3 className="text-lg font-semibold text-neutral-800 mb-3">Links</h3>
                  <div className="flex space-x-4">
                    {Object.entries(artistProfile.socialLinks as Record<string, string>).map(([platform, url]) => {
                      const Icon = getSocialIcon(platform);
                      return (
                        <a
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-neutral-500 hover:text-primary transition-colors"
                          data-testid={`social-link-${platform}`}
                        >
                          <Icon className="w-5 h-5" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Portfolio */}
        <div data-testid="portfolio-section">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-inter font-bold text-neutral-800" data-testid="portfolio-title">
              Portfolio
            </h2>
            {isOwnProfile && (
              <Button variant="outline" onClick={() => setLocation("/create-profile")} data-testid="manage-portfolio-button">
                Manage Portfolio
              </Button>
            )}
          </div>
          
          <PortfolioGrid 
            portfolioItems={artistProfile.portfolioItems || []} 
            isOwner={isOwnProfile}
            data-testid="portfolio-grid"
          />
        </div>
      </main>
    </div>
  );
}
