import { Switch, Route, Redirect, useLocation } from "wouter";
import { lazy, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import AiAssistant from "@/components/ai-assistant";
import { CartProvider } from "@/contexts/CartContext";
import Landing from "@/pages/landing";
import About from "@/pages/about";
import Learn from "@/pages/learn";
import Home from "@/pages/home";
import BrowseArtists from "@/pages/browse-artists";
import BrowseJobs from "@/pages/browse-jobs";
import Jobs from "@/pages/jobs";
import JobDetail from "@/pages/job-detail";
import ArtistProfile from "@/pages/artist-profile";
import CreateProfile from "@/pages/create-profile";
import PostJob from "@/pages/post-job";
import MyJobs from "@/pages/my-jobs";
import Commission from "@/pages/commission";
import Messages from "@/pages/messages";
import Promotion from "@/pages/promotion";
import Sources from "@/pages/sources";
import Rules from "@/pages/rules";
import UserGallery from "@/pages/user-gallery";
import PublicGallery from "@/pages/public-gallery";
import SignIn from "@/pages/signin";
import SignUp from "@/pages/signup";
import VerifyEmail from "@/pages/verify-email";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import ModerationDemo from "@/pages/moderation-demo";
import AdminDashboard from "@/pages/admin-dashboard";
import Subscription from "@/pages/subscription";
import Checkout from "@/pages/checkout";
import NotFound from "@/pages/not-found";
import MyApplications from "@/pages/my-applications";
import UserGuide from "@/pages/user-guide";
import PortfolioAnalytics from "@/pages/portfolio-analytics";
import SavedItems from "@/pages/saved-items";
import NotificationSettings from "@/pages/notification-settings";
import AccountSettings from "@/pages/account-settings";
import ConfirmEmailChange from "@/pages/confirm-email-change";

// Protected Route Component - redirects to signin if not authenticated
function ProtectedRoute({ component: Component, path }: { component: any; path: string }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation('/signin');
    }
  }, [isAuthenticated, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <Component />;
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public routes available to everyone */}
      <Route path="/signin" component={SignIn} />
      <Route path="/signup" component={SignUp} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/confirm-email-change" component={ConfirmEmailChange} />
      
      {/* Simplified navigation routes */}
      <Route path="/opportunities" component={Jobs} />
      <Route path="/portfolio" component={PublicGallery} />
      <Route path="/forum" component={Promotion} />
      
      {/* Legacy routes for backwards compatibility */}
      <Route path="/jobs" component={Jobs} />
      <Route path="/jobs/:jobTitle" component={JobDetail} />
      <Route path="/browse-artists" component={BrowseArtists} />
      <Route path="/commission" component={Commission} />
      <Route path="/promotion" component={Promotion} />
      <Route path="/public-gallery" component={PublicGallery} />
      <Route path="/gallery" component={PublicGallery} />
      <Route path="/user-gallery" component={UserGallery} />
      
      {/* Other public pages */}
      <Route path="/about" component={About} />
      <Route path="/learn" component={Learn} />
      <Route path="/sources" component={Sources} />
      <Route path="/rules" component={Rules} />
      <Route path="/guide" component={UserGuide} />
      <Route path="/subscription" component={Subscription} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/moderation-demo" component={ModerationDemo} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/artist/:userId" component={ArtistProfile} />
      
      {/* Protected routes - redirect to signin if not authenticated */}
      <Route path="/home">
        {() => <ProtectedRoute component={Home} path="/home" />}
      </Route>
      <Route path="/profile">
        {() => <ProtectedRoute component={Home} path="/profile" />}
      </Route>
      <Route path="/browse-jobs">
        {() => <ProtectedRoute component={BrowseJobs} path="/browse-jobs" />}
      </Route>
      <Route path="/create-profile">
        {() => <ProtectedRoute component={CreateProfile} path="/create-profile" />}
      </Route>
      <Route path="/post-job">
        {() => <ProtectedRoute component={PostJob} path="/post-job" />}
      </Route>
      <Route path="/my-jobs">
        {() => <ProtectedRoute component={MyJobs} path="/my-jobs" />}
      </Route>
      <Route path="/messages">
        {() => <ProtectedRoute component={Messages} path="/messages" />}
      </Route>
      <Route path="/my-applications">
        {() => <ProtectedRoute component={MyApplications} path="/my-applications" />}
      </Route>
      <Route path="/portfolio-analytics">
        {() => <ProtectedRoute component={PortfolioAnalytics} path="/portfolio-analytics" />}
      </Route>
      <Route path="/saved">
        {() => <ProtectedRoute component={SavedItems} path="/saved" />}
      </Route>
      <Route path="/settings/notifications">
        {() => <ProtectedRoute component={NotificationSettings} path="/settings/notifications" />}
      </Route>
      <Route path="/settings/account">
        {() => <ProtectedRoute component={AccountSettings} path="/settings/account" />}
      </Route>
      
      {/* Main landing page route - always shows for everyone */}
      <Route path="/" component={Landing} />
      
      {/* Catch-all 404 route - must be last */}
      <Route path="/:rest*" component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
          <AiAssistant />
        </TooltipProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;
