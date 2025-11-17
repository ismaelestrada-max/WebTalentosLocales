import { Star, Clock, ChevronRight } from "lucide-react";
import { Talent } from "@shared/schema";

interface TalentListProps {
  talents: Talent[];
  onTalentClick: (talentId: string) => void;
}

export default function TalentList({ talents, onTalentClick }: TalentListProps) {
  if (talents.length === 0) {
    return (
      <div className="bg-card rounded-xl shadow-sm">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-foreground">Profesionales Disponibles</h3>
          <p className="text-sm text-muted-foreground" data-testid="text-talent-count">
            0 profesionales encontrados
          </p>
        </div>
        <div className="p-6 text-center">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Star className="text-muted-foreground w-6 h-6" />
          </div>
          <p className="text-muted-foreground" data-testid="text-no-talents">
            No se encontraron profesionales
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl shadow-sm">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground">Profesionales Disponibles</h3>
        <p className="text-sm text-muted-foreground" data-testid="text-talent-count">
          {talents.length} profesionales encontrados
        </p>
      </div>
      <div className="max-h-[500px] overflow-y-auto">
        {talents.map((talent) => (
          <div
            key={talent.id}
            onClick={() => onTalentClick(talent.id)}
            data-testid={`card-talent-${talent.id}`}
            className="p-4 border-b border-border hover:bg-secondary/30 transition-colors cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <img
                src={talent.imagen}
                alt={talent.nombre}
                data-testid={`img-talent-${talent.id}`}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-foreground truncate" data-testid={`text-name-${talent.id}`}>
                  {talent.nombre}
                </h4>
                <p className="text-sm text-muted-foreground" data-testid={`text-profession-${talent.id}`}>
                  {talent.oficio}
                </p>
                <div className="flex items-center mt-1">
                  <div className="flex items-center mr-3">
                    <Star className="text-yellow-400 w-3 h-3 mr-1 fill-current" />
                    <span className="text-xs text-muted-foreground" data-testid={`text-rating-${talent.id}`}>
                      {(talent.rating || 0).toFixed(1)} ({talent.reviews || 0} {talent.reviews === 1 ? 'reseña' : 'reseñas'})
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-3 h-3 text-muted-foreground mr-1" />
                    <span className="text-xs text-muted-foreground" data-testid={`text-experience-${talent.id}`}>
                      {talent.experiencia}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight className="text-muted-foreground w-4 h-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
