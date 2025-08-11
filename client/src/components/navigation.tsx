import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { UserDropdown } from "@/components/UserDropdown";
import { Menu, X, Palette, Briefcase, MessageSquare, Search } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Navigation() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getNavigationItems = () => {
    if (!user) return [];

    const commonItems = [
      { label: "Browse Artists", href: "/browse-artists", icon: Palette },
      { label: "Messages", href: "/messages", icon: MessageSquare },
    ];

    switch (user.userType) {
      case 'artist':
        return [
          ...commonItems,
          { label: "Find Jobs", href: "/browse-jobs", icon: Briefcase },
        ];
      case 'employer':
        return [
          ...commonItems,
          { label: "Post Job", href: "/post-job", icon: Briefcase },
        ];
      case 'client':
        return [
          ...commonItems,
          { label: "Request Commission", href: "/commission", icon: Briefcase },
        ];
      default:
        return commonItems;
    }
  };

  const navigationItems = getNavigationItems();



  return (
    <nav className="bg-white shadow-sm border-b border-neutral-200 sticky top-0 z-50" data-testid="navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0" data-testid="logo-link">
              <h1 className="text-2xl font-inter font-bold text-primary cursor-pointer hover:text-primary/80 transition-colors" data-testid="logo">
                ArtConnect
              </h1>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {/* Public navigation items */}
              <Link 
                href="/jobs"
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  location === '/jobs' 
                    ? 'text-primary' 
                    : 'text-neutral-600 hover:text-primary'
                }`}
                data-testid="nav-link-jobs"
              >
                Job Board
              </Link>
              <Link 
                href="/commission"
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  location === '/commission' 
                    ? 'text-primary' 
                    : 'text-neutral-600 hover:text-primary'
                }`}
                data-testid="nav-link-commission"
              >
                Commission Work
              </Link>
              <Link 
                href="/browse-artists"
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  location === '/browse-artists' 
                    ? 'text-primary' 
                    : 'text-neutral-600 hover:text-primary'
                }`}
                data-testid="nav-link-browse-artists"
              >
                Browse Artists
              </Link>
              <Link 
                href="/about"
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  location === '/about' 
                    ? 'text-primary' 
                    : 'text-neutral-600 hover:text-primary'
                }`}
                data-testid="nav-link-about"
              >
                About Us
              </Link>
              
              {/* Authenticated user items */}
              {isAuthenticated && navigationItems.map((item) => (
                <Link 
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 text-sm font-medium transition-colors ${
                    location === item.href 
                      ? 'text-primary' 
                      : 'text-neutral-600 hover:text-primary'
                  }`}
                  data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated && user ? (
              <>
                {/* Messages Icon */}
                <Link href="/messages">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="relative hover:bg-neutral-100"
                    data-testid="messages-button"
                  >
                    <MessageSquare className="h-5 w-5 text-neutral-600" />
                  </Button>
                </Link>

                {/* User Menu */}
                <UserDropdown user={user} onLogout={handleLogout} />

                {/* Mobile menu button */}
                <div className="md:hidden">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    data-testid="mobile-menu-button"
                  >
                    {mobileMenuOpen ? (
                      <X className="h-6 w-6" />
                    ) : (
                      <Menu className="h-6 w-6" />
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Button onClick={() => window.location.href = "/api/login"} data-testid="sign-in-register-button">
                  Sign In/Register
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isAuthenticated && mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200" data-testid="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {/* Messages link for mobile */}
              <Link
                href="/messages"
                className={`flex items-center px-3 py-2 text-base font-medium rounded-md transition-colors ${
                  location === '/messages'
                    ? 'bg-primary/10 text-primary'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-primary'
                }`}
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-link-messages"
              >
                <MessageSquare className="mr-3 h-4 w-4" />
                Messages
              </Link>
              
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-3 py-2 text-base font-medium rounded-md transition-colors ${
                    location === item.href
                      ? 'bg-primary/10 text-primary'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-primary'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                  data-testid={`mobile-nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <item.icon className="mr-3 h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
