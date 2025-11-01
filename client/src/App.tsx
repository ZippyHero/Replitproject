import { Switch, Route } from "wouter";
import { lazy } from "react";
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
import Gallery from "@/pages/gallery";
import UserGallery from "@/pages/user-gallery";
import PublicGallery from "@/pages/public-gallery";
import SignIn from "@/pages/signin";
import SignUp from "@/pages/signup";
import ModerationDemo from "@/pages/moderation-demo";
import AdminDashboard from "@/pages/admin-dashboard";
import Subscription from "@/pages/subscription";
import Checkout from "@/pages/checkout";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public routes available to everyone */}
      <Route path="/signin" component={SignIn} />
      <Route path="/signup" component={SignUp} />
      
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
      <Route path="/gallery" component={Gallery} />
      <Route path="/user-gallery" component={UserGallery} />
      
      {/* Other public pages */}
      <Route path="/about" component={About} />
      <Route path="/learn" component={Learn} />
      <Route path="/sources" component={Sources} />
      <Route path="/rules" component={Rules} />
      <Route path="/subscription" component={Subscription} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/moderation-demo" component={ModerationDemo} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/artist/:userId" component={ArtistProfile} />
      
      {/* Protected routes for authenticated users */}
      {!isLoading && isAuthenticated && (
        <>
          <Route path="/home" component={Home} />
          <Route path="/browse-jobs" component={BrowseJobs} />
          <Route path="/create-profile" component={CreateProfile} />
          <Route path="/post-job" component={PostJob} />
          <Route path="/my-jobs" component={MyJobs} />
          <Route path="/messages" component={Messages} />
        </>
      )}
      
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
