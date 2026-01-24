import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import AIAssistant from "@/components/ai-assistant";
import { Palette, Users, Shield, Mail, Lock, ArrowRight, CheckCircle, RefreshCw } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function SignIn() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  // Redirect if already authenticated - use useEffect to avoid state update during render
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const handleDemoLogin = async (userType: string, userKey?: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: email || "demo@example.com", 
          userType,
          userKey
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Welcome to ArtConnect!",
          description: `Logged in as ${result.user.firstName} ${result.user.lastName}`,
        });
        // Redirect to landing page
        navigate("/");
      } else {
        throw new Error("Login failed");
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Please try again or contact support",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRealLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: "Missing Information",
        description: "Please enter both email and password",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        toast({
          title: "Welcome Back!",
          description: `Successfully logged in as ${result.user.firstName}`,
        });
        // Redirect to landing page
        navigate("/");
      } else {
        if (result.requiresVerification) {
          setNeedsVerification(true);
          toast({
            title: "Email Verification Required",
            description: "Please check your email for the verification link",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Login Failed",
            description: result.message || "Invalid email or password",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Login Error",
        description: "Please check your connection and try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }

    setResendingVerification(true);
    try {
      const response = await fetch("/api/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        toast({
          title: "Verification Email Sent",
          description: "Please check your inbox for the verification link",
        });
      } else {
        toast({
          title: "Failed to Send",
          description: result.message || "Please try again later",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send verification email",
        variant: "destructive",
      });
    } finally {
      setResendingVerification(false);
    }
  };

  const handleAdminLogin = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/create-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminEmail, adminPassword }),
      });
      
      if (response.ok) {
        toast({
          title: "Admin Access Granted",
          description: "Welcome to ArtConnect Admin Dashboard",
        });
        setShowAdminLogin(false);
        setAdminEmail("");
        setAdminPassword("");
        navigate("/");
      } else {
        const data = await response.json();
        throw new Error(data.message || "Admin login failed");
      }
    } catch (error) {
      toast({
        title: "Admin Login Failed",
        description: error instanceof Error ? error.message : "Please try again or contact support",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100" data-testid="signin-page">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-6">
        <Link href="/">
          <div className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity" data-testid="logo-link">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Palette className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">ArtConnect</span>
          </div>
        </Link>
      </div>

      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center">
          {/* Welcome Section */}
          <div className="space-y-6">
            <div className="space-y-4">
              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100" data-testid="platform-badge">
                <CheckCircle className="w-4 h-4 mr-2" />
                Human-Verified Artists Only
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight" data-testid="signin-title">
                Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">ArtConnect</span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed" data-testid="signin-description">
                Where authentic creativity meets meaningful opportunities. Join our community of verified human artists and purpose-driven clients.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3" data-testid="feature-artists">
                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-gray-700">Connect with verified professional artists</span>
              </div>
              <div className="flex items-center space-x-3" data-testid="feature-projects">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Palette className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-gray-700">Discover meaningful creative projects</span>
              </div>
              <div className="flex items-center space-x-3" data-testid="feature-impact">
                <div className="w-8 h-8 bg-rose-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-rose-600" />
                </div>
                <span className="text-gray-700">Support social impact initiatives</span>
              </div>
            </div>
          </div>

          {/* Sign In Form */}
          <Card className="w-full max-w-md mx-auto shadow-xl border-0 bg-white/80 backdrop-blur-sm" data-testid="signin-card">
            <CardHeader className="text-center space-y-2">
              <CardTitle className="text-2xl font-bold text-gray-900" data-testid="card-title">Sign In</CardTitle>
              <CardDescription className="text-gray-600" data-testid="card-description">
                Welcome back to ArtConnect
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Sign Up Call to Action */}
              <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700 mb-3">
                  New to ArtConnect? Create your account to unlock all features!
                </p>
                <Link href="/signup">
                  <Button 
                    variant="outline" 
                    className="w-full border-blue-200 text-blue-700 hover:bg-blue-100"
                    data-testid="signup-link-button"
                  >
                    Create Account
                  </Button>
                </Link>
              </div>

              <Separator className="my-6" />

              {/* Login Form */}
              <form onSubmit={handleRealLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      data-testid="email-input"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      data-testid="password-input"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link href="/forgot-password" className="text-sm text-blue-600 hover:text-blue-700 hover:underline">
                    Forgot password?
                  </Link>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                  data-testid="real-login-button"
                >
                  {isLoading ? "Signing In..." : "Sign In"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>

                {needsVerification && (
                  <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 space-y-3">
                    <p className="text-sm text-amber-700">
                      <strong>Email verification required.</strong> Please check your inbox for the verification link, or click below to resend.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleResendVerification}
                      disabled={resendingVerification}
                      className="w-full border-amber-300 text-amber-700 hover:bg-amber-100"
                    >
                      <RefreshCw className={`w-4 h-4 mr-2 ${resendingVerification ? 'animate-spin' : ''}`} />
                      {resendingVerification ? "Sending..." : "Resend Verification Email"}
                    </Button>
                  </div>
                )}
              </form>

              {/* Demo Login Option - Development Only */}
              {import.meta.env.DEV && (
                <>
                  <Separator className="my-6" />
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-700 text-center">Quick Login (Dev Only)</h3>
                    
                    <Button
                      onClick={() => handleDemoLogin("client")}
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                      data-testid="demo-login-button"
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Try Demo Account
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                    
                    <p className="text-xs text-gray-500 text-center">
                      Demo account lets you explore all features. You can change your role (Artist, Client, Employer) from your profile page.
                    </p>
                  </div>
                </>
              )}

              {/* Admin Access - Available in both dev and production */}
              <Separator className="my-4" />
              <div className="space-y-3">
                {!showAdminLogin ? (
                  <Button
                    onClick={() => setShowAdminLogin(true)}
                    disabled={isLoading}
                    variant="outline"
                    className="w-full border-red-200 text-red-700 hover:bg-red-50"
                    data-testid="admin-login-button"
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Admin Access
                  </Button>
                ) : (
                  <div className="space-y-3 p-4 border border-red-200 rounded-lg bg-red-50/50">
                    <div className="flex items-center gap-2 text-red-700 font-medium">
                      <Shield className="w-4 h-4" />
                      Admin Login
                    </div>
                    <Input
                      type="email"
                      placeholder="Enter admin email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="border-red-200"
                      data-testid="admin-email-input"
                    />
                    <Input
                      type="password"
                      placeholder="Enter admin password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="border-red-200"
                      data-testid="admin-password-input"
                      onKeyDown={(e) => e.key === 'Enter' && handleAdminLogin()}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={handleAdminLogin}
                        disabled={isLoading || !adminEmail || !adminPassword}
                        className="flex-1 bg-red-600 hover:bg-red-700"
                        data-testid="admin-submit-button"
                      >
                        {isLoading ? "Logging in..." : "Login as Admin"}
                      </Button>
                      <Button
                        onClick={() => {
                          setShowAdminLogin(false);
                          setAdminEmail("");
                          setAdminPassword("");
                        }}
                        variant="outline"
                        className="border-red-200"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="text-center pt-4">
                <p className="text-sm text-gray-500">
                  New to ArtConnect?{" "}
                  <Link href="/about" className="text-blue-600 hover:text-blue-700 font-medium">
                    Learn more about our platform
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <AIAssistant />
    </div>
  );
}