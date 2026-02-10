import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, LogOut, Shield, Settings, Briefcase, Heart, BarChart2, FileText, ImageIcon } from "lucide-react";
import { Link } from "wouter";
import type { User as UserType } from "@shared/schema";

interface UserDropdownProps {
  user: UserType;
  onLogout: () => void;
}

export function UserDropdown({ user, onLogout }: UserDropdownProps) {
  const getUserDisplayName = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    } else if (user.firstName) {
      return user.firstName;
    } else if (user.lastName) {
      return user.lastName;
    }
    return user.email || 'User';
  };

  const getUserInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    } else if (user.firstName) {
      return user.firstName[0].toUpperCase();
    } else if (user.lastName) {
      return user.lastName[0].toUpperCase();
    }
    return (user.email?.[0] || 'U').toUpperCase();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="user-menu-trigger">
          <Avatar className="h-8 w-8" data-testid="user-avatar">
            <AvatarImage src={user.profileImageUrl || undefined} alt="Profile" />
            <AvatarFallback>{getUserInitials()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <div className="flex flex-col space-y-1 p-2">
          <p className="text-sm font-medium leading-none" data-testid="user-display-name">
            {getUserDisplayName()}
          </p>
          <p className="text-xs leading-none text-muted-foreground" data-testid="user-email">
            {user.email}
          </p>
          <div className="flex flex-wrap items-center gap-1 mt-2">
            {user.userTypes?.map((type: string) => (
              <Badge key={type} variant="outline" className="text-xs capitalize" data-testid={`user-type-badge-${type}`}>
                {type}
              </Badge>
            ))}
            {user.role === 'admin' && (
              <Badge variant="destructive" className="text-xs" data-testid="admin-badge">
                <Shield className="w-3 h-3 mr-1" />
                Admin
              </Badge>
            )}
            {user.isVerified && (
              <Badge variant="secondary" className="text-xs bg-accent/10 text-accent" data-testid="verified-badge">
                <Shield className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            )}
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild data-testid="profile-menu-item">
          <Link href="/home" className="flex items-center">
            <User className="mr-2 h-4 w-4" />
            <span>Dashboard</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild data-testid="saved-menu-item">
          <Link href="/saved" className="flex items-center">
            <Heart className="mr-2 h-4 w-4" />
            <span>Saved Items</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild data-testid="account-settings-menu-item">
          <Link href="/settings/account" className="flex items-center">
            <Settings className="mr-2 h-4 w-4" />
            <span>Account Settings</span>
          </Link>
        </DropdownMenuItem>
        {user.userTypes?.includes('artist') && (
          <>
            <DropdownMenuItem asChild data-testid="my-portfolio-menu-item">
              <Link href="/home" className="flex items-center">
                <ImageIcon className="mr-2 h-4 w-4" />
                <span>My Portfolio</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild data-testid="my-applications-menu-item">
              <Link href="/my-applications" className="flex items-center">
                <FileText className="mr-2 h-4 w-4" />
                <span>My Applications</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild data-testid="portfolio-analytics-menu-item">
              <Link href="/portfolio-analytics" className="flex items-center">
                <BarChart2 className="mr-2 h-4 w-4" />
                <span>Portfolio Analytics</span>
              </Link>
            </DropdownMenuItem>
          </>
        )}
        {(user.userTypes?.includes('employer') || user.userTypes?.includes('client')) && (
          <>
            <DropdownMenuItem asChild data-testid="my-jobs-menu-item">
              <Link href="/my-jobs" className="flex items-center">
                <Briefcase className="mr-2 h-4 w-4" />
                <span>My Postings</span>
              </Link>
            </DropdownMenuItem>
          </>
        )}
        {user.role === 'admin' && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild data-testid="admin-menu-item">
              <Link href="/admin" className="flex items-center">
                <Shield className="mr-2 h-4 w-4" />
                <span>Admin Dashboard</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild data-testid="moderation-menu-item">
              <Link href="/moderation-demo" className="flex items-center">
                <Settings className="mr-2 h-4 w-4" />
                <span>Safety Demo</span>
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} data-testid="logout-menu-item">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}