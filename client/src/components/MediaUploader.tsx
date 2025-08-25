import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
  Loader2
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
}

export function MediaUploader({ portfolioId, onClose, onUploadComplete }: MediaUploaderProps) {
  const [files, setFiles] = useState<FileWithMetadata[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});

  const uploadMutation = useMutation({
    mutationFn: async (fileData: FileWithMetadata) => {
      const formData = new FormData();
      formData.append('file', fileData.file);
      formData.append('title', fileData.title);
      formData.append('description', fileData.description);
      formData.append('category', fileData.category);
      formData.append('isPublic', fileData.isPublic.toString());

      const response = await fetch(`/api/portfolios/${portfolioId}/files`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }
      
      return await response.json();
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('🔄 Frontend: handleFileSelect called'); // Debug log
    const selectedFiles = Array.from(event.target.files || []);
    
    console.log('🔄 Frontend: Files selected:', selectedFiles.length); // Debug log
    
    selectedFiles.forEach((file) => {
      // Check file type and size
      if (file.size > 100 * 1024 * 1024) { // 100MB limit
        alert(`File ${file.name} is too large. Maximum size is 100MB.`);
        return;
      }

      const fileWithMetadata: FileWithMetadata = {
        file,
        title: file.name.split('.')[0], // Remove extension
        description: '',
        category: getFileCategory(file.type),
        isPublic: true,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
      };

      setFiles(prev => {
        const updated = [...prev, fileWithMetadata];
        console.log('🔄 Frontend: Files state updated, total files:', updated.length);
        return updated;
      });
    });
  };

  const getFileCategory = (mimeType: string): string => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    return 'document';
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
    console.log('🔄 Frontend: Upload button clicked!', { filesCount: files.length, portfolioId });
    
    if (files.length === 0) {
      console.warn('⚠️ No files selected for upload');
      return;
    }

    setIsUploading(true);
    
    try {
      for (let i = 0; i < files.length; i++) {
        const fileData = files[i];
        console.log(`🔄 Frontend: Uploading file ${i + 1}/${files.length}:`, fileData.title);
        setUploadProgress(prev => ({ ...prev, [i]: 0 }));
        
        await uploadMutation.mutateAsync(fileData);
        
        setUploadProgress(prev => ({ ...prev, [i]: 100 }));
        console.log(`✅ Frontend: File ${i + 1} uploaded successfully`);
      }
      
      console.log('✅ Frontend: All files uploaded successfully!');
      onUploadComplete();
    } catch (error) {
      console.error('❌ Frontend: Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const categories = [
    { value: 'image', label: 'Image' },
    { value: 'video', label: 'Video' },
    { value: 'audio', label: 'Audio' },
    { value: 'document', label: 'Document' },
    { value: 'process', label: 'Work Process' },
    { value: 'tutorial', label: 'Tutorial' },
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
          {/* File Selection */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Choose files to upload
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
                console.log('🔄 Frontend: Select Files button clicked');
                const fileInput = document.getElementById('file-upload') as HTMLInputElement;
                if (fileInput) {
                  fileInput.click();
                } else {
                  console.error('❌ File input not found!');
                }
              }}
            >
              <File className="w-4 h-4 mr-2" />
              Select Files
            </Button>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">
                Files to Upload ({files.length})
              </h4>
              
              {files.map((fileData, index) => {
                const FileIcon = getFileIcon(fileData.file.type);
                const progress = uploadProgress[index] || 0;
                
                return (
                  <Card key={index} className="p-4">
                    <div className="flex items-start space-x-4">
                      {/* File Preview/Icon */}
                      <div className="flex-shrink-0">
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
                      </div>
                      
                      {/* File Info and Metadata */}
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{fileData.file.name}</p>
                            <p className="text-sm text-gray-600">
                              {formatFileSize(fileData.file.size)} • {fileData.file.type}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFile(index)}
                            className="text-red-600 hover:text-red-700"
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
                            <Checkbox
                              id={`public-${index}`}
                              checked={fileData.isPublic}
                              onCheckedChange={(checked) => updateFileMetadata(index, 'isPublic', checked)}
                              data-testid={`checkbox-file-public-${index}`}
                            />
                            <Label htmlFor={`public-${index}`} className="text-sm">
                              Make this file public in the gallery
                            </Label>
                          </div>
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