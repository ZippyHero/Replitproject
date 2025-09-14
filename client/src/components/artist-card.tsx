import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Shield, MapPin, DollarSign } from "lucide-react";
import { useLocation } from "wouter";

interface ArtistCardProps {
  artist: {
    id: string;
    userId: string;
    displayName: string;
    specialty: string;
    bio?: string;
    location?: string;
    hourlyRate?: string;
    experience?: string;
    skills?: string[];
    user?: {
      id: string;
      email: string;
      firstName?: string;
      lastName?: string;
      profileImageUrl?: string;
      isVerified?: boolean;
    };
  };
}

export default function ArtistCard({ artist }: ArtistCardProps) {
  const [, setLocation] = useLocation();
  
  const formatSpecialty = (specialty: string) => {
    return specialty
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getUserInitials = () => {
    if (artist.user?.firstName && artist.user?.lastName) {
      return `${artist.user.firstName.charAt(0)}${artist.user.lastName.charAt(0)}`;
    }
    if (artist.displayName) {
      return artist.displayName.charAt(0).toUpperCase();
    }
    return 'A';
  };

  const handleViewProfile = () => {
    if (!artist.userId) {
      console.error('Artist userId is missing:', artist);
      return;
    }
    console.log('Navigating to artist profile:', artist.userId);
    setLocation(`/artist/${artist.userId}`);
  };

  const handleContact = () => {
    // Navigate to messages with this artist
    setLocation(`/messages?contact=${artist.userId}`);
  };

  return (
    <Card className="hover:shadow-xl transition-shadow duration-300 border border-neutral-100" data-testid="artist-card">
      {/* Portfolio Cover */}
      <div className="h-48 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/20"></div>
        {artist.user?.profileImageUrl ? (
          <img 
            src={artist.user.profileImageUrl} 
            alt={`${artist.displayName} profile picture`}
            className="w-full h-full object-cover z-10"
            data-testid="artist-cover-image"
          />
        ) : (
          <div className="text-6xl font-bold text-primary/20 z-10" data-testid="artist-cover">
            {formatSpecialty(artist.specialty).charAt(0)}
          </div>
        )}
        {artist.user?.isVerified && (
          <Badge className="absolute top-3 right-3 bg-accent/90 text-white" data-testid="verified-badge">
            <Shield className="w-3 h-3 mr-1" />
            Verified
          </Badge>
        )}
      </div>

      <CardContent className="p-6">
        {/* Artist Info */}
        <div className="flex items-start space-x-3 mb-4">
          <Avatar className="w-12 h-12" data-testid="artist-avatar">
            <AvatarImage 
              src={artist.user?.profileImageUrl} 
              alt={`${artist.displayName} profile picture`}
            />
            <AvatarFallback>{getUserInitials()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-neutral-800 truncate" data-testid="artist-name">
              {artist.displayName}
            </h3>
            <p className="text-sm text-neutral-500" data-testid="artist-specialty">
              {formatSpecialty(artist.specialty)}
            </p>
            {artist.location && (
              <p className="text-xs text-neutral-400 flex items-center mt-1" data-testid="artist-location">
                <MapPin className="w-3 h-3 mr-1" />
                {artist.location}
              </p>
            )}
          </div>
        </div>

        {/* Bio */}
        {artist.bio && (
          <p className="text-neutral-600 text-sm mb-4 line-clamp-2" data-testid="artist-bio">
            {artist.bio}
          </p>
        )}

        {/* Skills */}
        {artist.skills && artist.skills.length > 0 && (
          <div className="mb-4" data-testid="artist-skills">
            <div className="flex flex-wrap gap-1">
              {artist.skills.slice(0, 3).map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs" data-testid={`skill-${index}`}>
                  {skill}
                </Badge>
              ))}
              {artist.skills.length > 3 && (
                <Badge variant="outline" className="text-xs" data-testid="more-skills">
                  +{artist.skills.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Stats and Actions */}
        <div className="space-y-3">
          {/* Rating and Price Row */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-3 text-neutral-500">
              <span className="flex items-center" data-testid="artist-rating">
                <Star className="w-4 h-4 text-yellow-400 mr-1" />
                4.9
              </span>
              {artist.hourlyRate && (
                <span className="flex items-center" data-testid="artist-rate">
                  <DollarSign className="w-4 h-4 mr-1" />
                  ${artist.hourlyRate}/hr
                </span>
              )}
            </div>
          </div>
          
          {/* Action Buttons Row */}
          <div className="flex space-x-2 w-full">
            <Button variant="ghost" size="sm" className="flex-1" onClick={handleContact} data-testid="contact-artist-button">
              Contact
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1" 
              onClick={handleViewProfile} 
              disabled={!artist.userId}
              data-testid="view-profile-button"
            >
              View Profile/Portfolio
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
