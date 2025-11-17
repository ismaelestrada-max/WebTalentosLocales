import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Star, Users, TrendingUp } from "lucide-react";
import type { Talent } from "@shared/schema";

interface TalentStatsCardProps {
  talent: Talent;
}

export default function TalentStatsCard({ talent }: TalentStatsCardProps) {
  const stats = [
    {
      icon: <Eye className="w-5 h-5 text-blue-500" />,
      label: "Vistas de Perfil",
      value: talent.profileViews || 0,
      testId: "stat-views"
    },
    {
      icon: <Star className="w-5 h-5 text-yellow-500" />,
      label: "Calificación",
      value: talent.rating?.toFixed(1) || "N/A",
      testId: "stat-rating"
    },
    {
      icon: <Users className="w-5 h-5 text-green-500" />,
      label: "Reseñas",
      value: talent.reviews || 0,
      testId: "stat-reviews"
    },
    {
      icon: <TrendingUp className="w-5 h-5 text-purple-500" />,
      label: "Experiencia",
      value: talent.experiencia,
      testId: "stat-experience"
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle data-testid="text-stats-title">Estadísticas del Perfil</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30"
            data-testid={stat.testId}
          >
            <div>{stat.icon}</div>
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
