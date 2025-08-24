import { Switch, Route } from "wouter";
import { lazy } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import AiAssistant from "@/components/ai-assistant";
import Landing from "@/pages/landing";
import About from "@/pages/about";
import Home from "@/pages/home";
import BrowseArtists from "@/pages/browse-artists";
import BrowseJobs from "@/pages/browse-jobs";
import Jobs from "@/pages/jobs";
import JobDetail from "@/pages/job-detail";
import ArtistProfile from "@/pages/artist-profile";
import CreateProfile from "@/pages/create-profile";
import PostJob from "@/pages/post-job";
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
import VerifyEmail from "@/pages/verify-email";
import ModerationDemo from "@/pages/moderation-demo";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminCleanup from "@/pages/admin-cleanup";
import MonetizationStrategy from "@/pages/monetization-strategy";
import OperationalCosts from "@/pages/operational-costs";
import BootstrapStrategy from "@/pages/bootstrap-strategy";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public routes available to everyone */}
      <Route path="/signin" component={SignIn} />
      <Route path="/signup" component={SignUp} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/jobs" component={Jobs} />
      <Route path="/jobs/:jobTitle" component={JobDetail} />
      <Route path="/browse-artists" component={BrowseArtists} />
      <Route path="/commission" component={Commission} />
      <Route path="/about" component={About} />
      <Route path="/promotion" component={Promotion} />
      <Route path="/sources" component={Sources} />
      <Route path="/rules" component={Rules} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/user-gallery" component={UserGallery} />
      <Route path="/public-gallery" component={PublicGallery} />
      <Route path="/moderation-demo" component={ModerationDemo} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/cleanup" component={AdminCleanup} />
      <Route path="/monetization-strategy" component={MonetizationStrategy} />
      <Route path="/operational-costs" component={OperationalCosts} />
      <Route path="/bootstrap-strategy" component={BootstrapStrategy} />
      <Route path="/artist/:userId" component={ArtistProfile} />
      
      {/* Main landing page route - always shows for everyone */}
      <Route path="/" component={Landing} />
      
      {/* Protected routes for authenticated users */}
      {!isLoading && isAuthenticated && (
        <>
          <Route path="/home" component={Home} />
          <Route path="/browse-jobs" component={BrowseJobs} />
          <Route path="/create-profile" component={CreateProfile} />
          <Route path="/post-job" component={PostJob} />
          <Route path="/messages" component={Messages} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <AiAssistant />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
