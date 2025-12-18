import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Heart, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface SaveButtonProps {
  targetType: "job" | "artist";
  targetId: string;
  variant?: "heart" | "bookmark";
  size?: "sm" | "default" | "lg";
}

export default function SaveButton({
  targetType,
  targetId,
  variant = "bookmark",
  size = "default",
}: SaveButtonProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [optimisticSaved, setOptimisticSaved] = useState<boolean | null>(null);

  const { data: savedStatus } = useQuery<{ isSaved: boolean }>({
    queryKey: ["/api/saved", targetType, targetId, "check"],
    queryFn: async () => {
      const res = await fetch(`/api/saved/${targetType}/${targetId}/check`);
      return res.json();
    },
    enabled: isAuthenticated,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/saved", { targetType, targetId });
    },
    onMutate: () => {
      setOptimisticSaved(true);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved"] });
      toast({
        title: "Saved!",
        description: `${targetType === "job" ? "Job" : "Artist"} added to your saved items.`,
      });
    },
    onError: () => {
      setOptimisticSaved(null);
      toast({
        title: "Error",
        description: "Failed to save item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/saved/${targetType}/${targetId}`);
    },
    onMutate: () => {
      setOptimisticSaved(false);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved"] });
      toast({
        title: "Removed",
        description: `${targetType === "job" ? "Job" : "Artist"} removed from your saved items.`,
      });
    },
    onError: () => {
      setOptimisticSaved(null);
      toast({
        title: "Error",
        description: "Failed to remove item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const isSaved = optimisticSaved ?? savedStatus?.isSaved ?? false;
  const Icon = variant === "heart" ? Heart : Bookmark;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save items.",
        variant: "destructive",
      });
      return;
    }

    if (isSaved) {
      unsaveMutation.mutate();
    } else {
      saveMutation.mutate();
    }
  };

  const sizeClasses = {
    sm: "h-8 w-8",
    default: "h-10 w-10",
    lg: "h-12 w-12",
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className={sizeClasses[size]}
      onClick={handleClick}
      disabled={saveMutation.isPending || unsaveMutation.isPending}
      data-testid={`save-${targetType}-${targetId}`}
    >
      <Icon
        className={`h-5 w-5 transition-colors ${
          isSaved
            ? "fill-current text-red-500"
            : "text-muted-foreground hover:text-foreground"
        }`}
      />
    </Button>
  );
}
