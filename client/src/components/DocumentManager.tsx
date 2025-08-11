import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Plus, FileText, Upload, Download, Trash2, Star, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { UploadResult } from "@uppy/core";
import type { UserDocument } from "@shared/schema";

interface DocumentManagerProps {
  userId?: string;
}

export function DocumentManager({ userId }: DocumentManagerProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDocumentType, setSelectedDocumentType] = useState<"resume" | "cover_letter">("resume");

  // Fetch user documents
  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["/api/user-documents"],
    enabled: !!userId,
  });

  // Filter documents by type
  const resumes = (documents as UserDocument[]).filter((doc) => doc.documentType === "resume");
  const coverLetters = (documents as UserDocument[]).filter((doc) => doc.documentType === "cover_letter");

  // Add document mutation
  const addDocumentMutation = useMutation({
    mutationFn: async (documentData: any) => {
      return await apiRequest("/api/user-documents", "POST", documentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-documents"] });
      toast({
        title: "Success",
        description: "Document uploaded successfully!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to upload document: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Delete document mutation
  const deleteDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      return await apiRequest(`/api/user-documents/${documentId}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-documents"] });
      toast({
        title: "Success",
        description: "Document deleted successfully!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to delete document: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Activate document mutation
  const activateDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      return await apiRequest(`/api/user-documents/${documentId}/activate`, "PUT");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-documents"] });
      toast({
        title: "Success",
        description: "Document set as active!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to activate document: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    // Get presigned URL for object storage
    const response = await apiRequest("/api/objects/upload", "POST");
    return {
      method: "PUT" as const,
      url: (response as any).uploadURL,
    };
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const fileUrl = uploadedFile.uploadURL;
      
      // Add document to database
      addDocumentMutation.mutate({
        documentType: selectedDocumentType,
        fileName: uploadedFile.name || "Unknown",
        fileUrl,
        fileType: uploadedFile.type || "application/pdf",
        fileSize: uploadedFile.size || 0,
      });
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes("pdf")) return <FileText className="w-5 h-5 text-red-600" />;
    if (fileType.includes("doc")) return <FileText className="w-5 h-5 text-blue-600" />;
    return <FileText className="w-5 h-5 text-neutral-600" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleDeleteDocument = (document: UserDocument) => {
    deleteDocumentMutation.mutate(document.id);
  };

  const handleActivateDocument = (document: UserDocument) => {
    activateDocumentMutation.mutate(document.id);
  };

  if (!userId) {
    return null;
  }

  return (
    <Card data-testid="document-manager">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileText className="w-5 h-5" />
          <span>Resume & Cover Letter Manager</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-neutral-800">Upload Documents</h3>
          </div>
          
          <div className="flex items-center space-x-4">
            <Select 
              value={selectedDocumentType} 
              onValueChange={(value: "resume" | "cover_letter") => setSelectedDocumentType(value)}
              data-testid="document-type-select"
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Document Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="resume">Resume</SelectItem>
                <SelectItem value="cover_letter">Cover Letter</SelectItem>
              </SelectContent>
            </Select>

            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={10 * 1024 * 1024} // 10MB
              onGetUploadParameters={handleGetUploadParameters}
              onComplete={handleUploadComplete}
              buttonClassName="flex-1"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload {selectedDocumentType === "resume" ? "Resume" : "Cover Letter"}
            </ObjectUploader>
          </div>
        </div>

        {/* Resumes Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-neutral-800 flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Resumes ({resumes.length})</span>
          </h3>
          
          {resumes.length === 0 ? (
            <div className="text-center py-8 text-neutral-500" data-testid="no-resumes">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No resumes uploaded yet</p>
              <p className="text-sm">Upload your resume to get started</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {resumes.map((document: UserDocument) => (
                <div
                  key={document.id}
                  className={`flex items-center justify-between p-4 border rounded-lg bg-white hover:shadow-sm transition-shadow ${
                    document.isActive ? "border-primary bg-primary/5" : "border-neutral-200"
                  }`}
                  data-testid={`resume-${document.id}`}
                >
                  <div className="flex items-center space-x-3">
                    {getFileIcon(document.fileType)}
                    <div>
                      <p className="font-medium text-neutral-800 flex items-center space-x-2">
                        <span>{document.fileName}</span>
                        {document.isActive && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary text-primary-foreground">
                            <Star className="w-3 h-3 mr-1" />
                            Active
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {formatFileSize(document.fileSize || 0)} • Uploaded {new Date(document.uploadedAt || new Date()).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(document.fileUrl, '_blank')}
                      data-testid={`download-resume-${document.id}`}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    {!document.isActive && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleActivateDocument(document)}
                        data-testid={`activate-resume-${document.id}`}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          data-testid={`delete-resume-${document.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Resume</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{document.fileName}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteDocument(document)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cover Letters Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-neutral-800 flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Cover Letters ({coverLetters.length})</span>
          </h3>
          
          {coverLetters.length === 0 ? (
            <div className="text-center py-8 text-neutral-500" data-testid="no-cover-letters">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No cover letters uploaded yet</p>
              <p className="text-sm">Upload your cover letters to get started</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {coverLetters.map((document: UserDocument) => (
                <div
                  key={document.id}
                  className={`flex items-center justify-between p-4 border rounded-lg bg-white hover:shadow-sm transition-shadow ${
                    document.isActive ? "border-primary bg-primary/5" : "border-neutral-200"
                  }`}
                  data-testid={`cover-letter-${document.id}`}
                >
                  <div className="flex items-center space-x-3">
                    {getFileIcon(document.fileType)}
                    <div>
                      <p className="font-medium text-neutral-800 flex items-center space-x-2">
                        <span>{document.fileName}</span>
                        {document.isActive && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary text-primary-foreground">
                            <Star className="w-3 h-3 mr-1" />
                            Active
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {formatFileSize(document.fileSize || 0)} • Uploaded {new Date(document.uploadedAt || new Date()).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(document.fileUrl, '_blank')}
                      data-testid={`download-cover-letter-${document.id}`}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    {!document.isActive && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleActivateDocument(document)}
                        data-testid={`activate-cover-letter-${document.id}`}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          data-testid={`delete-cover-letter-${document.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Cover Letter</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{document.fileName}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteDocument(document)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}