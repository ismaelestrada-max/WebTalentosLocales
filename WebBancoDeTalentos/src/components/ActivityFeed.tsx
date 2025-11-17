import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles, Star, UserPlus, Briefcase } from "lucide-react";

interface Activity {
  id: string;
  userId: string;
  type: string;
  title: string;
  description: string;
  relatedId: string | null;
  createdAt: string;
  user?: {
    name: string;
    imagen?: string;
  };
}

export default function ActivityFeed() {
  const { data: activities = [], isLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "review":
        return <Star className="w-5 h-5 text-yellow-500" />;
      case "project":
        return <Briefcase className="w-5 h-5 text-blue-500" />;
      case "join":
        return <UserPlus className="w-5 h-5 text-green-500" />;
      default:
        return <Sparkles className="w-5 h-5 text-purple-500" />;
    }
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Cargando actividades...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2" data-testid="text-activity-title">
          <Sparkles className="w-5 h-5" />
          Actividad Reciente
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-center text-muted-foreground py-8" data-testid="text-no-activities">
            No hay actividad reciente
          </p>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/30 transition-colors"
              data-testid={`activity-${activity.id}`}
            >
              <div className="mt-1">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Avatar className="w-6 h-6">
                    <AvatarImage
                      src={activity.user?.imagen || `https://ui-avatars.com/api/?name=${encodeURIComponent(activity.user?.name || "User")}`}
                      alt={activity.user?.name}
                    />
                    <AvatarFallback>
                      {activity.user?.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-semibold text-sm" data-testid={`activity-user-${activity.id}`}>
                    {activity.user?.name}
                  </span>
                </div>
                <p className="text-sm" data-testid={`activity-title-${activity.id}`}>
                  {activity.title}
                </p>
                <p className="text-sm text-muted-foreground" data-testid={`activity-desc-${activity.id}`}>
                  {activity.description}
                </p>
                <p className="text-xs text-muted-foreground mt-1" data-testid={`activity-time-${activity.id}`}>
                  {new Date(activity.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
