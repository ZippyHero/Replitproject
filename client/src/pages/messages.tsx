import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { MessageSquare, Send, Users, Search } from "lucide-react";
import { format } from "date-fns";

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender?: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
  receiver?: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
}

interface Conversation {
  otherUser: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
  lastMessage: Message;
  unreadCount: number;
}

export default function Messages() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch all user messages to build conversations
  const { data: messages, isLoading: messagesLoading, error } = useQuery({
    queryKey: ["/api/messages"],
    queryFn: async () => {
      const res = await fetch("/api/messages");
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`${res.status}: ${errorText}`);
      }
      return res.json();
    },
    retry: false,
    enabled: isAuthenticated,
  });

  // Fetch conversation with selected user
  const { data: conversationMessages, isLoading: conversationLoading } = useQuery({
    queryKey: ["/api/conversations", selectedConversation],
    queryFn: async () => {
      const res = await fetch(`/api/conversations/${selectedConversation}`);
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`${res.status}: ${errorText}`);
      }
      return res.json();
    },
    retry: false,
    enabled: !!selectedConversation && isAuthenticated,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  const sendMessageMutation = useMutation({
    mutationFn: async ({ receiverId, content }: { receiverId: string; content: string }) => {
      return await apiRequest("POST", "/api/messages", {
        receiverId,
        content,
      });
    },
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", selectedConversation] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (messageId: string) => {
      return await apiRequest("PATCH", `/api/messages/${messageId}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", selectedConversation] });
    },
  });

  // Build conversations from messages  
  const conversations: Conversation[] = useMemo(() => {
    if (!messages || !user) return [];

    const conversationMap = new Map<string, Conversation>();

    messages.forEach((message: Message) => {
      const isFromCurrentUser = message.senderId === user.id;
      const otherUserId = isFromCurrentUser ? message.receiverId : message.senderId;
      const otherUser = isFromCurrentUser ? message.receiver : message.sender;

      if (!otherUser) return;

      const existing = conversationMap.get(otherUserId);
      if (!existing || new Date(message.createdAt) > new Date(existing.lastMessage.createdAt)) {
        conversationMap.set(otherUserId, {
          otherUser,
          lastMessage: message,
          unreadCount: existing?.unreadCount || 0,
        });
      }

      if (!isFromCurrentUser && !message.isRead) {
        const conv = conversationMap.get(otherUserId);
        if (conv) {
          conv.unreadCount += 1;
        }
      }
    });

    return Array.from(conversationMap.values()).sort(
      (a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
  }, [messages, user]);

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery) return true;
    const name = `${conv.otherUser.firstName || ''} ${conv.otherUser.lastName || ''}`.trim();
    const email = conv.otherUser.email || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;
    sendMessageMutation.mutate({ receiverId: selectedConversation, content: newMessage.trim() });
  };

  const handleConversationSelect = (userId: string) => {
    setSelectedConversation(userId);
    
    // Mark unread messages as read
    const conversation = conversations.find(conv => conv.otherUser.id === userId);
    if (conversation && conversation.unreadCount > 0) {
      const unreadMessages = conversationMessages?.filter(
        (msg: Message) => msg.senderId === userId && !msg.isRead
      );
      unreadMessages?.forEach((msg: Message) => {
        markAsReadMutation.mutate(msg.id);
      });
    }
  };

  const getUserDisplayName = (user: { firstName?: string; lastName?: string; email?: string } | undefined) => {
    if (!user) return 'Unknown User';
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.email || 'Unknown User';
  };

  const getUserInitials = (user: { firstName?: string; lastName?: string; email?: string } | undefined) => {
    if (!user) return 'U';
    if (user.firstName && user.lastName) {
      return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;
    }
    if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="messages-page">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8" data-testid="page-header">
          <h1 className="text-3xl font-inter font-bold text-neutral-800 mb-2" data-testid="page-title">
            Messages
          </h1>
          <p className="text-lg text-neutral-600" data-testid="page-subtitle">
            Communicate with artists, employers, and clients
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 h-[600px]">
          {/* Conversations List */}
          <Card className="lg:col-span-1" data-testid="conversations-list">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Conversations</span>
              </CardTitle>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-conversations"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[480px]" data-testid="conversations-scroll">
                {messagesLoading ? (
                  <div className="p-4 space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse flex space-x-3" data-testid={`conversation-skeleton-${i}`}>
                        <div className="w-10 h-10 bg-neutral-200 rounded-full"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-neutral-200 rounded mb-2"></div>
                          <div className="h-3 bg-neutral-200 rounded w-2/3"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredConversations.length > 0 ? (
                  <div className="divide-y divide-neutral-100">
                    {filteredConversations.map((conversation, index) => (
                      <div
                        key={conversation.otherUser.id}
                        className={`p-4 cursor-pointer hover:bg-neutral-50 transition-colors ${
                          selectedConversation === conversation.otherUser.id ? 'bg-primary/5' : ''
                        }`}
                        onClick={() => handleConversationSelect(conversation.otherUser.id)}
                        data-testid={`conversation-${index}`}
                      >
                        <div className="flex items-start space-x-3">
                          <Avatar className="w-10 h-10" data-testid={`conversation-avatar-${index}`}>
                            <AvatarImage src={conversation.otherUser.profileImageUrl} />
                            <AvatarFallback>{getUserInitials(conversation.otherUser)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium text-neutral-800 truncate" data-testid={`conversation-name-${index}`}>
                                {getUserDisplayName(conversation.otherUser)}
                              </h4>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-neutral-500" data-testid={`conversation-time-${index}`}>
                                  {format(new Date(conversation.lastMessage.createdAt), 'MMM d')}
                                </span>
                                {conversation.unreadCount > 0 && (
                                  <Badge className="bg-primary text-white text-xs px-2 py-1" data-testid={`conversation-unread-${index}`}>
                                    {conversation.unreadCount}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <p className="text-sm text-neutral-600 truncate mt-1" data-testid={`conversation-preview-${index}`}>
                              {conversation.lastMessage.senderId === user?.id ? 'You: ' : ''}
                              {conversation.lastMessage.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center" data-testid="no-conversations">
                    <MessageSquare className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-2">No conversations yet</h3>
                    <p className="text-neutral-600">
                      {searchQuery ? 'No conversations match your search' : 'Start messaging artists, employers, or clients'}
                    </p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="lg:col-span-2" data-testid="chat-area">
            {selectedConversation ? (
              <>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-3">
                    <Avatar className="w-8 h-8" data-testid="chat-user-avatar">
                      <AvatarImage src={conversations.find(c => c.otherUser.id === selectedConversation)?.otherUser.profileImageUrl} />
                      <AvatarFallback>
                        {getUserInitials(conversations.find(c => c.otherUser.id === selectedConversation)?.otherUser)}
                      </AvatarFallback>
                    </Avatar>
                    <span data-testid="chat-user-name">
                      {getUserDisplayName(conversations.find(c => c.otherUser.id === selectedConversation)?.otherUser)}
                    </span>
                  </CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="p-0 flex flex-col h-[480px]">
                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4" data-testid="messages-scroll">
                    {conversationLoading ? (
                      <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className={`animate-pulse flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`} data-testid={`message-skeleton-${i}`}>
                            <div className={`max-w-xs p-3 rounded-lg ${i % 2 === 0 ? 'bg-primary/20' : 'bg-neutral-200'}`}>
                              <div className="h-4 bg-neutral-300 rounded mb-1"></div>
                              <div className="h-3 bg-neutral-300 rounded w-2/3"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : conversationMessages && conversationMessages.length > 0 ? (
                      <div className="space-y-4">
                        {conversationMessages.map((message: Message, index: number) => {
                          const isFromCurrentUser = message.senderId === user?.id;
                          return (
                            <div
                              key={message.id}
                              className={`flex ${isFromCurrentUser ? 'justify-end' : 'justify-start'}`}
                              data-testid={`message-${index}`}
                            >
                              <div
                                className={`max-w-xs lg:max-w-md p-3 rounded-lg ${
                                  isFromCurrentUser
                                    ? 'bg-primary text-white'
                                    : 'bg-neutral-100 text-neutral-800'
                                }`}
                              >
                                <p className="text-sm" data-testid={`message-content-${index}`}>{message.content}</p>
                                <p className={`text-xs mt-1 ${isFromCurrentUser ? 'text-primary-foreground/70' : 'text-neutral-500'}`} data-testid={`message-time-${index}`}>
                                  {format(new Date(message.createdAt), 'MMM d, h:mm a')}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full" data-testid="no-messages">
                        <div className="text-center">
                          <MessageSquare className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                          <p className="text-neutral-600">No messages yet. Start the conversation!</p>
                        </div>
                      </div>
                    )}
                  </ScrollArea>

                  {/* Message Input */}
                  <div className="p-4 border-t border-neutral-200" data-testid="message-input-area">
                    <div className="flex space-x-2">
                      <Textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        rows={2}
                        className="flex-1 resize-none"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        data-testid="message-textarea"
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || sendMessageMutation.isPending}
                        className="self-end"
                        data-testid="send-message-button"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </>
            ) : (
              <CardContent className="flex items-center justify-center h-full">
                <div className="text-center" data-testid="no-conversation-selected">
                  <MessageSquare className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-neutral-800 mb-2">Select a conversation</h3>
                  <p className="text-neutral-600">Choose a conversation from the list to start messaging</p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </main>
      <AIAssistant />
    </div>
  );
}
