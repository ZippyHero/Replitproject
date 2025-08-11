import { useState } from "react";
import { ObjectUploader } from "./ObjectUploader";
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

interface VideoUploaderProps {
  portfolioId: string;
  onVideoUploaded?: () => void;
}

const VIDEO_CATEGORIES = [
  { value: 'process', label: 'Work Process', description: 'Show your creative process in action' },
  { value: 'timelapse', label: 'Time-lapse', description: 'Fast-forward creation videos' },
  { value: 'tutorial', label: 'Tutorial', description: 'Educational content for the community' },
  { value: 'progress_update', label: 'Progress Update', description: 'Commission progress for clients' }
];

export function VideoUploader({ portfolioId, onVideoUploaded }: VideoUploaderProps) {
  const [videoCategory, setVideoCategory] = useState<string>('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleGetUploadParameters = async () => {
    const response = await fetch('/api/objects/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!response.ok) {
      throw new Error('Failed to get upload URL');
    }
    
    const { uploadURL } = await response.json();
    return {
      method: 'PUT' as const,
      url: uploadURL
    };
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (!videoCategory) {
      toast({
        title: "Error",
        description: "Please select a video category",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    
    try {
      const uploadedFile = result.successful?.[0];
      
      if (!uploadedFile) {
        throw new Error('No file was uploaded');
      }

      // Set object ACL policy
      const aclResponse = await fetch('/api/user-files', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileURL: uploadedFile.uploadURL })
      });

      if (!aclResponse.ok) {
        throw new Error('Failed to set file permissions');
      }

      const { objectPath } = await aclResponse.json();

      // Add video to portfolio
      const portfolioResponse = await fetch(`/api/portfolios/${portfolioId}/files`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: uploadedFile.name,
          fileUrl: objectPath,
          fileType: uploadedFile.type || 'video/mp4',
          fileSize: uploadedFile.size,
          isVideo: true,
          videoCategory: videoCategory,
          description: description || undefined
        })
      });

      if (!portfolioResponse.ok) {
        throw new Error('Failed to add video to portfolio');
      }

      toast({
        title: "Success",
        description: "Video uploaded successfully!"
      });

      // Reset form
      setVideoCategory('');
      setDescription('');
      onVideoUploaded?.();
      
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: "Failed to upload video. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileVideo className="h-5 w-5" />
          Upload Video Content
        </CardTitle>
        <CardDescription>
          Share your creative process, tutorials, or commission updates
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Video Category Selection */}
        <div>
          <Label htmlFor="category-select">Video Category</Label>
          <Select value={videoCategory} onValueChange={setVideoCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Choose video type..." />
            </SelectTrigger>
            <SelectContent>
              {VIDEO_CATEGORIES.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  <div>
                    <div className="font-medium">{category.label}</div>
                    <div className="text-sm text-gray-500">{category.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div>
          <Label htmlFor="description">Description (Optional)</Label>
          <Textarea
            id="description"
            placeholder="Describe what viewers will see in this video..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        {/* File Upload */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
          <div className="text-center">
            <div className="mb-4">
              <FileVideo className="mx-auto h-12 w-12 text-gray-400" />
            </div>
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={500 * 1024 * 1024} // 500MB for videos
              onGetUploadParameters={handleGetUploadParameters}
              onComplete={handleUploadComplete}
              buttonClassName="w-full"
            >
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Select Video File
              </div>
            </ObjectUploader>
            <p className="text-sm text-gray-500 mt-2">
              Support for MP4, MOV, AVI files up to 500MB
            </p>
          </div>
        </div>

        {/* Video Guidelines */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Video Guidelines</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Keep videos under 10 minutes for best viewing experience</li>
            <li>• Use clear, high-quality footage to showcase your work</li>
            <li>• For tutorials, consider adding voice narration</li>
            <li>• Process videos help clients understand your workflow</li>
            <li>• Time-lapse videos are great for showing long creative sessions</li>
          </ul>
        </div>

        {uploading && (
          <div className="text-center text-sm text-gray-600">
            Processing video upload...
          </div>
        )}
      </CardContent>
    </Card>
  );
}