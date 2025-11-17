import { Talent } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Award } from "lucide-react";

interface PartnersGridProps {
  talents: Talent[];
  isLoading: boolean;
  onTalentClick: (talentId: string) => void;
}

export default function PartnersGrid({ talents, isLoading, onTalentClick }: PartnersGridProps) {

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
              <div className="flex flex-col items-center space-y-3">
                <div className="w-20 h-20 bg-muted rounded-full" />
                <div className="space-y-2 w-full">
                  <div className="h-4 bg-muted rounded w-2/3 mx-auto" />
                  <div className="h-3 bg-muted rounded w-1/2 mx-auto" />
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    );
  }

  if (talents.length === 0) {
    return (
      <div className="text-center py-12 pb-20">
        <Award className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">No hay socios registrados</h3>
        <p className="text-muted-foreground">Sé el primero en unirte como profesional</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
      {talents.map((talent) => (
        <Card 
          key={talent.id} 
          className="hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => onTalentClick(talent.id)}
          data-testid={`partner-card-${talent.id}`}
        >
          <CardHeader className="pb-3">
            <div className="flex flex-col items-center text-center space-y-3">
              <Avatar className="w-20 h-20 border-4 border-primary/10">
                <AvatarImage src={talent.imagen} />
                <AvatarFallback className="text-2xl">
                  {talent.nombre.charAt(0)}
                </AvatarFallback>
              </Avatar>
              
              <div className="space-y-1">
                <h3 
                  className="font-bold text-lg" 
                  data-testid={`partner-name-${talent.id}`}
                >
                  {talent.nombre}
                </h3>
                <p 
                  className="text-sm font-medium text-primary"
                  data-testid={`partner-profession-${talent.id}`}
                >
                  {talent.oficio}
                </p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-3 pb-3">
            <p 
              className="text-sm text-muted-foreground text-center line-clamp-3"
              data-testid={`partner-description-${talent.id}`}
            >
              {talent.descripcion}
            </p>

            <div className="flex items-center justify-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span data-testid={`partner-rating-${talent.id}`}>
                  {talent.rating?.toFixed(1) || '0.0'}
                </span>
                <span className="text-xs text-muted-foreground" data-testid={`partner-reviews-${talent.id}`}>
                  ({talent.reviews || 0} {talent.reviews === 1 ? 'reseña' : 'reseñas'})
                </span>
              </div>
              
              <div className="flex items-center space-x-1 text-muted-foreground">
                <Award className="w-4 h-4" />
                <span data-testid={`partner-experience-${talent.id}`}>
                  {talent.experiencia}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-1 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />
              <span>Ubicación registrada</span>
            </div>
          </CardContent>

          <CardFooter className="pt-3">
            <Button 
              className="w-full" 
              onClick={(e) => {
                e.stopPropagation();
                onTalentClick(talent.id);
              }}
              data-testid={`button-view-profile-${talent.id}`}
            >
              Ver Perfil Completo
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
