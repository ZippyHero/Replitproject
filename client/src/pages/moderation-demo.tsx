import Navigation from "@/components/navigation";
import AiAssistant from "@/components/ai-assistant";
import { ContentModerationDemo } from "@/components/content-moderation-demo";
import { ModerationExamples } from "@/components/moderation-examples";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ModerationDemo() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Content Moderation System
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience ArtConnect's AI-powered content scanning that automatically detects rule violations 
              to keep our creative community safe and professional.
            </p>
          </div>

          <Tabs defaultValue="live-demo" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="live-demo" data-testid="tab-live-demo">Live Demo</TabsTrigger>
              <TabsTrigger value="examples" data-testid="tab-examples">Examples</TabsTrigger>
            </TabsList>
            
            <TabsContent value="live-demo" className="mt-6">
              <ContentModerationDemo />
            </TabsContent>
            
            <TabsContent value="examples" className="mt-6">
              <ModerationExamples />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <AiAssistant />
    </div>
  );
}