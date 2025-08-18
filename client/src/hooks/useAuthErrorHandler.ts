import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

/**
 * Centralized authentication error handler hook
 * Prevents code duplication across multiple components
 */
export function useAuthErrorHandler() {
  const { toast } = useToast();

  const handleAuthError = (error: Error | unknown) => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        document.location.href = "/api/login";
      }, 500);
      return true; // Indicates auth error was handled
    }
    return false; // Not an auth error
  };

  return { handleAuthError };
}