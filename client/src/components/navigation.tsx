import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { UserDropdown } from "@/components/UserDropdown";
import GlobalSearch from "@/components/global-search";
import { Menu, X, MessageSquare, Search, Users } from "lucide-react";
import { Link } from "wouter";

export default function Navigation() {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm border-b border-neutral-200 sticky top-0 z-50" data-testid="navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Always links to main page */}
          <div className="flex items-center">
            <Link href="/" className="cursor-pointer hover:opacity-80 transition-opacity" data-testid="logo-link">
              <h1 className="text-2xl font-inter font-bold text-primary" data-testid="logo">ArtConnect</h1>
            </Link>
          </div>

          {/* Desktop Navigation - Evenly spaced buttons */}
          <div className="hidden md:flex items-center flex-1 justify-center max-w-3xl mx-4">
            <div className="flex items-center justify-between w-full">
              <Link href="/browse-artists" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-browse-artists">
                Browse Artists
              </Link>
              <Link href="/jobs" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-find-jobs">
                Job Board
              </Link>
              <Link href="/commission" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-post-commission">
                Commission Work
              </Link>
              <Link href="/gallery" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-gallery">
                Gallery
              </Link>
              <Link href="/promotion" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-promotion">
                Artist Tips
              </Link>
              <Link href="/about" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-about-us">
                About Us
              </Link>
              {user?.role === 'admin' && (
                <>
                  <Link href="/admin" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-admin-dashboard">
                    Admin
                  </Link>
                  <Link href="/moderation-demo" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-moderation-demo">
                    Safety Demo
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right side with search and auth - balanced with logo */}
          <div className="hidden md:flex items-center space-x-4">
            <GlobalSearch />
            
            {isAuthenticated && user ? (
              <>
                {/* Messages Icon Only - No Text */}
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
                <UserDropdown user={user} onLogout={async () => {
                  try {
                    await fetch("/api/demo-logout", { method: "POST" });
                    document.location.href = "/";
                  } catch (error) {
                    // Fallback to OIDC logout
                    document.location.href = "/api/logout";
                  }
                }} />
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/signup">
                  <Button 
                    variant="outline"
                    className="border-blue-600 text-blue-600 hover:bg-blue-50" 
                    data-testid="button-sign-up"
                  >
                    Sign Up
                  </Button>
                </Link>
                <Link href="/signin">
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700 text-white" 
                    data-testid="button-sign-in"
                  >
                    Sign In
                  </Button>
                </Link>
              </div>
            )}
          </div>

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
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200" data-testid="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link href="/browse-artists" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-browse-artists">Browse Artists</Link>
              <Link href="/jobs" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-find-jobs">Job Board</Link>
              <Link href="/commission" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-post-commission">Commission Work</Link>
              <Link href="/gallery" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-gallery">Gallery</Link>
              <Link href="/promotion" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-promotion">Artist Tips</Link>
              <Link href="/about" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-about-us">About Us</Link>
              {user?.role === 'admin' && (
                <>
                  <Link href="/admin" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-admin-dashboard">Admin</Link>
                  <Link href="/moderation-demo" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-moderation-demo">Safety Demo</Link>
                </>
              )}
              
              {/* Mobile Search */}
              <div className="px-3 py-2">
                <GlobalSearch />
              </div>
              
              {/* Authentication Section for Mobile */}
              <div className="border-t border-neutral-300 pt-3 mt-3">
                {isAuthenticated && user ? (
                  <>
                    <Link
                      href="/home"
                      className="flex items-center px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-nav-dashboard"
                    >
                      <Users className="mr-3 h-4 w-4" />
                      Dashboard
                    </Link>
                    <Link
                      href="/messages"
                      className="flex items-center px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-nav-messages"
                    >
                      <MessageSquare className="mr-3 h-4 w-4" />
                      Messages
                    </Link>
                    <button
                      onClick={() => document.location.href = "/api/logout"}
                      className="w-full text-left px-3 py-2 text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                      data-testid="mobile-nav-logout"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link href="/signin" onClick={() => setMobileMenuOpen(false)}>
                    <button
                      className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-base font-medium rounded-md transition-colors"
                      data-testid="mobile-nav-sign-in"
                    >
                      Sign In
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}