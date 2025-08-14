import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, PlayCircle, Download, DollarSign } from "lucide-react";

interface PremiumContentSlotProps {
  hasContent?: boolean;
  contentItems?: Array<{
    id: string;
    title: string;
    contentType: string;
    price: number;
    purchaseCount: number;
    thumbnailUrl?: string;
  }>;
  className?: string;
}

export function PremiumContentSlot({ 
  hasContent = false, 
  contentItems = [], 
  className = "" 
}: PremiumContentSlotProps) {
  
  const getContentIcon = (contentType: string) => {
    switch (contentType) {
      case 'course':
        return <BookOpen className="w-4 h-4" />;
      case 'tutorial':
        return <PlayCircle className="w-4 h-4" />;
      case 'template':
      case 'preset':
        return <Download className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  if (!hasContent) {
    return (
      <Card className={`bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200 border-dashed ${className}`}>
        <div className="p-6 text-center">
          <div className="flex items-center justify-center mb-3">
            <BookOpen className="w-6 h-6 text-indigo-600 mr-2" />
            <span className="text-indigo-600 font-semibold">Premium Content</span>
          </div>
          <p className="text-indigo-700 text-sm mb-4">
            Create and sell courses, tutorials, templates, and digital products to generate revenue.
          </p>
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700" data-testid="create-content-button">
            <DollarSign className="w-4 h-4 mr-2" />
            Start Creating Content
          </Button>
        </div>
      </Card>
    );
  }

  if (contentItems.length === 0) {
    return (
      <Card className={`bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200 ${className}`}>
        <div className="p-6 text-center">
          <div className="flex items-center justify-center mb-3">
            <BookOpen className="w-6 h-6 text-blue-600 mr-2" />
            <span className="text-blue-600 font-semibold">Ready to Monetize</span>
          </div>
          <p className="text-blue-700 text-sm mb-4">
            You can now create premium content. Start with your first course or tutorial!
          </p>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" data-testid="add-first-content-button">
            <DollarSign className="w-4 h-4 mr-2" />
            Add Your First Content
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className={`space-y-3 ${className}`} data-testid="premium-content-grid">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
        <BookOpen className="w-5 h-5 mr-2" />
        Premium Content
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {contentItems.slice(0, 4).map((item) => (
          <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center">
                  {getContentIcon(item.contentType)}
                  <span className="ml-2 font-medium text-sm">{item.title}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  ${item.price}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="capitalize">{item.contentType}</span>
                <span>{item.purchaseCount} sales</span>
              </div>
            </div>
          </Card>
        ))}
        
        {/* Add new content slot */}
        <Card className="border-dashed border-2 border-gray-300 hover:border-indigo-400 transition-colors cursor-pointer">
          <div className="p-4 text-center">
            <Button variant="ghost" size="sm" className="w-full h-full" data-testid="add-content-button">
              <DollarSign className="w-4 h-4 mr-2" />
              Add Content
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}