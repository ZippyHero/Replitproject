import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Helmet } from "react-helmet-async";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";

export default function ConfirmEmailChange() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      setStatus("error");
      setMessage("Invalid confirmation link. No token provided.");
      return;
    }

    const confirmChange = async () => {
      try {
        const response = await apiRequest("POST", "/api/confirm-email-change", { token });
        const data = await response.json();
        setStatus("success");
        setMessage(data.message || "Your email address has been updated successfully.");
        toast({ title: "Email Updated", description: data.message });
      } catch (error: any) {
        setStatus("error");
        setMessage(error?.message || "Failed to confirm email change. The link may be invalid or expired.");
      }
    };

    confirmChange();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Confirm Email Change | ArtConnect</title>
      </Helmet>
      <Navigation />
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Card>
          <CardHeader className="text-center">
            {status === "loading" && (
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            )}
            {status === "success" && (
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            )}
            {status === "error" && (
              <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            )}
            <CardTitle>
              {status === "loading" && "Confirming Email Change..."}
              {status === "success" && "Email Updated!"}
              {status === "error" && "Email Change Failed"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">{message}</p>
            {status === "success" && (
              <p className="text-sm text-muted-foreground">
                Please sign in again with your new email address.
              </p>
            )}
            <div className="flex flex-col gap-2">
              {status === "success" ? (
                <Link href="/sign-in">
                  <Button className="w-full">Sign In</Button>
                </Link>
              ) : status === "error" ? (
                <>
                  <Link href="/settings/account">
                    <Button className="w-full">Try Again</Button>
                  </Link>
                  <Link href="/">
                    <Button variant="outline" className="w-full">Go Home</Button>
                  </Link>
                </>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
      <AIAssistant />
    </div>
  );
}
