import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { getQueryFn } from "@/lib/queryClient";

export function useAuth() {
  const { data: user, isLoading, refetch } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    staleTime: 0, // Always check for fresh auth data
    refetchOnWindowFocus: true, // Refetch when window gains focus
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    refetch,
  };
}
