import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Clock, Eye, Trash2, Image, Music, Video, File } from "lucide-react";

interface VideoFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize?: number;
  duration?: number;
  isVideo: boolean;
  videoCategory?: string;
  description?: string;
  thumbnailUrl?: string;
  uploadedAt: string;
}

interface VideoGalleryProps {
  videos: VideoFile[];
  canEdit?: boolean;
  onDeleteVideo?: (videoId: string) => void;
}

const CATEGORY_LABELS = {
  'process': 'Work Process',
  'timelapse': 'Time-lapse',
  'tutorial': 'Tutorial',
  'progress_update': 'Progress Update'
};

const CATEGORY_COLORS = {
  'process': 'bg-blue-100 text-blue-800',
  'timelapse': 'bg-green-100 text-green-800',
  'tutorial': 'bg-purple-100 text-purple-800',
  'progress_update': 'bg-orange-100 text-orange-800'
};

export function VideoGallery({ videos, canEdit = false, onDeleteVideo }: VideoGalleryProps) {
  const [selectedVideo, setSelectedVideo] = useState<VideoFile | null>(null);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 MB';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const getCategoryLabel = (category?: string) => {
    return category ? CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] || category : 'Video';
  };

  const getCategoryColor = (category?: string) => {
    return category ? CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] || 'bg-gray-100 text-gray-800' : 'bg-gray-100 text-gray-800';
  };

  if (videos.length === 0) {
    return (
      <div className="text-center py-12">
        <Play className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No videos yet</h3>
        <p className="text-gray-500">Upload your first video to showcase your creative process</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => (
          <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative">
              {/* Video Thumbnail or Placeholder */}
              <div className="aspect-video bg-gray-900 flex items-center justify-center relative">
                {video.thumbnailUrl ? (
                  <img 
                    src={video.thumbnailUrl} 
                    alt={video.fileName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Play className="h-12 w-12 text-white opacity-80" />
                )}
                
                {/* Play Button Overlay */}
                <div 
                  className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                  onClick={() => setSelectedVideo(video)}
                >
                  <div className="bg-white bg-opacity-90 rounded-full p-3">
                    <Play className="h-6 w-6 text-gray-900" />
                  </div>
                </div>

                {/* Duration Badge */}
                {video.duration && (
                  <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDuration(video.duration)}
                  </div>
                )}

                {/* Category Badge */}
                <div className="absolute top-2 left-2">
                  <Badge className={getCategoryColor(video.videoCategory)}>
                    {getCategoryLabel(video.videoCategory)}
                  </Badge>
                </div>

                {/* Delete Button for Editable View */}
                {canEdit && onDeleteVideo && (
                  <Button
                    size="sm"
                    variant="destructive"
                    className="absolute top-2 right-2 h-8 w-8 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteVideo(video.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <CardContent className="p-4">
              <div className="space-y-2">
                <h4 className="font-medium truncate" title={video.fileName}>
                  {video.fileName}
                </h4>
                
                {video.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {video.description}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{formatFileSize(video.fileSize)}</span>
                  <span>{new Date(video.uploadedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Video Player Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <div>
                <h3 className="font-medium">{selectedVideo.fileName}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className={getCategoryColor(selectedVideo.videoCategory)}>
                    {getCategoryLabel(selectedVideo.videoCategory)}
                  </Badge>
                  {selectedVideo.duration && (
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(selectedVideo.duration)}
                    </span>
                  )}
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setSelectedVideo(null)}
              >
                Close
              </Button>
            </div>
            
            <div className="p-4">
              <video 
                src={selectedVideo.fileUrl} 
                controls 
                className="w-full h-auto max-h-[60vh]"
                autoPlay
              >
                Your browser does not support the video tag.
              </video>
              
              {selectedVideo.description && (
                <div className="mt-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm">{selectedVideo.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}