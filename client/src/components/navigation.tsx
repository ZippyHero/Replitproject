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
            <a href="/" className="cursor-pointer hover:opacity-80 transition-opacity" data-testid="logo-link">
              <h1 className="text-2xl font-inter font-bold text-primary" data-testid="logo">ArtConnect</h1>
            </a>
          </div>

          {/* Desktop Navigation - Evenly spaced buttons */}
          <div className="hidden md:flex items-center flex-1 justify-center max-w-3xl mx-4">
            <div className="flex items-center justify-between w-full">
              <a href="/browse-artists" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-browse-artists">Browse Artists</a>
              <a href="/jobs" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-find-jobs">Job Board</a>
              <a href="/commission" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-post-commission">Commission Work</a>
              <a href="/video-portfolio" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-video-portfolio">Video Portfolio</a>
              <a href="/promotion" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-promotion">Artist Tips</a>
              <a href="/about" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-about-us">About Us</a>
              {user?.role === 'admin' && (
                <>
                  <a href="/moderation-demo" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-moderation-demo">Safety Demo</a>
                  <a href="/admin" className="text-neutral-600 hover:text-primary px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap" data-testid="nav-admin">Admin</a>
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
                <UserDropdown user={user} onLogout={() => window.location.href = "/api/logout"} />
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Button 
                  onClick={async () => {
                    try {
                      const response = await fetch("/api/demo-login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ userEmail: "demo@example.com", userType: "client" }),
                      });
                      if (response.ok) window.location.reload();
                    } catch (error) {
                      console.error("Login failed:", error);
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white" 
                  data-testid="button-sign-in-register"
                >
                  Demo Login
                </Button>
                <Button 
                  onClick={async () => {
                    try {
                      const response = await fetch("/api/create-admin", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                      });
                      if (response.ok) window.location.reload();
                    } catch (error) {
                      console.error("Admin creation failed:", error);
                    }
                  }}
                  variant="outline"
                  className="border-red-600 text-red-600 hover:bg-red-50" 
                  data-testid="button-admin-login"
                >
                  Admin
                </Button>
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
              <a href="/browse-artists" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-browse-artists">Browse Artists</a>
              <a href="/jobs" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-find-jobs">Job Board</a>
              <a href="/commission" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-post-commission">Commission Work</a>
              <a href="/video-portfolio" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-video-portfolio">Video Portfolio</a>
              <a href="/promotion" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-promotion">Artist Tips</a>
              <a href="/about" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-about-us">About Us</a>
              {user?.role === 'admin' && (
                <>
                  <a href="/moderation-demo" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-moderation-demo">Safety Demo</a>
                  <a href="/admin" className="block px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors" data-testid="mobile-nav-admin">Admin</a>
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
                      onClick={() => window.location.href = "/api/logout"}
                      className="w-full text-left px-3 py-2 text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                      data-testid="mobile-nav-logout"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={async () => {
                        setMobileMenuOpen(false);
                        try {
                          const response = await fetch("/api/demo-login", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ userEmail: "demo@example.com", userType: "client" }),
                          });
                          if (response.ok) window.location.reload();
                        } catch (error) {
                          console.error("Login failed:", error);
                        }
                      }}
                      className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-base font-medium rounded-md transition-colors"
                      data-testid="mobile-nav-demo-login"
                    >
                      Demo Login
                    </button>
                    <button
                      onClick={async () => {
                        setMobileMenuOpen(false);
                        try {
                          const response = await fetch("/api/create-admin", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                          });
                          if (response.ok) window.location.reload();
                        } catch (error) {
                          console.error("Admin creation failed:", error);
                        }
                      }}
                      className="w-full px-3 py-2 border border-red-600 text-red-600 hover:bg-red-50 text-base font-medium rounded-md transition-colors"
                      data-testid="mobile-nav-admin-login"
                    >
                      Admin Login
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}