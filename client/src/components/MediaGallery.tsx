import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Clock, Eye, Trash2, Image, Music, Video, File, Download, Share, Heart } from "lucide-react";

interface MediaFile {
  id: string;
  title: string;
  description?: string;
  type: "video" | "image" | "audio";
  category?: string;
  tags?: string[];
  url: string;
  thumbnailUrl?: string;
  duration?: number;
  views: number;
  likes: number;
  fileName: string;
  fileSize: number;
  createdAt: string;
}

interface MediaGalleryProps {
  mediaFiles: MediaFile[];
  onDelete?: (id: string) => void;
  onPlay?: (media: MediaFile) => void;
  isLoading?: boolean;
}

export function MediaGallery({ mediaFiles = [], onDelete, onPlay, isLoading }: MediaGalleryProps) {
  const [selectedType, setSelectedType] = useState<"all" | "video" | "image" | "audio">("all");
  const [selectedMedia, setSelectedMedia] = useState<MediaFile | null>(null);

  const filteredMedia = mediaFiles.filter(media => 
    selectedType === "all" || media.type === selectedType
  );

  const getMediaIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="w-4 h-4" />;
      case "image":
        return <Image className="w-4 h-4" />;
      case "audio":
        return <Music className="w-4 h-4" />;
      default:
        return <File className="w-4 h-4" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const renderMediaPreview = (media: MediaFile) => {
    switch (media.type) {
      case "video":
        return (
          <div className="relative w-full aspect-video bg-gray-100 rounded-lg overflow-hidden group">
            {media.thumbnailUrl ? (
              <img 
                src={media.thumbnailUrl} 
                alt={media.title}
                className="w-full h-full object-contain bg-gray-50"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-blue-100">
                <Video className="w-16 h-16 text-purple-400" />
              </div>
            )}
            <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button
                size="lg"
                className="rounded-full bg-white bg-opacity-90 text-gray-900 hover:bg-opacity-100"
                onClick={() => onPlay?.(media)}
                data-testid={`play-video-${media.id}`}
              >
                <Play className="w-6 h-6" />
              </Button>
            </div>
            {media.duration && (
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                {formatDuration(media.duration)}
              </div>
            )}
          </div>
        );

      case "image":
        return (
          <div className="relative w-full aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden group cursor-pointer">
            <img 
              src={media.url} 
              alt={media.title}
              className="w-full h-full object-contain bg-gray-50 transition-transform group-hover:scale-105"
              onClick={() => setSelectedMedia(media)}
            />
            <div className="absolute inset-0 bg-black bg-opacity-20 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        );

      case "audio":
        return (
          <div className="relative w-full aspect-[4/3] bg-gradient-to-br from-green-100 to-blue-100 rounded-lg overflow-hidden group flex items-center justify-center">
            <div className="text-center">
              <Music className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPlay?.(media)}
                data-testid={`play-audio-${media.id}`}
              >
                <Play className="w-4 h-4 mr-2" />
                Play Audio
              </Button>
            </div>
            {media.duration && (
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                {formatDuration(media.duration)}
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg flex items-center justify-center">
            <File className="w-16 h-16 text-gray-400" />
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="media-gallery-loading">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="w-full aspect-[4/3] bg-gray-200 rounded-lg mb-4" />
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="media-gallery">
      {/* Filter Tabs */}
      <Tabs value={selectedType} onValueChange={(value: any) => setSelectedType(value)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all" data-testid="filter-all">
            All ({mediaFiles.length})
          </TabsTrigger>
          <TabsTrigger value="video" data-testid="filter-video">
            <Video className="w-4 h-4 mr-2" />
            Videos ({mediaFiles.filter(m => m.type === "video").length})
          </TabsTrigger>
          <TabsTrigger value="image" data-testid="filter-image">
            <Image className="w-4 h-4 mr-2" />
            Images ({mediaFiles.filter(m => m.type === "image").length})
          </TabsTrigger>
          <TabsTrigger value="audio" data-testid="filter-audio">
            <Music className="w-4 h-4 mr-2" />
            Audio ({mediaFiles.filter(m => m.type === "audio").length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Media Grid */}
      {filteredMedia.length === 0 ? (
        <div className="text-center py-12" data-testid="empty-gallery">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            {selectedType === "all" ? (
              <File className="w-12 h-12 text-gray-400" />
            ) : (
              getMediaIcon(selectedType)
            )}
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No {selectedType === "all" ? "media" : selectedType} files yet
          </h3>
          <p className="text-gray-500">
            Upload your first {selectedType === "all" ? "media file" : selectedType} to get started
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMedia.map((media) => (
            <Card key={media.id} className="overflow-hidden hover:shadow-lg transition-shadow" data-testid={`media-card-${media.id}`}>
              <CardContent className="p-0">
                {renderMediaPreview(media)}
                
                <div className="p-4 space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate" title={media.title}>
                        {media.title}
                      </h3>
                      {media.description && (
                        <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                          {media.description}
                        </p>
                      )}
                    </div>
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(media.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        data-testid={`delete-media-${media.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      {getMediaIcon(media.type)}
                      <span className="capitalize">{media.type}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye className="w-4 h-4" />
                      <span>{media.views}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>{media.likes}</span>
                    </div>
                  </div>

                  {/* Tags and Category */}
                  {(media.category || media.tags?.length) && (
                    <div className="flex flex-wrap gap-2">
                      {media.category && (
                        <Badge variant="secondary" className="text-xs">
                          {media.category}
                        </Badge>
                      )}
                      {media.tags?.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {media.tags && media.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{media.tags.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="text-xs text-gray-400">
                      {formatFileSize(media.fileSize)}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" data-testid={`share-media-${media.id}`}>
                        <Share className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" data-testid={`download-media-${media.id}`}>
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Image Modal */}
      {selectedMedia?.type === "image" && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedMedia(null)}
          data-testid="image-modal"
        >
          <div className="max-w-4xl max-h-full" onClick={(e) => e.stopPropagation()}>
            <img 
              src={selectedMedia.url} 
              alt={selectedMedia.title}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}