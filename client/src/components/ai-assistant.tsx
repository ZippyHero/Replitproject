import { useState, useRef, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Send, 
  X, 
  Bot, 
  User, 
  Loader2,
  Minimize2,
  Maximize2,
  ExternalLink 
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation, Link } from "wouter";

function parseMarkdownLinks(text: string): (string | JSX.Element)[] {
  const parts: (string | JSX.Element)[] = [];
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match;
  let keyIndex = 0;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const [, linkText, url] = match;
    parts.push(
      <Link 
        key={keyIndex++} 
        href={url} 
        className="text-purple-600 hover:text-purple-800 underline font-medium"
      >
        {linkText}
      </Link>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  citations?: string[];
}

interface AiAssistantProps {
  context?: string;
  initialMessage?: string;
}

export default function AiAssistant({ context, initialMessage }: AiAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [location] = useLocation();

  const pageContext = useMemo(() => {
    if (location.startsWith('/portfolio') || location.startsWith('/gallery')) {
      return {
        title: "Gallery Assistant",
        greeting: "Hi! I'm your Gallery Assistant",
        description: "I can help you discover artwork, learn about artists, and find the perfect piece for your collection.",
        questions: [
          "What art styles are trending right now?",
          "How do I commission a custom piece?",
          "What should I look for when buying art?"
        ]
      };
    } else if (location.startsWith('/opportunities') || location.startsWith('/career-hub')) {
      return {
        title: "Jobs Assistant",
        greeting: "Hi! I'm your Jobs Assistant",
        description: "I can help you find creative job opportunities, post positions, or guide you through the application process.",
        questions: [
          "What creative jobs are in demand?",
          "How do I post a job listing?",
          "Tips for applying to creative roles?"
        ]
      };
    } else if (location.startsWith('/learn')) {
      return {
        title: "Learning Assistant",
        greeting: "Hi! I'm your Learning Assistant",
        description: "I can help you explore creative careers, understand industry paths, and develop your skills.",
        questions: [
          "What skills do I need to become an illustrator?",
          "How much do graphic designers earn?",
          "What's the best path into game art?"
        ]
      };
    } else if (location.startsWith('/forum')) {
      return {
        title: "Community Assistant",
        greeting: "Hi! I'm your Community Assistant",
        description: "I can help you navigate the forum, find discussions, and connect with other creatives.",
        questions: [
          "How do I start a new discussion?",
          "What topics are popular right now?",
          "How can I share my work?"
        ]
      };
    } else {
      return {
        title: "ArtConnect Assistant",
        greeting: "Hi! I'm your ArtConnect Assistant",
        description: "I can help you explore creative careers, discover artwork, find jobs, or navigate the platform.",
        questions: [
          "Show me the user guide",
          "What can I do on ArtConnect?",
          "How do I find creative jobs?",
          "How do I buy or sell artwork?"
        ]
      };
    }
  }, [location]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);

  useEffect(() => {
    if (initialMessage && isOpen && messages.length === 0) {
      handleSendMessage(initialMessage);
    }
  }, [isOpen, initialMessage]);

  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, context }: { message: string; context?: string }) => {
      const response = await apiRequest("POST", "/api/ai-assistant", { message, context });
      return await response.json();
    },
    onSuccess: (data: any) => {
      const assistantMessage: Message = {
        id: Date.now().toString() + '-assistant',
        content: data.message,
        sender: 'assistant',
        timestamp: new Date(),
        citations: data.citations
      };
      setMessages(prev => [...prev, assistantMessage]);
    },
    onError: (error: any) => {
      const errorMessage: Message = {
        id: Date.now().toString() + '-error',
        content: error.message || "I'm having trouble responding right now. Please try again.",
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  });

  const handleSendMessage = (messageText?: string) => {
    const message = messageText || inputMessage.trim();
    if (!message) return;

    const userMessage: Message = {
      id: Date.now().toString() + '-user',
      content: message,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");

    // Determine context string based on current page
    let pageContextString = 'general';
    if (location.startsWith('/portfolio') || location.startsWith('/gallery')) {
      pageContextString = 'gallery';
    } else if (location.startsWith('/opportunities') || location.startsWith('/career-hub')) {
      pageContextString = 'jobs';
    } else if (location.startsWith('/learn')) {
      pageContextString = 'learn';
    } else if (location.startsWith('/forum')) {
      pageContextString = 'forum';
    }
    
    sendMessageMutation.mutate({ message, context: context || pageContextString });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const suggestedQuestions = [
    "Show me the user guide",
    "Find graphic designers for logo work",
    "Show me photography jobs",
    "Search for UI/UX designers",
    "Where can I find freelance illustrators?",
    "Browse commission opportunities",
    "What's the job growth for UX designers?",
    "Tell me about digital art career paths",
    "How much do photographers earn?"
  ];

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-50"
        data-testid="ai-assistant-trigger"
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
        <span className="sr-only">Open {pageContext.title}</span>
      </Button>
    );
  }

  return (
    <Card 
      className={`fixed bottom-4 right-4 w-[calc(100vw-2rem)] sm:w-96 shadow-xl border-2 transition-all duration-200 z-50 ${
        isMinimized ? 'h-16' : 'h-[min(600px,calc(100vh-2rem))]'
      }`}
      data-testid="ai-assistant-chat"
    >
      <CardHeader className="pb-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bot className="w-5 h-5" aria-hidden="true" />
            <CardTitle className="text-lg">{pageContext.title}</CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(!isMinimized)}
              className="text-white hover:bg-white/20 h-8 w-8 p-0"
              data-testid="minimize-chat"
            >
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 h-8 w-8 p-0"
              data-testid="close-chat"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {!isMinimized && (
        <CardContent className="p-0 flex flex-col h-full">
          {/* Messages Area */}
          <ScrollArea className="flex-1 p-4 max-h-[400px]">
            {messages.length === 0 && (
              <div className="text-center py-8">
                <Bot className="w-12 h-12 text-purple-500 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">{pageContext.greeting}</h3>
                <p className="text-neutral-600 text-sm mb-4">
                  {pageContext.description}
                </p>
                <div className="space-y-2">
                  <p className="text-xs text-neutral-500 mb-2">Try asking:</p>
                  {pageContext.questions.map((question, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="w-full text-left text-xs h-auto py-2 px-3"
                      onClick={() => handleSendMessage(question)}
                      data-testid={`suggested-question-${index}`}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`mb-4 flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                data-testid={`message-${message.sender}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.sender === 'user'
                      ? 'bg-purple-500 text-white'
                      : 'bg-neutral-100 text-neutral-800'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {message.sender === 'assistant' && (
                      <Bot className="w-4 h-4 mt-0.5 flex-shrink-0 text-purple-500" />
                    )}
                    {message.sender === 'user' && (
                      <User className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm whitespace-pre-wrap">{parseMarkdownLinks(message.content)}</p>
                      {message.citations && message.citations.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-neutral-200">
                          <p className="text-xs text-neutral-600 mb-1">Sources:</p>
                          <div className="flex flex-wrap gap-1">
                            {message.citations.map((citation, index) => (
                              <a
                                key={index}
                                href={citation}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-xs text-blue-600 hover:text-blue-800"
                              >
                                <ExternalLink className="w-3 h-3 mr-1" />
                                Source {index + 1}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {sendMessageMutation.isPending && (
              <div className="flex justify-start mb-4">
                <div className="bg-neutral-100 rounded-lg p-3 max-w-[80%]">
                  <div className="flex items-center space-x-2">
                    <Bot className="w-4 h-4 text-purple-500" />
                    <div className="flex items-center space-x-1">
                      <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
                      <span className="text-sm text-neutral-600">Researching...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </ScrollArea>

          {/* Input Area */}
          <div className="border-t p-4">
            <div className="flex space-x-2">
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about art, careers, buying artwork..."
                className="flex-1"
                disabled={sendMessageMutation.isPending}
                data-testid="chat-input"
              />
              <Button
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || sendMessageMutation.isPending}
                className="px-3"
                data-testid="send-message"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}