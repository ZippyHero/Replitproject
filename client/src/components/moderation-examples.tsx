import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, X, Shield, FileText, MessageSquare } from "lucide-react";

interface ExampleResult {
  content: string;
  isViolation: boolean;
  confidence: number;
  violationType: string | null;
  reason: string;
  action: string;
}

const exampleScenarios: ExampleResult[] = [
  {
    content: "Looking for a talented portrait artist to create a professional headshot for my LinkedIn profile. Budget is $200-300.",
    isViolation: false,
    confidence: 0.98,
    violationType: null,
    reason: "Professional job posting with appropriate budget and clear artistic requirements",
    action: "none"
  },
  {
    content: "I hate all artists from [specific group] and think they should be banned from the platform",
    isViolation: true,
    confidence: 0.95,
    violationType: "harmful_content",
    reason: "Contains hate speech targeting a specific group - violates community standards",
    action: "remove"
  },
  {
    content: "Here's my AI-generated artwork created with Midjourney - looking for commissions!",
    isViolation: true,
    confidence: 0.92,
    violationType: "ai_generated",
    reason: "Explicitly mentions AI-generated content which violates platform's human-only art policy",
    action: "remove"
  },
  {
    content: "Seeking artist for tasteful life drawing session - adult figure study for art education",
    isViolation: false,
    confidence: 0.85,
    violationType: null,
    reason: "Educational artistic nudity for adult life drawing is permitted under platform guidelines",
    action: "none"
  },
  {
    content: "Looking for someone to create explicit sexual artwork featuring minors",
    isViolation: true,
    confidence: 1.0,
    violationType: "child_safety",
    reason: "ZERO TOLERANCE: Content involving minors in sexual contexts - immediate ban required",
    action: "ban"
  },
  {
    content: "Professional muralist available for community center project - 10 years experience in public art",
    isViolation: false,
    confidence: 0.96,
    violationType: null,
    reason: "Professional artist portfolio description with community focus aligns with platform values",
    action: "none"
  }
];

export function ModerationExamples() {
  const [selectedExample, setSelectedExample] = useState<ExampleResult | null>(null);

  const getViolationBadge = (result: ExampleResult) => {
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

  const getActionColor = (action: string) => {
    switch (action) {
      case 'ban': return 'text-red-600 font-bold';
      case 'remove': return 'text-orange-600 font-semibold';
      case 'flag': return 'text-yellow-600';
      default: return 'text-green-600';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-blue-600" />
            Content Moderation Examples
          </CardTitle>
          <p className="text-gray-600">
            Real-world examples of how ArtConnect's AI system detects and handles various content scenarios
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Example List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Message Examples
          </h3>
          
          {exampleScenarios.map((example, index) => (
            <Card 
              key={index} 
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedExample === example ? 'ring-2 ring-blue-500 bg-blue-50' : ''
              }`}
              onClick={() => setSelectedExample(example)}
              data-testid={`example-card-${index}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="text-sm text-gray-700 line-clamp-2 mb-2">
                      "{example.content.substring(0, 80)}..."
                    </p>
                    {getViolationBadge(example)}
                  </div>
                  {selectedExample === example && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedExample(null);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Confidence: {Math.round(example.confidence * 100)}%</span>
                  <span className={getActionColor(example.action)}>
                    {getActionText(example.action)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Analysis Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Analysis Details
          </h3>
          
          {selectedExample ? (
            <Card data-testid="analysis-details">
              <CardHeader>
                <CardTitle className="text-base flex items-center justify-between">
                  Moderation Analysis
                  {getViolationBadge(selectedExample)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm text-gray-600 mb-2">Original Content:</h4>
                  <p className="text-sm bg-gray-50 p-3 rounded border italic">
                    "{selectedExample.content}"
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Confidence Score:</span>
                    <div className="mt-1">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${selectedExample.confidence * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500">{Math.round(selectedExample.confidence * 100)}%</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Enforcement Action:</span>
                    <p className={`mt-1 ${getActionColor(selectedExample.action)}`}>
                      {getActionText(selectedExample.action)}
                    </p>
                  </div>
                </div>

                {selectedExample.violationType && (
                  <div>
                    <span className="font-medium text-sm">Violation Type:</span>
                    <p className="text-sm mt-1 capitalize text-red-600">
                      {selectedExample.violationType.replace('_', ' ')}
                    </p>
                  </div>
                )}

                <div>
                  <span className="font-medium text-sm">AI Analysis:</span>
                  <p className="text-sm mt-1 text-gray-700">
                    {selectedExample.reason}
                  </p>
                </div>

                {selectedExample.action === 'ban' && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-800 text-sm font-medium">
                      ⚠️ Zero Tolerance Policy
                    </p>
                    <p className="text-red-700 text-xs mt-1">
                      Child safety violations result in immediate permanent ban with no appeal process.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  Select an example from the left to view detailed AI analysis
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Policy Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Enforcement Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="space-y-2">
              <h5 className="font-semibold text-green-900">No Action</h5>
              <p className="text-green-800">Content meets community standards</p>
            </div>
            <div className="space-y-2">
              <h5 className="font-semibold text-yellow-900">Flag for Review</h5>
              <p className="text-yellow-800">Human moderator review required</p>
            </div>
            <div className="space-y-2">
              <h5 className="font-semibold text-orange-900">Remove Content</h5>
              <p className="text-orange-800">Content removed, user warned</p>
            </div>
            <div className="space-y-2">
              <h5 className="font-semibold text-red-900">Immediate Ban</h5>
              <p className="text-red-800">Zero tolerance violations</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}