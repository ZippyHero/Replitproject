import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { 
  Upload, 
  X, 
  File, 
  Image, 
  Video, 
  Music, 
  FileText,
  AlertCircle,
  CheckCircle,
  Loader2,
  RotateCcw,
  Settings2,
  Trash2,
  Eye,
  EyeOff
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface MediaUploaderProps {
  portfolioId: string;
  onClose: () => void;
  onUploadComplete: () => void;
}

interface FileWithMetadata {
  file: File;
  title: string;
  description: string;
  category: string;
  isPublic: boolean;
  preview?: string;
  audioClip?: File;
  videoTrailer?: File;
  audioClipPreview?: string;
  videoTrailerPreview?: string;
  uploaded?: boolean;
  pendingModeration?: boolean;
  uploadFailed?: boolean;
  errorMessage?: string;
}

export function MediaUploader({ portfolioId, onClose, onUploadComplete }: MediaUploaderProps) {
  const [files, setFiles] = useState<FileWithMetadata[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showBatchPanel, setShowBatchPanel] = useState(false);
  const [batchCategory, setBatchCategory] = useState('digital_art');
  const [batchVisibility, setBatchVisibility] = useState<boolean | null>(null);
  const [currentUploadIndex, setCurrentUploadIndex] = useState(0);
  const [totalToUpload, setTotalToUpload] = useState(0);

  const uploadMutation = useMutation({
    mutationFn: async (fileData: FileWithMetadata) => {
      const formData = new FormData();
      formData.append('file', fileData.file);
      formData.append('title', fileData.title);
      formData.append('description', fileData.description);
      formData.append('category', fileData.category);
      formData.append('isPublic', fileData.isPublic.toString());
      
      // Add companion audio/video files if present
      if (fileData.audioClip) {
        formData.append('audioClip', fileData.audioClip);
      }
      if (fileData.videoTrailer) {
        formData.append('videoTrailer', fileData.videoTrailer);
      }

      const response = await fetch(`/api/portfolios/${portfolioId}/files`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Upload failed: ${response.statusText}`);
      }
      
      return await response.json();
    }
  });

  const processFiles = useCallback((selectedFiles: File[]) => {
    const newFiles: FileWithMetadata[] = [];
    
    selectedFiles.forEach((file) => {
      if (file.size > 100 * 1024 * 1024) {
        alert(`File ${file.name} is too large. Maximum size is 100MB.`);
        return;
      }

      newFiles.push({
        file,
        title: file.name.split('.')[0],
        description: '',
        category: getFileCategory(file.type),
        isPublic: false,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
      });
    });

    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    processFiles(selectedFiles);
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  }, [processFiles]);

  const applyBatchSettings = () => {
    setFiles(prev => prev.map(f => f.uploaded ? f : {
      ...f,
      category: batchCategory,
      isPublic: batchVisibility !== null ? batchVisibility : f.isPublic
    }));
    setShowBatchPanel(false);
  };

  const clearAllFiles = () => {
    files.forEach(f => {
      if (f.preview) URL.revokeObjectURL(f.preview);
    });
    setFiles([]);
  };

  const setAllPublic = (isPublic: boolean) => {
    setFiles(prev => prev.map(f => f.uploaded ? f : { ...f, isPublic }));
  };

  const retryFailedUploads = async () => {
    const failedIndices = files.map((f, i) => f.uploadFailed ? i : -1).filter(i => i >= 0);
    if (failedIndices.length === 0) return;
    
    setIsUploading(true);
    setUploadError(null);
    setTotalToUpload(failedIndices.length);
    
    let retrySuccessCount = 0;
    let retryFailCount = 0;
    
    for (let retryIndex = 0; retryIndex < failedIndices.length; retryIndex++) {
      const fileIndex = failedIndices[retryIndex];
      setCurrentUploadIndex(retryIndex);
      setUploadProgress(prev => ({ ...prev, [fileIndex]: 0 }));
      
      try {
        await uploadMutation.mutateAsync(files[fileIndex]);
        
        setFiles(prev => prev.map((f, idx) => 
          idx === fileIndex ? { ...f, uploaded: true, uploadFailed: false, errorMessage: undefined } : f
        ));
        setUploadProgress(prev => ({ ...prev, [fileIndex]: 100 }));
        retrySuccessCount++;
      } catch (error: any) {
        setFiles(prev => prev.map((f, idx) => 
          idx === fileIndex ? { ...f, uploadFailed: true, errorMessage: error?.message } : f
        ));
        retryFailCount++;
      }
    }
    
    setIsUploading(false);
    
    if (retryFailCount > 0) {
      setUploadError(`${retryFailCount} file(s) still failed. You can retry again.`);
    } else {
      onUploadComplete();
    }
  };

  const getFileCategory = (mimeType: string): string => {
    // Default to digital_art for most files, let user choose the specific art type
    if (mimeType.startsWith('audio/')) return 'music';
    return 'digital_art';
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return Image;
    if (mimeType.startsWith('video/')) return Video;
    if (mimeType.startsWith('audio/')) return Music;
    return FileText;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const updateFileMetadata = (index: number, field: keyof FileWithMetadata, value: any) => {
    setFiles(prev => prev.map((f, i) => i === index ? { ...f, [field]: value } : f));
  };

  const removeFile = (index: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      if (newFiles[index].preview) {
        URL.revokeObjectURL(newFiles[index].preview!);
      }
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const handleUpload = async () => {
    
    if (!portfolioId) {
      alert('Portfolio not ready. Please wait a moment and try again.');
      return;
    }
    
    const filesToUpload = files.filter(f => !f.uploaded);
    if (filesToUpload.length === 0) {
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setModerationWarning(null);
    setTotalToUpload(filesToUpload.length);
    setCurrentUploadIndex(0);
    
    let hasModerationWarning = false;
    let successCount = 0;
    let failCount = 0;
    
    for (let i = 0; i < files.length; i++) {
      const fileData = files[i];
      if (fileData.uploaded) continue;
      
      setCurrentUploadIndex(successCount + failCount);
      setUploadProgress(prev => ({ ...prev, [i]: 0 }));
      
      try {
        const result = await uploadMutation.mutateAsync(fileData);
        
        if (result.pendingModeration || result.moderationStatus === 'pending') {
          hasModerationWarning = true;
          setModerationWarning(result.warning || "Some uploads have been flagged for review and will remain private until approved.");
          setFiles(prev => prev.map((f, idx) => 
            idx === i ? { ...f, uploaded: true, pendingModeration: true, isPublic: false, uploadFailed: false } : f
          ));
        } else {
          setFiles(prev => prev.map((f, idx) => 
            idx === i ? { ...f, uploaded: true, uploadFailed: false } : f
          ));
        }
        
        successCount++;
        setUploadProgress(prev => ({ ...prev, [i]: 100 }));
      } catch (error: any) {
        failCount++;
        setFiles(prev => prev.map((f, idx) => 
          idx === i ? { ...f, uploadFailed: true, errorMessage: error?.message || 'Upload failed' } : f
        ));
        setUploadProgress(prev => ({ ...prev, [i]: 0 }));
      }
    }
    
    setIsUploading(false);
    
    if (failCount > 0) {
      setUploadError(`${failCount} file(s) failed to upload. You can retry failed uploads.`);
    } else if (!hasModerationWarning) {
      onUploadComplete();
    }
  };

  const categories = [
    { value: 'digital_art', label: 'Digital Art' },
    { value: 'traditional_art', label: 'Traditional Art' },
    { value: 'photography', label: 'Photography' },
    { value: 'video', label: 'Video/Animation' },
    { value: 'music', label: 'Music/Audio' },
    { value: 'sculpture', label: 'Sculpture' },
    { value: 'illustration', label: 'Illustration' },
    { value: 'graphic_design', label: 'Graphic Design' },
    { value: 'concept_art', label: 'Concept Art' },
    { value: 'mixed_media', label: 'Mixed Media' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>Upload Media Files</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Error Message */}
          {uploadError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-red-800">Upload Failed</h4>
                <p className="text-red-700 text-sm">{uploadError}</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                className="ml-auto text-red-600 hover:text-red-800"
                onClick={() => setUploadError(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Moderation Warning */}
          {moderationWarning && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold text-yellow-800">Content Under Review</h4>
                <p className="text-yellow-700 text-sm">{moderationWarning}</p>
                <p className="text-yellow-600 text-xs mt-1">Your file has been saved but will remain private until reviewed by a moderator.</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-yellow-600 hover:text-yellow-800"
                onClick={() => {
                  setModerationWarning(null);
                  onUploadComplete();
                }}
              >
                OK
              </Button>
            </div>
          )}

          {/* File Selection with Drag & Drop */}
          <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
              isDragOver 
                ? 'border-purple-500 bg-purple-50 scale-[1.02]' 
                : 'border-gray-300 hover:border-purple-400 hover:bg-gray-50'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className={`w-12 h-12 mx-auto mb-4 transition-colors ${isDragOver ? 'text-purple-500' : 'text-gray-400'}`} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {isDragOver ? 'Drop files here!' : 'Drag & drop files or click to browse'}
            </h3>
            <p className="text-gray-600 mb-4">
              Supports images, videos, audio files, and documents up to 100MB each
            </p>
            <input
              type="file"
              multiple
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
              data-testid="input-file-upload"
            />
            <Button 
              type="button" 
              variant="outline" 
              className="cursor-pointer"
              onClick={() => {
                const fileInput = document.getElementById('file-upload') as HTMLInputElement;
                if (fileInput) {
                  fileInput.click();
                }
              }}
            >
              <File className="w-4 h-4 mr-2" />
              Select Files
            </Button>
          </div>

          {/* Overall Upload Progress */}
          {isUploading && totalToUpload > 0 && (
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-purple-700">
                  Uploading {currentUploadIndex + 1} of {totalToUpload} files...
                </span>
                <span className="text-sm text-purple-600">
                  {Math.round(((currentUploadIndex + 1) / totalToUpload) * 100)}%
                </span>
              </div>
              <Progress value={((currentUploadIndex + 1) / totalToUpload) * 100} className="h-2" />
            </div>
          )}

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-4">
              {/* Bulk Actions Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-900">
                  Files to Upload ({files.length})
                  {files.some(f => f.uploaded) && (
                    <span className="ml-2 text-sm font-normal text-green-600">
                      ({files.filter(f => f.uploaded).length} uploaded)
                    </span>
                  )}
                  {files.some(f => f.uploadFailed) && (
                    <span className="ml-2 text-sm font-normal text-red-600">
                      ({files.filter(f => f.uploadFailed).length} failed)
                    </span>
                  )}
                </h4>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowBatchPanel(!showBatchPanel)}
                    className="text-purple-600 border-purple-200 hover:bg-purple-50"
                  >
                    <Settings2 className="w-3 h-3 mr-1" />
                    Batch Settings
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setAllPublic(true)}
                    disabled={isUploading}
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    All Public
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setAllPublic(false)}
                    disabled={isUploading}
                  >
                    <EyeOff className="w-3 h-3 mr-1" />
                    All Private
                  </Button>
                  {files.some(f => f.uploadFailed) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={retryFailedUploads}
                      disabled={isUploading}
                      className="text-orange-600 border-orange-200 hover:bg-orange-50"
                    >
                      <RotateCcw className="w-3 h-3 mr-1" />
                      Retry Failed
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={clearAllFiles}
                    disabled={isUploading}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Clear All
                  </Button>
                </div>
              </div>

              {/* Batch Settings Panel */}
              {showBatchPanel && (
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 space-y-4">
                  <h5 className="font-medium text-purple-800">Apply to All Files</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-purple-700">Category</Label>
                      <select
                        value={batchCategory}
                        onChange={(e) => setBatchCategory(e.target.value)}
                        className="w-full px-3 py-2 border border-purple-200 rounded-md bg-white"
                      >
                        {categories.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label className="text-purple-700">Visibility</Label>
                      <select
                        value={batchVisibility === null ? 'keep' : batchVisibility ? 'public' : 'private'}
                        onChange={(e) => {
                          if (e.target.value === 'keep') setBatchVisibility(null);
                          else setBatchVisibility(e.target.value === 'public');
                        }}
                        className="w-full px-3 py-2 border border-purple-200 rounded-md bg-white"
                      >
                        <option value="keep">Keep Current</option>
                        <option value="public">Make All Public</option>
                        <option value="private">Make All Private</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={applyBatchSettings}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      Apply to All
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowBatchPanel(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
              
              {files.map((fileData, index) => {
                const FileIcon = getFileIcon(fileData.file.type);
                const progress = uploadProgress[index] || 0;
                
                return (
                  <Card key={index} className={`p-4 ${
                    fileData.uploaded ? 'border-green-200 bg-green-50/30' : 
                    fileData.uploadFailed ? 'border-red-200 bg-red-50/30' : ''
                  }`}>
                    <div className="flex items-start space-x-4">
                      {/* File Preview/Icon with Status Overlay */}
                      <div className="flex-shrink-0 relative">
                        {fileData.preview ? (
                          <img 
                            src={fileData.preview} 
                            alt={fileData.file.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                            <FileIcon className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                        {/* Status indicator overlay */}
                        {fileData.uploaded && (
                          <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-0.5">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                        )}
                        {fileData.uploadFailed && (
                          <div className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5">
                            <AlertCircle className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                      
                      {/* File Info and Metadata */}
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900">{fileData.file.name}</p>
                              {fileData.uploaded && (
                                <Badge className="bg-green-100 text-green-700 text-xs">Uploaded</Badge>
                              )}
                              {fileData.uploadFailed && (
                                <Badge className="bg-red-100 text-red-700 text-xs">Failed</Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              {formatFileSize(fileData.file.size)} • {fileData.file.type}
                            </p>
                            {fileData.errorMessage && (
                              <p className="text-xs text-red-600 mt-1">{fileData.errorMessage}</p>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFile(index)}
                            className="text-red-600 hover:text-red-700"
                            disabled={isUploading}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        {/* Upload Progress */}
                        {isUploading && progress > 0 && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        )}
                        
                        {/* Metadata Form */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor={`title-${index}`}>Title</Label>
                            <Input
                              id={`title-${index}`}
                              value={fileData.title}
                              onChange={(e) => updateFileMetadata(index, 'title', e.target.value)}
                              placeholder="Enter a descriptive title"
                              data-testid={`input-file-title-${index}`}
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor={`category-${index}`}>Category</Label>
                            <select
                              id={`category-${index}`}
                              value={fileData.category}
                              onChange={(e) => updateFileMetadata(index, 'category', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                              data-testid={`select-file-category-${index}`}
                            >
                              {categories.map((cat) => (
                                <option key={cat.value} value={cat.value}>
                                  {cat.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div className="md:col-span-2">
                            <Label htmlFor={`description-${index}`}>Description (Optional)</Label>
                            <Textarea
                              id={`description-${index}`}
                              value={fileData.description}
                              onChange={(e) => updateFileMetadata(index, 'description', e.target.value)}
                              placeholder="Describe your work, techniques used, or inspiration"
                              rows={2}
                              data-testid={`textarea-file-description-${index}`}
                            />
                          </div>
                          
                          <div className="md:col-span-2 flex items-center space-x-2">
                            {fileData.pendingModeration ? (
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                                  Pending Review
                                </Badge>
                                <span className="text-xs text-yellow-600">
                                  This file is under moderation review and will remain private until approved
                                </span>
                              </div>
                            ) : (
                              <>
                                <Checkbox
                                  id={`public-${index}`}
                                  checked={fileData.isPublic}
                                  onCheckedChange={(checked) => updateFileMetadata(index, 'isPublic', checked)}
                                  disabled={fileData.uploaded}
                                  data-testid={`checkbox-file-public-${index}`}
                                />
                                <Label htmlFor={`public-${index}`} className="text-sm">
                                  Make this file public in the gallery
                                </Label>
                              </>
                            )}
                          </div>
                          
                          {/* Companion Media Section - Only show for image files */}
                          {fileData.file.type.startsWith('image/') && (
                            <div className="md:col-span-2 border-t pt-4 mt-2">
                              <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                                <Music className="w-4 h-4" />
                                Add Companion Media (Optional)
                              </h5>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Audio Clip */}
                                <div className="space-y-2">
                                  <Label htmlFor={`audio-${index}`} className="text-sm flex items-center gap-2">
                                    <Music className="w-3 h-3 text-purple-600" />
                                    Music Clip
                                  </Label>
                                  {fileData.audioClip ? (
                                    <div className="flex items-center gap-2 p-2 bg-purple-50 rounded-lg">
                                      <Music className="w-4 h-4 text-purple-600" />
                                      <span className="text-sm text-purple-700 truncate flex-1">{fileData.audioClip.name}</span>
                                      <Button 
                                        size="sm" 
                                        variant="ghost" 
                                        className="h-6 w-6 p-0 text-red-500"
                                        onClick={() => updateFileMetadata(index, 'audioClip', undefined)}
                                      >
                                        <X className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <>
                                      <input
                                        type="file"
                                        id={`audio-${index}`}
                                        accept="audio/*"
                                        className="hidden"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file) {
                                            if (file.size > 50 * 1024 * 1024) {
                                              alert('Audio file must be under 50MB');
                                              return;
                                            }
                                            updateFileMetadata(index, 'audioClip', file);
                                          }
                                        }}
                                      />
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="w-full text-purple-600 border-purple-200 hover:bg-purple-50"
                                        onClick={() => document.getElementById(`audio-${index}`)?.click()}
                                      >
                                        <Music className="w-3 h-3 mr-2" />
                                        Add Music Clip
                                      </Button>
                                    </>
                                  )}
                                  <p className="text-xs text-gray-500">MP3, WAV, OGG (max 50MB)</p>
                                </div>
                                
                                {/* Video Trailer */}
                                <div className="space-y-2">
                                  <Label htmlFor={`video-${index}`} className="text-sm flex items-center gap-2">
                                    <Video className="w-3 h-3 text-blue-600" />
                                    Video Trailer
                                  </Label>
                                  {fileData.videoTrailer ? (
                                    <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                                      <Video className="w-4 h-4 text-blue-600" />
                                      <span className="text-sm text-blue-700 truncate flex-1">{fileData.videoTrailer.name}</span>
                                      <Button 
                                        size="sm" 
                                        variant="ghost" 
                                        className="h-6 w-6 p-0 text-red-500"
                                        onClick={() => updateFileMetadata(index, 'videoTrailer', undefined)}
                                      >
                                        <X className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <>
                                      <input
                                        type="file"
                                        id={`video-${index}`}
                                        accept="video/*"
                                        className="hidden"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file) {
                                            if (file.size > 100 * 1024 * 1024) {
                                              alert('Video file must be under 100MB');
                                              return;
                                            }
                                            updateFileMetadata(index, 'videoTrailer', file);
                                          }
                                        }}
                                      />
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="w-full text-blue-600 border-blue-200 hover:bg-blue-50"
                                        onClick={() => document.getElementById(`video-${index}`)?.click()}
                                      >
                                        <Video className="w-3 h-3 mr-2" />
                                        Add Video Trailer
                                      </Button>
                                    </>
                                  )}
                                  <p className="text-xs text-gray-500">MP4, WebM, MOV (max 100MB)</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Upload Actions */}
          {files.length > 0 && (
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="text-sm text-gray-600">
                {files.length} file{files.length !== 1 ? 's' : ''} ready to upload
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={onClose} disabled={isUploading}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleUpload} 
                  disabled={isUploading || files.length === 0}
                  className="bg-purple-600 hover:bg-purple-700"
                  data-testid="button-start-upload"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Files
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}