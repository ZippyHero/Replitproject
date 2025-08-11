import { useState } from "react";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Play, Upload, Clock, FileVideo, Image, Music, File } from "lucide-react";
import type { UploadResult } from "@uppy/core";

export interface MediaUploaderProps {
  onUploadComplete?: (media: any) => void;
}

export function MediaUploader({ onUploadComplete }: MediaUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [mediaType, setMediaType] = useState<"video" | "image" | "audio">("video");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const { toast } = useToast();

  const handleGetUploadParameters = async () => {
    try {
      const response = await fetch("/api/objects/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      
      if (!response.ok) throw new Error("Failed to get upload URL");
      
      const { uploadURL } = await response.json();
      return {
        method: "PUT" as const,
        url: uploadURL,
      };
    } catch (error) {
      toast({
        title: "Upload Error",
        description: "Failed to prepare upload. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    setIsUploading(true);
    try {
      const uploadedFile = result.successful?.[0];
      if (!uploadedFile?.uploadURL) {
        throw new Error("No upload URL found");
      }

      // Create media entry
      const response = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaUrl: uploadedFile.uploadURL,
          title: title || uploadedFile.name,
          description,
          type: mediaType,
          category,
          tags: tags.split(",").map(tag => tag.trim()).filter(Boolean),
          fileName: uploadedFile.name,
          fileSize: uploadedFile.size,
        }),
      });

      if (!response.ok) throw new Error("Failed to save media");

      const mediaData = await response.json();
      
      toast({
        title: "Success!",
        description: `${mediaType.charAt(0).toUpperCase() + mediaType.slice(1)} uploaded successfully`,
      });

      // Reset form
      setTitle("");
      setDescription("");
      setCategory("");
      setTags("");
      
      onUploadComplete?.(mediaData);
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to save media. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const getFileTypeAccept = () => {
    switch (mediaType) {
      case "video":
        return ".mp4,.avi,.mov,.wmv,.mkv,.webm";
      case "image":
        return ".jpg,.jpeg,.png,.gif,.webp,.bmp,.tiff";
      case "audio":
        return ".mp3,.wav,.ogg,.aac,.flac,.m4a";
      default:
        return "*";
    }
  };

  const getMediaIcon = () => {
    switch (mediaType) {
      case "video":
        return <FileVideo className="w-5 h-5" />;
      case "image":
        return <Image className="w-5 h-5" />;
      case "audio":
        return <Music className="w-5 h-5" />;
      default:
        return <File className="w-5 h-5" />;
    }
  };

  const getMaxFileSize = () => {
    switch (mediaType) {
      case "video":
        return 100 * 1024 * 1024; // 100MB for videos
      case "image":
        return 10 * 1024 * 1024; // 10MB for images
      case "audio":
        return 50 * 1024 * 1024; // 50MB for audio
      default:
        return 10 * 1024 * 1024;
    }
  };

  return (
    <Card className="w-full max-w-2xl" data-testid="media-uploader-card">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          {getMediaIcon()}
          <span>Upload Media</span>
        </CardTitle>
        <CardDescription>
          Share your creative work with videos, images, and audio
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Media Type Selection */}
        <div className="space-y-2">
          <Label htmlFor="media-type">Media Type</Label>
          <Select value={mediaType} onValueChange={(value: "video" | "image" | "audio") => setMediaType(value)}>
            <SelectTrigger data-testid="select-media-type">
              <SelectValue placeholder="Select media type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="video" data-testid="option-video">
                <div className="flex items-center space-x-2">
                  <FileVideo className="w-4 h-4" />
                  <span>Video</span>
                </div>
              </SelectItem>
              <SelectItem value="image" data-testid="option-image">
                <div className="flex items-center space-x-2">
                  <Image className="w-4 h-4" />
                  <span>Image</span>
                </div>
              </SelectItem>
              <SelectItem value="audio" data-testid="option-audio">
                <div className="flex items-center space-x-2">
                  <Music className="w-4 h-4" />
                  <span>Audio</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a title for your media"
            data-testid="input-media-title"
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your creative work..."
            rows={3}
            data-testid="textarea-media-description"
          />
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger data-testid="select-media-category">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {mediaType === "video" && (
                <>
                  <SelectItem value="timelapse">Time-lapse</SelectItem>
                  <SelectItem value="process">Work Process</SelectItem>
                  <SelectItem value="tutorial">Tutorial</SelectItem>
                  <SelectItem value="showcase">Showcase</SelectItem>
                  <SelectItem value="commission">Commission Work</SelectItem>
                </>
              )}
              {mediaType === "image" && (
                <>
                  <SelectItem value="portfolio">Portfolio</SelectItem>
                  <SelectItem value="sketch">Sketch</SelectItem>
                  <SelectItem value="finished">Finished Work</SelectItem>
                  <SelectItem value="commission">Commission</SelectItem>
                  <SelectItem value="concept">Concept Art</SelectItem>
                </>
              )}
              {mediaType === "audio" && (
                <>
                  <SelectItem value="original">Original Composition</SelectItem>
                  <SelectItem value="cover">Cover</SelectItem>
                  <SelectItem value="instrumental">Instrumental</SelectItem>
                  <SelectItem value="voice">Voice Work</SelectItem>
                  <SelectItem value="podcast">Podcast</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Enter tags separated by commas"
            data-testid="input-media-tags"
          />
          <p className="text-sm text-gray-500">
            Add tags to help people discover your work
          </p>
        </div>

        {/* File Upload */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Upload File</Label>
            <Badge variant="outline" className="text-xs">
              Max {Math.round(getMaxFileSize() / (1024 * 1024))}MB
            </Badge>
          </div>
          
          <ObjectUploader
            maxNumberOfFiles={1}
            maxFileSize={getMaxFileSize()}
            onGetUploadParameters={handleGetUploadParameters}
            onComplete={handleUploadComplete}
            buttonClassName="w-full"
          >
            <div className="flex items-center justify-center space-x-2 py-4">
              <Upload className="w-5 h-5" />
              <span>Choose {mediaType} file</span>
            </div>
          </ObjectUploader>
          
          <p className="text-sm text-gray-500">
            Supported formats: {getFileTypeAccept().replace(/\./g, "").toUpperCase()}
          </p>
        </div>

        {/* Upload Status */}
        {isUploading && (
          <div className="flex items-center space-x-2 text-blue-600">
            <Clock className="w-4 h-4 animate-spin" />
            <span>Processing upload...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}