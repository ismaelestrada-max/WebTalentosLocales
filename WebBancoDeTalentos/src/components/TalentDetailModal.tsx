import { useQuery, useMutation } from "@tanstack/react-query";
import { X, Mail, Phone, MapPin, Briefcase, Calendar, Heart, MessageCircle, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import ReviewsSection from "./ReviewsSection";
import TalentStatsCard from "./TalentStatsCard";
import ChatModal from "./ChatModal";
import type { Talent } from "@shared/schema";

interface TalentDetailModalProps {
  talentId: string;
  currentUserId: string;
  currentUserType: string;
  onClose: () => void;
}

export default function TalentDetailModal({ talentId, currentUserId, currentUserType, onClose }: TalentDetailModalProps) {
  const { toast } = useToast();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const { data: talent, isLoading } = useQuery<Talent>({
    queryKey: [`/api/talents/${talentId}`],
  });

  const { data: connectionData } = useQuery<{ isConnected: boolean }>({
    queryKey: [`/api/connections/check/${currentUserId}/${talentId}`],
    enabled: currentUserType === "employer",
  });

  useEffect(() => {
    if (connectionData) {
      setIsFavorite(connectionData.isConnected);
    }
  }, [connectionData]);

  useEffect(() => {
    if (talent) {
      apiRequest("PATCH", `/api/talents/${talentId}/view`, {});
    }
  }, [talent, talentId]);

  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorite) {
        return apiRequest("DELETE", `/api/connections/${currentUserId}/${talentId}`, {});
      } else {
        return apiRequest("POST", "/api/connections", {
          userId: currentUserId,
          talentId,
        });
      }
    },
    onSuccess: () => {
      setIsFavorite(!isFavorite);
      queryClient.invalidateQueries({ queryKey: [`/api/connections/${currentUserId}`] });
      toast({
        title: isFavorite ? "Eliminado de favoritos" : "Agregado a favoritos",
        description: isFavorite
          ? "Este talento ya no está en tus favoritos"
          : "Este talento ha sido agregado a tus favoritos",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1050] p-4">
        <div className="bg-card rounded-xl max-w-4xl w-full shadow-2xl p-8">
          <div className="text-center">
            <div className="loading-spinner w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="text-muted-foreground mt-4">Cargando perfil...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!talent) {
    return null;
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1050] p-4"
      onClick={handleBackdropClick}
      data-testid="modal-talent-detail"
    >
      <div className="bg-card rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="relative">
          <button
            onClick={onClose}
            data-testid="button-close-talent-detail"
            className="absolute top-4 right-4 text-white z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative h-48 gradient-bg flex items-end p-6">
            <div className="flex items-center gap-4 flex-1">
              <img
                src={talent.imagen}
                alt={talent.nombre}
                data-testid="img-talent-avatar"
                className="w-24 h-24 rounded-full border-4 border-card object-cover"
              />
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white" data-testid="text-talent-name">
                  {talent.nombre}
                </h2>
                <p className="text-white/90" data-testid="text-talent-profession">
                  {talent.oficio}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
                    <Eye className="w-4 h-4 text-white" />
                    <span className="text-white text-sm" data-testid="text-talent-views">
                      {talent.profileViews || 0} vistas
                    </span>
                  </div>
                  {talent.disponibilidad === "available" && (
                    <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full">
                      Disponible
                    </span>
                  )}
                </div>
              </div>
              {currentUserType === "employer" && (
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant={isFavorite ? "default" : "secondary"}
                    onClick={() => toggleFavoriteMutation.mutate()}
                    data-testid="button-toggle-favorite"
                  >
                    <Heart className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`} />
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setIsChatOpen(true)}
                    data-testid="button-contactar"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Contactar
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="p-6">
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="info" data-testid="tab-info">
                  Información
                </TabsTrigger>
                <TabsTrigger value="reviews" data-testid="tab-reviews">
                  Reseñas ({talent.reviews || 0})
                </TabsTrigger>
                <TabsTrigger value="stats" data-testid="tab-stats">
                  Estadísticas
                </TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="space-y-4 mt-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Descripción</h3>
                  <p className="text-muted-foreground" data-testid="text-talent-description">
                    {talent.descripcion}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium" data-testid="text-talent-email">
                        {talent.email}
                      </p>
                    </div>
                  </div>

                  {talent.telefono && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Teléfono</p>
                        <p className="font-medium" data-testid="text-talent-phone">
                          {talent.telefono}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Experiencia</p>
                      <p className="font-medium" data-testid="text-talent-experience">
                        {talent.experiencia}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Briefcase className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Oficio</p>
                      <p className="font-medium" data-testid="text-talent-trade">
                        {talent.oficio}
                      </p>
                    </div>
                  </div>

                  {talent.precioHora && (
                    <div className="flex items-start gap-3">
                      <Briefcase className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Precio por Hora</p>
                        <p className="font-medium" data-testid="text-talent-price">
                          S/ {talent.precioHora}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Ubicación</p>
                      <p className="font-medium text-sm" data-testid="text-talent-location">
                        Lat: {talent.lat.toFixed(4)}, Lon: {talent.lon.toFixed(4)}
                      </p>
                    </div>
                  </div>
                </div>

                {talent.skills && talent.skills.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Habilidades</h3>
                    <div className="flex flex-wrap gap-2">
                      {talent.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm"
                          data-testid={`skill-${index}`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {talent.certifications && talent.certifications.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Certificaciones</h3>
                    <div className="space-y-2">
                      {talent.certifications.map((cert, index) => (
                        <div
                          key={index}
                          className="bg-secondary/30 px-4 py-2 rounded-lg"
                          data-testid={`certification-${index}`}
                        >
                          {cert}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="reviews" className="mt-4">
                <ReviewsSection
                  talentId={talentId}
                  currentUserId={currentUserId}
                  userType={currentUserType}
                />
              </TabsContent>

              <TabsContent value="stats" className="mt-4">
                <TalentStatsCard talent={talent} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {isChatOpen && talent && (
        <ChatModal
          currentUserId={currentUserId}
          otherUserId={talent.userId}
          talentId={talentId}
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}
