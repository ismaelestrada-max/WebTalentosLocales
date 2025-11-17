import { useQuery, useMutation } from "@tanstack/react-query";
import { Bell, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: string;
  createdAt: string;
}

interface NotificationsPanelProps {
  userId: string;
}

export default function NotificationsPanel({ userId }: NotificationsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: [`/api/notifications/${userId}`],
    refetchInterval: 30000,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return apiRequest("PATCH", `/api/notifications/${notificationId}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/notifications/${userId}`] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", `/api/notifications/${userId}/read-all`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/notifications/${userId}`] });
    },
  });

  const unreadCount = notifications.filter(n => n.read === "false").length;

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
        data-testid="button-notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge
            className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-red-500"
            data-testid="badge-unread-count"
          >
            {unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <Card className="absolute right-0 top-12 w-96 z-50 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-lg" data-testid="text-notifications-title">
                Notificaciones
              </CardTitle>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => markAllAsReadMutation.mutate()}
                    data-testid="button-mark-all-read"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Marcar todas
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  data-testid="button-close-notifications"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <ScrollArea className="h-96">
              <CardContent className="space-y-2">
                {notifications.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8" data-testid="text-no-notifications">
                    No tienes notificaciones
                  </p>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        notif.read === "false"
                          ? "bg-primary/10 hover:bg-primary/20"
                          : "bg-secondary/30 hover:bg-secondary/50"
                      }`}
                      onClick={() => {
                        if (notif.read === "false") {
                          markAsReadMutation.mutate(notif.id);
                        }
                      }}
                      data-testid={`notification-${notif.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm" data-testid={`notification-title-${notif.id}`}>
                            {notif.title}
                          </h4>
                          <p className="text-sm text-muted-foreground" data-testid={`notification-message-${notif.id}`}>
                            {notif.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1" data-testid={`notification-time-${notif.id}`}>
                            {new Date(notif.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {notif.read === "false" && (
                          <div className="w-2 h-2 bg-primary rounded-full ml-2 mt-1" data-testid={`notification-unread-dot-${notif.id}`} />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </ScrollArea>
          </Card>
        </>
      )}
    </div>
  );
}
