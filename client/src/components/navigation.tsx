import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserDropdown } from "@/components/UserDropdown";
import GlobalSearch from "@/components/global-search";
import NotificationCenter from "@/components/notification-center";
import ThemeToggle from "@/components/theme-toggle";
import { Menu, X, MessageSquare, Search, Users, ShoppingCart, Briefcase } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useCart } from "@/contexts/CartContext";
import CartDrawer from "@/components/cart-drawer";

export default function Navigation() {
  const { user, isAuthenticated } = useAuth();
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [location, setLocation] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  const getNavLinkClass = (path: string, isMobile = false) => {
    const baseClass = isMobile 
      ? "block px-3 py-2 text-base font-medium rounded-md transition-colors"
      : "px-2 py-2 text-sm font-medium transition-colors whitespace-nowrap rounded-md";
    
    if (isActive(path)) {
      return `${baseClass} text-primary bg-primary/10 font-semibold`;
    }
    
    return `${baseClass} text-neutral-600 hover:text-primary hover:bg-neutral-50 ${isMobile ? 'hover:bg-neutral-100' : ''}`;
  };

  return (
    <nav className="bg-white dark:bg-neutral-900 shadow-sm border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-50" data-testid="navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center min-h-16 py-2">
          {/* Logo - Always links to main page */}
          <div className="flex items-center">
            <Link href="/" className="cursor-pointer hover:opacity-80 transition-opacity" data-testid="logo-link">
              <h1 className="text-2xl font-inter font-bold text-primary" data-testid="logo">ArtConnect</h1>
            </Link>
          </div>

          {/* Desktop Navigation - Simplified core links */}
          <div className="hidden md:flex items-center flex-1 justify-center mx-2">
            <div className="flex items-center gap-2">
              <Link href="/learn" className={getNavLinkClass("/learn")} data-testid="nav-learn">
                Learn
              </Link>
              <Link href="/opportunities" className={getNavLinkClass("/opportunities")} data-testid="nav-opportunities">
                Opportunities
              </Link>
              <Link href="/portfolio" className={getNavLinkClass("/portfolio")} data-testid="nav-portfolio">
                Gallery
              </Link>
              <Link 
                href="/forum" 
                className={getNavLinkClass("/forum")} 
                data-testid="nav-forum"
                onClick={() => window.dispatchEvent(new CustomEvent('forum-nav-click'))}
              >
                Forum
              </Link>
              <Link href="/about" className={getNavLinkClass("/about")} data-testid="nav-about">
                About
              </Link>
            </div>
          </div>

          {/* Right side with search and auth - balanced with logo */}
          <div className="hidden md:flex items-center space-x-4">
            <GlobalSearch />
            
            {isAuthenticated && user ? (
              <>
                {/* Cart Button - Show for all authenticated users */}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setIsCartOpen(true)}
                  className="relative hover:bg-neutral-100"
                  data-testid="nav-cart-button"
                >
                  <ShoppingCart className="h-5 w-5 text-neutral-600" />
                  {totalItems > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-purple-600 text-white text-xs font-bold rounded-full">
                      {totalItems}
                    </Badge>
                  )}
                </Button>
                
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
                
                {/* Notification Center */}
                <NotificationCenter />
                
                {/* Theme Toggle */}
                <ThemeToggle />
                
                <UserDropdown user={user} onLogout={async () => {
                  try {
                    await fetch("/api/demo-logout", { method: "POST" });
                    // Force full page reload to clear auth state
                    window.location.href = "/";
                  } catch (error) {
                    // Fallback to OIDC logout - API endpoints must use full page navigation
                    window.location.href = "/api/logout";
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

        {/* Mobile Navigation Menu - Simplified */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200" data-testid="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link href="/learn" className={getNavLinkClass("/learn", true)} data-testid="mobile-nav-learn">Learn</Link>
              <Link href="/opportunities" className={getNavLinkClass("/opportunities", true)} data-testid="mobile-nav-opportunities">Opportunities</Link>
              <Link href="/portfolio" className={getNavLinkClass("/portfolio", true)} data-testid="mobile-nav-portfolio">Gallery</Link>
              <Link 
                href="/forum" 
                className={getNavLinkClass("/forum", true)} 
                data-testid="mobile-nav-forum"
                onClick={() => window.dispatchEvent(new CustomEvent('forum-nav-click'))}
              >Forum</Link>
              <Link href="/about" className={getNavLinkClass("/about", true)} data-testid="mobile-nav-about">About</Link>
              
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
                      className={`flex items-center ${getNavLinkClass("/home", true)}`}
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-nav-dashboard"
                    >
                      <Users className="mr-3 h-4 w-4" />
                      Dashboard
                    </Link>
                    {/* Cart - Show for all authenticated users */}
                    <button
                      onClick={() => {
                        setIsCartOpen(true);
                        setMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center px-3 py-2 text-base font-medium text-neutral-600 hover:text-primary hover:bg-neutral-100 rounded-md transition-colors"
                      data-testid="mobile-nav-cart"
                    >
                      <ShoppingCart className="mr-3 h-4 w-4" />
                      Cart
                      {totalItems > 0 && (
                        <Badge className="ml-2 h-5 w-5 flex items-center justify-center p-0 bg-purple-600 text-white text-xs font-bold rounded-full">
                          {totalItems}
                        </Badge>
                      )}
                    </button>
                    <Link
                      href="/messages"
                      className={`flex items-center ${getNavLinkClass("/messages", true)}`}
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-nav-messages"
                    >
                      <MessageSquare className="mr-3 h-4 w-4" />
                      Messages
                    </Link>
                    <div className="flex items-center justify-between px-3 py-2">
                      <div className="flex items-center space-x-3">
                        <NotificationCenter />
                        <ThemeToggle />
                      </div>
                    </div>
                    <button
                      onClick={() => window.location.href = "/api/logout"}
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
      
      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </nav>
  );
}