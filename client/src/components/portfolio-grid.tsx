import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Trash2, Eye, Plus, Image as ImageIcon } from "lucide-react";

interface PortfolioItem {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  category: string;
  isPublic: boolean;
  sortOrder: number;
  createdAt: string;
}

interface PortfolioGridProps {
  portfolioItems: PortfolioItem[];
  isOwner?: boolean;
}

export default function PortfolioGrid({ portfolioItems, isOwner = false }: PortfolioGridProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      return await apiRequest("DELETE", `/api/portfolio/${itemId}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Portfolio item deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/artist-profiles"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          document.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete portfolio item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDelete = (itemId: string) => {
    if (confirm("Are you sure you want to delete this portfolio item?")) {
      deleteItemMutation.mutate(itemId);
    }
  };

  const formatCategory = (category: string) => {
    return category
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (!portfolioItems || portfolioItems.length === 0) {
    return (
      <div className="text-center py-12" data-testid="empty-portfolio">
        <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="w-8 h-8 text-neutral-400" />
        </div>
        <h3 className="text-lg font-semibold text-neutral-800 mb-2">No portfolio items yet</h3>
        <p className="text-neutral-600 mb-4">
          {isOwner 
            ? "Upload your first portfolio piece to showcase your work"
            : "This artist hasn't uploaded any portfolio items yet"
          }
        </p>
        {isOwner && (
          <Button onClick={() => document.location.href = "/create-profile"} data-testid="add-first-item-button">
            <Plus className="w-4 h-4 mr-2" />
            Add Portfolio Item
          </Button>
        )}
      </div>
    );
  }

  return (
    <div data-testid="portfolio-grid">
      {/* Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolioItems.map((item, index) => (
          <Card key={item.id} className="group overflow-hidden hover:shadow-lg transition-shadow" data-testid={`portfolio-item-${index}`}>
            <div className="relative aspect-square overflow-hidden">
              {/* Portfolio Image */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  // Fallback for broken images
                  (e.target as HTMLImageElement).src = `data:image/svg+xml;base64,${btoa(
                    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
                      <rect width="400" height="400" fill="#f3f4f6"/>
                      <text x="200" y="200" text-anchor="middle" dy="0.35em" font-family="Arial" font-size="16" fill="#9ca3af">
                        Image not found
                      </text>
                    </svg>`
                  )}`;
                }}
                data-testid={`portfolio-image-${index}`}
              />

              {/* Overlay on Hover */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="flex space-x-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedItem(item)}
                        data-testid={`view-item-${index}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto" data-testid="portfolio-modal">
                      <DialogHeader>
                        <DialogTitle data-testid="modal-title">{selectedItem?.title}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="relative aspect-video overflow-hidden rounded-lg">
                          <img
                            src={selectedItem?.imageUrl}
                            alt={selectedItem?.title}
                            className="w-full h-full object-contain bg-neutral-50"
                            data-testid="modal-image"
                          />
                        </div>
                        {selectedItem?.description && (
                          <div data-testid="modal-description">
                            <h4 className="font-medium text-neutral-800 mb-2">Description</h4>
                            <p className="text-neutral-600">{selectedItem.description}</p>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" data-testid="modal-category">
                            {formatCategory(selectedItem?.category || '')}
                          </Badge>
                          <span className="text-sm text-neutral-500" data-testid="modal-date">
                            {selectedItem && new Date(selectedItem.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {isOwner && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(item.id)}
                      disabled={deleteItemMutation.isPending}
                      data-testid={`delete-item-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Category Badge */}
              <div className="absolute top-2 left-2">
                <Badge variant="secondary" className="bg-black/50 text-white border-0" data-testid={`category-badge-${index}`}>
                  {formatCategory(item.category)}
                </Badge>
              </div>
            </div>

            <CardContent className="p-4">
              <h4 className="font-semibold text-neutral-800 mb-1 truncate" data-testid={`item-title-${index}`}>
                {item.title}
              </h4>
              {item.description && (
                <p className="text-sm text-neutral-600 line-clamp-2" data-testid={`item-description-${index}`}>
                  {item.description}
                </p>
              )}
            </CardContent>
          </Card>
        ))}

        {/* Add New Item Card (for owners) */}
        {isOwner && (
          <Card className="border-2 border-dashed border-neutral-300 hover:border-primary transition-colors cursor-pointer" data-testid="add-portfolio-item">
            <div className="aspect-square flex flex-col items-center justify-center p-6" onClick={() => document.location.href = "/create-profile"}>
              <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mb-3">
                <Plus className="w-6 h-6 text-neutral-400" />
              </div>
              <h4 className="font-medium text-neutral-800 mb-1">Add New Item</h4>
              <p className="text-sm text-neutral-500 text-center">Upload another portfolio piece</p>
            </div>
          </Card>
        )}
      </div>

      {/* Stats */}
      <div className="mt-8 text-center" data-testid="portfolio-stats">
        <p className="text-neutral-600">
          {portfolioItems.length} portfolio item{portfolioItems.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}
