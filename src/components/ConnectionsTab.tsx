import { useQuery, useMutation } from "@tanstack/react-query";
import { Heart, MapPin, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Talent } from "@shared/schema";

interface Connection {
  id: string;
  userId: string;
  talentId: string;
  createdAt: string;
  talent: Talent;
}

interface ConnectionsTabProps {
  userId: string;
  onTalentClick: (talentId: string) => void;
}

export default function ConnectionsTab({ userId, onTalentClick }: ConnectionsTabProps) {
  const { toast } = useToast();

  const { data: connections = [], isLoading } = useQuery<Connection[]>({
    queryKey: [`/api/connections/${userId}`],
  });

  const removeConnectionMutation = useMutation({
    mutationFn: async (talentId: string) => {
      return apiRequest("DELETE", `/api/connections/${userId}/${talentId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/connections/${userId}`] });
      toast({
        title: "Eliminado",
        description: "Talento eliminado de favoritos",
      });
    },
  });

  if (isLoading) {
    return <div className="text-muted-foreground">Cargando favoritos...</div>;
  }

  if (connections.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold mb-2" data-testid="text-no-favorites">
            No tienes talentos favoritos
          </h3>
          <p className="text-sm text-muted-foreground">
            Guarda talentos para encontrarlos fácilmente después
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg" data-testid="text-favorites-title">
        Mis Favoritos ({connections.length})
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {connections.map((connection) => (
          <Card
            key={connection.id}
            className="hover:shadow-lg transition-shadow cursor-pointer"
            data-testid={`card-favorite-${connection.talent.id}`}
          >
            <CardContent className="pt-6">
              <div onClick={() => onTalentClick(connection.talent.id)}>
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={connection.talent.imagen}
                    alt={connection.talent.nombre}
                    className="w-16 h-16 rounded-full object-cover"
                    data-testid={`img-favorite-${connection.talent.id}`}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold truncate" data-testid={`text-favorite-name-${connection.talent.id}`}>
                      {connection.talent.nombre}
                    </h4>
                    <p className="text-sm text-muted-foreground" data-testid={`text-favorite-profession-${connection.talent.id}`}>
                      {connection.talent.oficio}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span data-testid={`text-favorite-rating-${connection.talent.id}`}>
                      {connection.talent.rating?.toFixed(1) || "N/A"} ({connection.talent.reviews || 0} reseñas)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground truncate">
                      {connection.talent.experiencia}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                variant="destructive"
                size="sm"
                className="w-full mt-4"
                onClick={(e) => {
                  e.stopPropagation();
                  removeConnectionMutation.mutate(connection.talent.id);
                }}
                data-testid={`button-remove-favorite-${connection.talent.id}`}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Eliminar de favoritos
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
