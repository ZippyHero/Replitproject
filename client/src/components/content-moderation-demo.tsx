import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Shield, Upload, FileText, Image } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface ModerationResult {
  isViolation: boolean;
  confidence: number;
  violationType: string | null;
  reason: string;
  action: string;
  filename?: string;
  fileSize?: number;
  mimeType?: string;
}

export function ContentModerationDemo() {
  const [textContent, setTextContent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [textResult, setTextResult] = useState<ModerationResult | null>(null);
  const [fileResults, setFileResults] = useState<ModerationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<{ available: boolean; message: string } | null>(null);

  // Check service status on component mount
  const checkServiceStatus = async () => {
    try {
      const response = await fetch('/api/moderate/status');
      const data = await response.json();
      setServiceStatus(data);
    } catch (error) {
      // Log error for development debugging
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to check service status:', error);
      }
      setServiceStatus({ available: false, message: 'Service unavailable' });
    }
  };

  // Scan text content
  const scanText = async () => {
    if (!textContent.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/moderate/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: textContent, contentType: 'message' })
      });
      const result = await response.json();
      setTextResult(result);
    } catch (error) {
      // Log error for development debugging
      if (process.env.NODE_ENV === 'development') {
        console.error('Text moderation failed:', error);
      }
      setTextResult({
        isViolation: false,
        confidence: 0,
        violationType: null,
        reason: 'Moderation service unavailable',
        action: 'none'
      });
    } finally {
      setLoading(false);
    }
  };

  // Scan uploaded files
  const scanFiles = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    setLoading(true);
    try {
      const formData = new FormData();
      Array.from(selectedFiles).forEach(file => {
        formData.append('files', file);
      });

      const response = await fetch('/api/moderate/batch', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to scan files');
      }

      const data = await response.json();
      setFileResults(data.results);
    } catch (error) {
      // Log error for development debugging
      if (process.env.NODE_ENV === 'development') {
        console.error('File moderation failed:', error);
      }
      setFileResults([{
        isViolation: false,
        confidence: 0,
        violationType: null,
        reason: 'File scanning unavailable',
        action: 'none'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const getViolationBadge = (result: ModerationResult) => {
    if (!result.isViolation) {
      return <Badge variant="secondary" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Safe</Badge>;
    }

    const badgeClass = result.action === 'ban' ? 'bg-red-100 text-red-800' : 
                     result.action === 'remove' ? 'bg-orange-100 text-orange-800' : 
                     'bg-yellow-100 text-yellow-800';

    return <Badge variant="secondary" className={badgeClass}><AlertTriangle className="w-3 h-3 mr-1" />Violation</Badge>;
  };

  const getActionText = (action: string) => {
    switch (action) {
      case 'ban': return 'Immediate Ban';
      case 'remove': return 'Remove Content';
      case 'flag': return 'Flag for Review';
      default: return 'No Action';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-blue-600" />
            AI Content Moderation System
          </CardTitle>
          <p className="text-gray-600">
            Demonstration of ArtConnect's AI-powered content scanning for rule violations
          </p>
          
          {/* Service Status */}
          <div className="mt-4">
            <Button onClick={checkServiceStatus} variant="outline" size="sm">
              Check Service Status
            </Button>
            {serviceStatus && (
              <div className={`mt-2 p-3 rounded-lg ${serviceStatus.available ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                <p className="text-sm font-medium">{serviceStatus.message}</p>

                {!serviceStatus.available && (
                  <p className="text-xs mt-1">OpenAI or Anthropic API key required for content moderation</p>
                )}
              </div>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Text Content Scanning */}
      <Card data-testid="text-scanning-section">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Text Content Scanning
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Enter text content to scan for rule violations..."
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            rows={4}
            data-testid="input-text-content"
          />
          
          <Button 
            onClick={scanText} 
            disabled={loading || !textContent.trim()}
            data-testid="button-scan-text"
          >
            {loading ? 'Scanning...' : 'Scan Text Content'}
          </Button>

          {textResult && (
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Scan Results</h4>
                {getViolationBadge(textResult)}
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Confidence:</span> {Math.round(textResult.confidence * 100)}%
                </div>
                <div>
                  <span className="font-medium">Action:</span> {getActionText(textResult.action)}
                </div>
              </div>
              
              {textResult.violationType && (
                <div className="text-sm">
                  <span className="font-medium">Violation Type:</span> {textResult.violationType.replace('_', ' ').toUpperCase()}
                </div>
              )}
              
              <div className="text-sm">
                <span className="font-medium">Analysis:</span> {textResult.reason}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* File Scanning */}
      <Card data-testid="file-scanning-section">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Image className="w-5 h-5" />
            File Content Scanning
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Upload files to scan</label>
            <Input
              type="file"
              multiple
              accept="image/*,.txt,.pdf,.doc,.docx"
              onChange={(e) => setSelectedFiles(e.target.files)}
              data-testid="input-file-upload"
            />
            <p className="text-xs text-gray-500">
              Supports images and text files. Maximum 10 files, 100MB each.
            </p>
          </div>
          
          <Button 
            onClick={scanFiles} 
            disabled={loading || !selectedFiles || selectedFiles.length === 0}
            data-testid="button-scan-files"
          >
            <Upload className="w-4 h-4 mr-2" />
            {loading ? 'Scanning Files...' : 'Scan Selected Files'}
          </Button>

          {fileResults.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold">File Scan Results</h4>
              {fileResults.map((result, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">{result.filename}</span>
                      {result.fileSize && (
                        <span className="text-sm text-gray-500 ml-2">
                          ({Math.round(result.fileSize / 1024)}KB)
                        </span>
                      )}
                    </div>
                    {getViolationBadge(result)}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Confidence:</span> {Math.round(result.confidence * 100)}%
                    </div>
                    <div>
                      <span className="font-medium">Action:</span> {getActionText(result.action)}
                    </div>
                  </div>
                  
                  {result.violationType && (
                    <div className="text-sm">
                      <span className="font-medium">Violation Type:</span> {result.violationType.replace('_', ' ').toUpperCase()}
                    </div>
                  )}
                  
                  <div className="text-sm">
                    <span className="font-medium">Analysis:</span> {result.reason}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Policy Information */}
      <Card>
        <CardHeader>
          <CardTitle>Content Policy Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <h5 className="font-semibold text-red-900">Zero Tolerance</h5>
              <ul className="space-y-1 text-red-800">
                <li>• Child safety violations</li>
                <li>• Explicit sexual content</li>
                <li>• Hate speech and threats</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h5 className="font-semibold text-green-900">Permitted Content</h5>
              <ul className="space-y-1 text-green-800">
                <li>• Artistic nudity (adults only)</li>
                <li>• Educational content</li>
                <li>• Professional portfolios</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}