import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Pencil, Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PageContent {
  id: string;
  pageSlug: string;
  sectionKey: string;
  content: string;
  contentType: string;
  isAdminOnly: boolean;
  lastEditedBy: string | null;
  updatedAt: string;
  createdAt: string;
}

interface EditableContentProps {
  pageSlug: string;
  sectionKey: string;
  defaultContent: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  multiline?: boolean;
  canEdit?: boolean;
}

export function EditableContent({
  pageSlug,
  sectionKey,
  defaultContent,
  as: Component = "p",
  className = "",
  multiline = false,
  canEdit = false,
}: EditableContentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const { toast } = useToast();

  const { data: content, isLoading } = useQuery<PageContent>({
    queryKey: ["/api/page-content", pageSlug, sectionKey],
    enabled: !!pageSlug && !!sectionKey,
  });

  const displayContent = content?.content || defaultContent;

  useEffect(() => {
    setEditValue(displayContent);
  }, [displayContent]);

  const updateMutation = useMutation({
    mutationFn: async (newContent: string) => {
      const response = await apiRequest(
        "PUT",
        `/api/page-content/${pageSlug}/${sectionKey}`,
        { content: newContent, contentType: "text" }
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/page-content", pageSlug, sectionKey] });
      queryClient.invalidateQueries({ queryKey: ["/api/page-content", pageSlug] });
      setIsEditing(false);
      toast({
        title: "Content updated",
        description: "Your changes have been saved.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save",
        description: error.message || "Could not save your changes.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (editValue.trim() === displayContent) {
      setIsEditing(false);
      return;
    }
    updateMutation.mutate(editValue);
  };

  const handleCancel = () => {
    setEditValue(displayContent);
    setIsEditing(false);
  };

  if (isLoading) {
    return <Component className={className}>{defaultContent}</Component>;
  }

  if (isEditing) {
    return (
      <div className="relative group">
        {multiline ? (
          <Textarea
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="min-h-[100px] resize-none"
            autoFocus
            data-testid={`input-edit-${pageSlug}-${sectionKey}`}
          />
        ) : (
          <Input
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            autoFocus
            data-testid={`input-edit-${pageSlug}-${sectionKey}`}
          />
        )}
        <div className="flex gap-2 mt-2">
          <Button
            size="sm"
            onClick={handleSave}
            disabled={updateMutation.isPending}
            data-testid={`button-save-${pageSlug}-${sectionKey}`}
          >
            {updateMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            <span className="ml-1">Save</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleCancel}
            disabled={updateMutation.isPending}
            data-testid={`button-cancel-${pageSlug}-${sectionKey}`}
          >
            <X className="w-4 h-4" />
            <span className="ml-1">Cancel</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative group inline-block">
      <Component className={className}>{displayContent}</Component>
      {canEdit && (
        <Button
          size="sm"
          variant="ghost"
          className="absolute -right-8 top-0 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => setIsEditing(true)}
          data-testid={`button-edit-${pageSlug}-${sectionKey}`}
        >
          <Pencil className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
}

export function usePageContent(pageSlug: string) {
  return useQuery<PageContent[]>({
    queryKey: ["/api/page-content", pageSlug],
    enabled: !!pageSlug,
  });
}

export function useCanEditPage(pageSlug: string, userRole?: string): boolean {
  const adminOnlyPages = ["about", "landing"];
  const isAdminOnlyPage = adminOnlyPages.includes(pageSlug);
  
  if (!userRole) return false;
  
  if (isAdminOnlyPage) {
    return userRole === "admin" || userRole === "moderator";
  }
  
  return true;
}
