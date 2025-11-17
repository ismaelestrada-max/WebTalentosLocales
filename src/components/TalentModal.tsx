import { useQuery } from "@tanstack/react-query";
import { X, Star, Clock, Phone, Mail } from "lucide-react";
import { Talent } from "@shared/schema";

interface TalentModalProps {
  talentId: string;
  onClose: () => void;
}

export default function TalentModal({ talentId, onClose }: TalentModalProps) {
  const { data: talent, isLoading } = useQuery<Talent>({
    queryKey: ['/api/talents', talentId],
  });

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1050] p-4">
        <div className="bg-card rounded-xl max-w-md w-full shadow-2xl fade-in p-8">
          <div className="text-center">
            <div className="loading-spinner w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="text-muted-foreground mt-4">Cargando perfil...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!talent) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1050] p-4">
        <div className="bg-card rounded-xl max-w-md w-full shadow-2xl fade-in p-8">
          <div className="text-center">
            <p className="text-muted-foreground">No se pudo cargar el perfil</p>
            <button
              onClick={onClose}
              data-testid="button-close-error"
              className="mt-4 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4"
      onClick={handleBackdropClick}
      data-testid="modal-backdrop"
    >
      <div className="bg-card rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl fade-in">
        <div className="relative">
          <button
            onClick={onClose}
            data-testid="button-close-modal"
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header with gradient background */}
          <div className="relative h-32 gradient-bg flex items-end p-6">
            <div className="flex items-center space-x-4">
              <img
                src={talent.imagen}
                alt={talent.nombre}
                data-testid="img-talent-profile"
                className="w-20 h-20 rounded-full border-4 border-white object-cover"
              />
              <div className="text-white">
                <h2 className="text-xl font-bold" data-testid="text-talent-name">
                  {talent.nombre}
                </h2>
                <p className="text-white/80" data-testid="text-talent-profession">
                  {talent.oficio}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <Star className="text-yellow-400 mr-1 w-4 h-4 fill-current" />
                  <span className="font-semibold" data-testid="text-talent-rating">
                    {talent.rating || 0}
                  </span>
                  <span className="text-muted-foreground ml-1" data-testid="text-talent-reviews">
                    ({talent.reviews || 0} reseñas)
                  </span>
                </div>
                <div className="flex items-center text-muted-foreground">
                  <Clock className="mr-1 w-4 h-4" />
                  <span data-testid="text-talent-experience">{talent.experiencia} de experiencia</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Descripción</h3>
                <p className="text-muted-foreground" data-testid="text-talent-description">
                  {talent.descripcion}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center">
                  <Phone className="text-primary mr-3 w-5 h-5" />
                  <span data-testid="text-talent-phone">{talent.telefono}</span>
                </div>
                <div className="flex items-center">
                  <Mail className="text-primary mr-3 w-5 h-5" />
                  <span data-testid="text-talent-email">{talent.email}</span>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  data-testid="button-call-talent"
                  className="flex-1 gradient-bg text-primary-foreground py-3 px-4 rounded-lg font-medium hover:opacity-90 transition-all"
                >
                  <Phone className="w-4 h-4 mr-2 inline" />
                  Llamar
                </button>
                <button
                  data-testid="button-message-talent"
                  className="flex-1 bg-secondary text-secondary-foreground py-3 px-4 rounded-lg font-medium hover:bg-secondary/80 transition-all"
                >
                  <Mail className="w-4 h-4 mr-2 inline" />
                  Mensaje
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
