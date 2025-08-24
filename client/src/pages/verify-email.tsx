import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Mail, Loader2, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function VerifyEmail() {
  const [searchParams] = useState(() => new URLSearchParams(window.location.search));
  const [, navigate] = useLocation();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link. Please check your email for the correct link.');
      return;
    }

    // Verify the token
    fetch(`/api/verify-email?token=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const result = await response.json();
        if (response.ok) {
          setStatus('success');
          setMessage(result.message);
        } else {
          setStatus('error');
          setMessage(result.message || 'Verification failed');
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Network error. Please try again later.');
      });
  }, [token]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-6">
        <Link href="/">
          <div className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">ArtConnect</span>
          </div>
        </Link>
      </div>

      <Card className="w-full max-w-md shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto mb-4">
            {status === 'loading' && (
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
            )}
            {status === 'success' && (
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            )}
            {status === 'error' && (
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
            )}
          </div>
          
          <CardTitle className="text-2xl font-bold text-gray-900">
            {status === 'loading' && 'Verifying Your Email'}
            {status === 'success' && 'Email Verified!'}
            {status === 'error' && 'Verification Failed'}
          </CardTitle>
          
          <CardDescription className="text-gray-600">
            {status === 'loading' && 'Please wait while we verify your email address...'}
            {status === 'success' && 'Your account has been successfully verified'}
            {status === 'error' && 'There was a problem verifying your email'}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Status Message */}
          <div className="text-center">
            <Badge 
              className={`inline-block px-4 py-2 ${
                status === 'success' 
                  ? 'bg-green-100 text-green-800 hover:bg-green-100' 
                  : status === 'error'
                  ? 'bg-red-100 text-red-800 hover:bg-red-100'
                  : 'bg-blue-100 text-blue-800 hover:bg-blue-100'
              }`}
            >
              {message}
            </Badge>
          </div>

          {/* Action Buttons */}
          {status === 'success' && (
            <div className="space-y-3">
              <Link href="/signin">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white">
                  Sign In to Your Account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Back to Home
                </Button>
              </Link>
            </div>
          )}
          
          {status === 'error' && (
            <div className="space-y-3">
              <Link href="/signin">
                <Button variant="outline" className="w-full">
                  Try Signing In
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Back to Home
                </Button>
              </Link>
            </div>
          )}
          
          {status === 'loading' && (
            <div className="text-center">
              <p className="text-sm text-gray-500">
                This usually takes just a few seconds...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}