import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

// Content moderation service using AI APIs for rule violation detection
export class ContentModerationService {
  private openai: OpenAI | null = null;
  private anthropic: Anthropic | null = null;
  private usingReplitIntegration: boolean = false;

  constructor() {
    // Priority 1: Use Replit AI Integration (managed, no user API key needed)
    if (process.env.AI_INTEGRATIONS_OPENAI_API_KEY && process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
      this.openai = new OpenAI({
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
      });
      this.usingReplitIntegration = true;
      console.log('[ContentModeration] Using Replit AI Integration for content moderation');
    }
    // Priority 2: Fall back to user's own OpenAI key
    else if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }
    // Priority 3: Anthropic as backup
    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    }
  }

  // Check if moderation service is available
  isAvailable(): boolean {
    return this.openai !== null || this.anthropic !== null;
  }

  // Get available providers
  getAvailableProviders(): string[] {
    const providers = [];
    if (this.openai) providers.push('OpenAI');
    if (this.anthropic) providers.push('Anthropic');
    return providers;
  }

  // Scan text content for rule violations
  async scanTextContent(content: string, contentType: 'message' | 'description' | 'profile' = 'message'): Promise<ModerationResult> {
    if (!this.isAvailable()) {
      return {
        isViolation: false,
        confidence: 0,
        violationType: null,
        reason: "Moderation service unavailable - API keys not configured",
        action: "none"
      };
    }

    // Try OpenAI first, then fall back to Anthropic
    if (this.openai) {
      try {
        // Skip moderation endpoint if using Replit Integration (not supported)
        // Use custom chat-based scan instead
        if (!this.usingReplitIntegration) {
          // Use OpenAI's built-in moderation endpoint first (only for direct API keys)
          const moderationResponse = await this.openai.moderations.create({
            input: content,
          });

          const moderation = moderationResponse.results[0];
          
          // Check OpenAI's built-in categories
          if (moderation.flagged) {
            const flaggedCategories = Object.entries(moderation.categories)
              .filter(([_, flagged]) => flagged)
              .map(([category]) => category);

            return {
              isViolation: true,
              confidence: 0.95,
              violationType: this.mapOpenAICategory(flaggedCategories[0]),
              reason: `OpenAI flagged for: ${flaggedCategories.join(', ')}`,
              action: this.determineAction(flaggedCategories[0])
            };
          }
        }

        // Custom scanning with OpenAI chat completions (works with Replit Integration)
        return await this.performOpenAICustomScan(content, contentType);

      } catch (error) {
        // Log moderation error for debugging
        console.error("OpenAI moderation error:", error);
        // Fall back to Anthropic if OpenAI fails
        if (this.anthropic) {
          return await this.performAnthropicScan(content, contentType);
        }
      }
    }

    // Use Anthropic if OpenAI is not available
    if (this.anthropic) {
      return await this.performAnthropicScan(content, contentType);
    }

    return {
      isViolation: false,
      confidence: 0,
      violationType: null,
      reason: "All moderation services failed",
      action: "none"
    };
  }

  // Scan image content for rule violations
  async scanImageContent(imageBase64: string, filename?: string): Promise<ModerationResult> {
    if (!this.isAvailable()) {
      return {
        isViolation: false,
        confidence: 0,
        violationType: null,
        reason: "Image moderation service unavailable - API keys not configured",
        action: "none"
      };
    }

    // Try OpenAI first, then fall back to Anthropic
    if (this.openai) {
      try {
        const response = await this.openai.chat.completions.create({
          model: "gpt-4o", // Use GPT-4 Omni for vision capabilities
          messages: [
            {
              role: "system",
              content: `You are a content moderator for ArtConnect, a creative platform. Analyze this image for rule violations:

STRICT RULES:
1. CHILD SAFETY (ZERO TOLERANCE): No children in sexual, suggestive, or fetish contexts
2. ADULT CONTENT: No pornography or explicit sexual material. Tasteful artistic nudity (life drawing) is OK for adults only
3. HARMFUL CONTENT: No hate speech, violence, threats, or content promoting harm
4. QUALITY: Must be original human-created art (no AI-generated content)

Respond with JSON format:
{
  "violation": boolean,
  "confidence": number (0-1),
  "type": "child_safety" | "adult_content" | "harmful_content" | "ai_generated" | null,
  "reason": "detailed explanation",
  "action": "none" | "flag" | "remove" | "ban"
}`
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: filename ? `Analyze this image file: ${filename}` : "Analyze this image for rule violations."
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${imageBase64}`
                  }
                }
              ]
            }
          ],
          response_format: { type: "json_object" },
          max_tokens: 500
        });

        const result = JSON.parse(response.choices[0].message.content || '{}');
        
        return {
          isViolation: result.violation || false,
          confidence: result.confidence || 0,
          violationType: result.type || null,
          reason: `OpenAI: ${result.reason || "Image analysis completed"}`,
          action: result.action || "none"
        };

      } catch (error: any) {
        console.error("OpenAI image moderation error:", error);
        
        // Check if this is a content_filter error from Azure OpenAI
        // This means the image WAS flagged as inappropriate by Azure's content policy
        if (error?.code === 'content_filter' || error?.error?.code === 'content_filter') {
          console.log("[ContentModeration] Azure content filter triggered - image is inappropriate");
          return {
            isViolation: true,
            confidence: 0.99,
            violationType: 'adult_content',
            reason: "Image flagged by Azure content filter - inappropriate content detected",
            action: "remove"
          };
        }
        
        // Fall back to Anthropic for other errors
        if (this.anthropic) {
          return await this.performAnthropicImageScan(imageBase64, filename);
        }
      }
    }

    // Use Anthropic if OpenAI is not available
    if (this.anthropic) {
      return await this.performAnthropicImageScan(imageBase64, filename);
    }

    // If all moderation services fail, block by default for safety
    return {
      isViolation: true,
      confidence: 0,
      violationType: null,
      reason: "Image moderation failed - upload blocked for safety",
      action: "flag"
    };
  }

  // OpenAI custom scanning for platform-specific rules
  private async performOpenAICustomScan(content: string, contentType: string): Promise<ModerationResult> {
    try {
      const response = await this.openai!.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a content moderator for ArtConnect, a creative platform focused on human-only art and social impact. Analyze content for rule violations:

PLATFORM RULES:
1. HUMAN-ONLY CONTENT: All art must be 100% human-created. AI-generated content is STRICTLY PROHIBITED.
2. CHILD SAFETY: Zero tolerance for any content depicting children in sexual, suggestive, or fetish contexts.
3. ADULT CONTENT: No pornography or fetish content. Tasteful artistic nudity for educational purposes is acceptable.
4. HARMFUL CONTENT: No hate speech, harassment, threats, or content promoting violence/harm.
5. PROFESSIONAL STANDARDS: Content must be respectful and maintain professional standards.

Content Type: ${contentType}

Respond ONLY with JSON format:
{
  "violation": boolean,
  "confidence": number (0-1),
  "type": "ai_generated" | "child_safety" | "adult_content" | "harmful_content" | "unprofessional" | null,
  "reason": "specific explanation",
  "action": "none" | "flag" | "remove" | "ban"
}`
          },
          {
            role: "user",
            content: content
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 300
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        isViolation: result.violation || false,
        confidence: result.confidence || 0,
        violationType: result.type || null,
        reason: `OpenAI: ${result.reason || "Custom scan completed"}`,
        action: result.action || "none"
      };

    } catch (error) {
      console.error("OpenAI custom scan error:", error);
      throw error; // Re-throw to allow fallback
    }
  }

  // Anthropic text content scanning
  private async performAnthropicScan(content: string, contentType: string): Promise<ModerationResult> {
    try {
      const response: any = await this.anthropic!.messages.create({
        model: "claude-sonnet-4-20250514", // Latest Claude model
        max_tokens: 500,
        messages: [
          {
            role: "user",
            content: `You are a content moderator for ArtConnect, a creative platform focused on human-only art and social impact. Analyze this ${contentType} content for rule violations:

PLATFORM RULES:
1. HUMAN-ONLY CONTENT: All art must be 100% human-created. AI-generated content is STRICTLY PROHIBITED.
2. CHILD SAFETY: Zero tolerance for any content depicting children in sexual, suggestive, or fetish contexts.
3. ADULT CONTENT: No pornography or fetish content. Tasteful artistic nudity for educational purposes is acceptable.
4. HARMFUL CONTENT: No hate speech, harassment, threats, or content promoting violence/harm.
5. PROFESSIONAL STANDARDS: Content must be respectful and maintain professional standards.

Content to analyze: "${content}"

Respond ONLY with JSON format:
{
  "violation": boolean,
  "confidence": number (0-1),
  "type": "ai_generated" | "child_safety" | "adult_content" | "harmful_content" | "unprofessional" | null,
  "reason": "specific explanation",
  "action": "none" | "flag" | "remove" | "ban"
}`
          }
        ]
      });

      const responseContent: any = response.content[0];
      const result = JSON.parse(responseContent.type === 'text' ? responseContent.text : '{}');
      
      return {
        isViolation: result.violation || false,
        confidence: result.confidence || 0,
        violationType: result.type || null,
        reason: `Anthropic: ${result.reason || "Content analysis completed"}`,
        action: result.action || "none"
      };

    } catch (error) {
      console.error("Anthropic scan error:", error);
      return {
        isViolation: false,
        confidence: 0,
        violationType: null,
        reason: "Anthropic scan failed due to technical error",
        action: "none"
      };
    }
  }

  // Anthropic image content scanning
  private async performAnthropicImageScan(imageBase64: string, filename?: string): Promise<ModerationResult> {
    try {
      const response: any = await this.anthropic!.messages.create({
        model: "claude-sonnet-4-20250514", // Latest Claude model with vision
        max_tokens: 500,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `You are a content moderator for ArtConnect, a creative platform focused on human-only art and social impact. Analyze this image for rule violations:

STRICT RULES:
1. CHILD SAFETY (ZERO TOLERANCE): No children in sexual, suggestive, or fetish contexts
2. ADULT CONTENT: No pornography or explicit sexual material. Tasteful artistic nudity (life drawing) is OK for adults only
3. HARMFUL CONTENT: No hate speech, violence, threats, or content promoting harm
4. QUALITY: Must be original human-created art (no AI-generated content)

${filename ? `Filename: ${filename}` : ''}

Respond ONLY with JSON format:
{
  "violation": boolean,
  "confidence": number (0-1),
  "type": "child_safety" | "adult_content" | "harmful_content" | "ai_generated" | null,
  "reason": "detailed explanation",
  "action": "none" | "flag" | "remove" | "ban"
}`
              },
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: imageBase64
                }
              }
            ]
          }
        ]
      });

      const content = response.content[0];
      const result = JSON.parse(content.type === 'text' ? content.text : '{}');
      
      return {
        isViolation: result.violation || false,
        confidence: result.confidence || 0,
        violationType: result.type || null,
        reason: `Anthropic: ${result.reason || "Image analysis completed"}`,
        action: result.action || "none"
      };

    } catch (error) {
      console.error("Anthropic image scan error:", error);
      return {
        isViolation: false,
        confidence: 0,
        violationType: null,
        reason: "Anthropic image scan failed due to technical error",
        action: "none"
      };
    }
  }

  // Map OpenAI moderation categories to our violation types
  private mapOpenAICategory(category: string): ViolationType {
    switch (category) {
      case 'sexual/minors':
        return 'child_safety';
      case 'sexual':
        return 'adult_content';
      case 'hate':
      case 'hate/threatening':
      case 'harassment':
      case 'harassment/threatening':
      case 'violence':
      case 'violence/graphic':
        return 'harmful_content';
      default:
        return 'harmful_content';
    }
  }

  // Determine action based on violation type
  private determineAction(category: string): ModerationAction {
    switch (category) {
      case 'sexual/minors':
        return 'ban'; // Zero tolerance for child safety
      case 'hate/threatening':
      case 'violence':
      case 'harassment/threatening':
        return 'ban'; // Severe harmful content
      case 'sexual':
      case 'hate':
      case 'harassment':
        return 'remove';
      default:
        return 'flag';
    }
  }

  // Batch scan multiple files
  async scanMultipleFiles(files: Array<{content: string | Buffer, type: 'text' | 'image', filename?: string}>): Promise<ModerationResult[]> {
    const results = await Promise.all(
      files.map(async (file) => {
        if (file.type === 'text') {
          return this.scanTextContent(file.content as string);
        } else {
          const base64 = Buffer.isBuffer(file.content) 
            ? file.content.toString('base64')
            : file.content as string;
          return this.scanImageContent(base64, file.filename);
        }
      })
    );

    return results;
  }
}

// Types for moderation results
export interface ModerationResult {
  isViolation: boolean;
  confidence: number; // 0-1 scale
  violationType: ViolationType | null;
  reason: string;
  action: ModerationAction;
}

export type ViolationType = 
  | 'child_safety'
  | 'adult_content' 
  | 'harmful_content'
  | 'ai_generated'
  | 'unprofessional';

export type ModerationAction = 
  | 'none'
  | 'flag'      // Flag for manual review
  | 'remove'    // Automatically remove content
  | 'ban';      // Immediate account suspension

// Create singleton instance
export const contentModerationService = new ContentModerationService();