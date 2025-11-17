import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  read: string;
  createdAt: string;
}

interface Conversation {
  userId: string;
  user: {
    name: string;
    imagen?: string;
  };
  lastMessage: Message;
  unreadCount: number;
}

interface MessagesPanelProps {
  userId: string;
}

export default function MessagesPanel({ userId }: MessagesPanelProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: [`/api/messages/conversations/${userId}`],
    enabled: isOpen,
    refetchInterval: 5000,
  });

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: selectedConversation ? [`/api/messages/${userId}/${selectedConversation}`] : ["messages-empty"],
    enabled: !!selectedConversation,
    refetchInterval: 3000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/messages", {
        senderId: userId,
        receiverId: selectedConversation,
        content,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/messages/${userId}/${selectedConversation}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/messages/conversations/${userId}`] });
      setMessageText("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo enviar el mensaje",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const totalUnread = conversations.reduce((acc, conv) => acc + conv.unreadCount, 0);

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
        data-testid="button-messages"
      >
        <MessageCircle className="w-5 h-5" />
        {totalUnread > 0 && (
          <Badge
            className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-red-500"
            data-testid="badge-unread-messages"
          >
            {totalUnread}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <Card className="absolute right-0 top-12 w-[500px] h-[600px] z-50 shadow-lg flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-lg" data-testid="text-messages-title">
                {selectedConversation ? "Mensaje" : "Conversaciones"}
              </CardTitle>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  if (selectedConversation) {
                    setSelectedConversation(null);
                  } else {
                    setIsOpen(false);
                  }
                }}
                data-testid="button-close-messages"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>

            {!selectedConversation ? (
              <ScrollArea className="flex-1">
                <CardContent className="space-y-2">
                  {conversations.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8" data-testid="text-no-conversations">
                      No tienes conversaciones
                    </p>
                  ) : (
                    conversations.map((conv) => (
                      <div
                        key={conv.userId}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/30 cursor-pointer transition-colors"
                        onClick={() => setSelectedConversation(conv.userId)}
                        data-testid={`conversation-${conv.userId}`}
                      >
                        <Avatar>
                          <AvatarImage
                            src={conv.user.imagen || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.user.name)}`}
                            alt={conv.user.name}
                          />
                          <AvatarFallback>{conv.user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold text-sm truncate" data-testid={`conversation-name-${conv.userId}`}>
                              {conv.user.name}
                            </h4>
                            {conv.unreadCount > 0 && (
                              <Badge className="ml-2" data-testid={`conversation-unread-${conv.userId}`}>
                                {conv.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {conv.lastMessage.content}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </ScrollArea>
            ) : (
              <>
                <ScrollArea className="flex-1 px-6">
                  <div className="space-y-4 py-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.senderId === userId ? "justify-end" : "justify-start"
                        }`}
                        data-testid={`message-${msg.id}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-lg p-3 ${
                            msg.senderId === userId
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary"
                          }`}
                        >
                          <p className="text-sm" data-testid={`message-content-${msg.id}`}>
                            {msg.content}
                          </p>
                          <p className="text-xs opacity-70 mt-1" data-testid={`message-time-${msg.id}`}>
                            {new Date(msg.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
                <CardContent className="pt-4 border-t">
                  <div className="flex gap-2">
                    <Input
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Escribe un mensaje..."
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && messageText.trim()) {
                          sendMessageMutation.mutate(messageText);
                        }
                      }}
                      data-testid="input-message"
                    />
                    <Button
                      size="icon"
                      onClick={() => messageText.trim() && sendMessageMutation.mutate(messageText)}
                      disabled={!messageText.trim() || sendMessageMutation.isPending}
                      data-testid="button-send-message"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
