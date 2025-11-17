import { useQuery } from "@tanstack/react-query";
import { User as UserIcon, Mail, Phone, MapPin, Briefcase, Calendar, FileText, X, AlertCircle, Info, Star as StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ReviewsSection from "@/components/ReviewsSection";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

interface UserProfileProps {
  userId: string;
  onClose: () => void;
}

interface UserData {
  id: string;
  name: string;
  email: string;
  userType: string;
  firstName: string;
  lastName: string;
  phone: string;
  dni: string;
  background: string | null;
  cv: string | null;
  oficio?: string | null;
  lat?: number | null;
  lon?: number | null;
  descripcion?: string | null;
  experiencia?: string | null;
  imagen?: string | null;
}

export default function UserProfile({ userId, onClose }: UserProfileProps) {
  const { toast } = useToast();
  const { data: user, isLoading, error, refetch } = useQuery<UserData>({
    queryKey: [`/api/users/${userId}`],
  });

  useEffect(() => {
    if (error) {
      const errorMessage = error instanceof Error ? error.message : "Error desconocido";
      
      // Si es un error 404, significa que el usuario no existe (servidor reiniciado)
      // Limpiar localStorage y recargar la página
      if (errorMessage.includes("404") || errorMessage.includes("Usuario no encontrado")) {
        toast({
          title: "Sesión expirada",
          description: "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.",
          variant: "destructive",
        });
        
        // Limpiar localStorage después de un pequeño delay
        setTimeout(() => {
          localStorage.removeItem('currentUser');
          window.location.reload();
        }, 2000);
      } else {
        toast({
          title: "Error al cargar perfil",
          description: "No se pudo cargar la información de tu perfil",
          variant: "destructive",
        });
      }
    }
  }, [error, toast]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1050] p-4">
        <div className="bg-card rounded-xl max-w-2xl w-full shadow-2xl fade-in p-8">
          <div className="text-center">
            <div className="loading-spinner w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="text-muted-foreground mt-4">Cargando perfil...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user && !isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1050] p-4">
        <div className="bg-card rounded-xl max-w-2xl w-full shadow-2xl fade-in p-8">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <p className="text-foreground font-semibold mb-2">No se pudo cargar el perfil</p>
            <p className="text-muted-foreground text-sm mb-4">
              Hubo un problema al obtener tu información
            </p>
            <div className="flex gap-2 justify-center">
              <Button onClick={() => refetch()} data-testid="button-retry" variant="outline">
                Reintentar
              </Button>
              <Button onClick={onClose} data-testid="button-close-error">
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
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
      data-testid="modal-backdrop-profile"
    >
      <div className="bg-card rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl fade-in">
        <div className="relative">
          <button
            onClick={onClose}
            data-testid="button-close-profile"
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header with gradient background */}
          <div className="relative h-32 gradient-bg flex items-end p-6">
            <div className="flex items-center space-x-4">
              {user.imagen ? (
                <img
                  src={user.imagen}
                  alt={user.name}
                  data-testid="img-user-avatar"
                  className="w-20 h-20 rounded-full border-4 border-card object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full border-4 border-card bg-primary flex items-center justify-center">
                  <UserIcon className="w-10 h-10 text-primary-foreground" />
                </div>
              )}
              <div>
                <h2 className="text-2xl font-bold text-white" data-testid="text-user-name">
                  {user.name}
                </h2>
                <p className="text-white/90 text-sm" data-testid="text-user-type">
                  {user.userType === 'talent' ? 'Talento' : 'Empleador'}
                </p>
              </div>
            </div>
          </div>

          {/* Profile content with tabs */}
          <div className="p-6">
            <Tabs defaultValue="info" className="w-full">
              <TabsList className={`grid w-full ${user.userType === 'talent' ? 'grid-cols-2' : 'grid-cols-1'} mb-6`}>
                <TabsTrigger value="info" className="flex items-center gap-2" data-testid="tab-info">
                  <Info className="w-4 h-4" />
                  <span className="hidden sm:inline">Información</span>
                </TabsTrigger>
                {user.userType === 'talent' && (
                  <TabsTrigger value="reviews" className="flex items-center gap-2" data-testid="tab-reviews">
                    <StarIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">Reseñas</span>
                  </TabsTrigger>
                )}
              </TabsList>

              <TabsContent value="info" className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Información Personal</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start space-x-3">
                      <UserIcon className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Nombre Completo</p>
                        <p className="text-foreground font-medium" data-testid="text-full-name">
                          {user.firstName} {user.lastName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="text-foreground font-medium" data-testid="text-email">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <Phone className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Teléfono</p>
                        <p className="text-foreground font-medium" data-testid="text-phone">
                          {user.phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">DNI</p>
                        <p className="text-foreground font-medium text-sm" data-testid="text-dni">
                          {user.dni}
                          {user.dni === "***PRIVADO***" && (
                            <span className="text-xs text-muted-foreground ml-2">(Información protegida)</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Talent-specific information */}
                {user.userType === 'talent' && (
                  <>
                    <div className="border-t border-border pt-6">
                      <h3 className="text-lg font-semibold text-foreground mb-4">Información Profesional</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {user.oficio && (
                          <div className="flex items-start space-x-3">
                            <Briefcase className="w-5 h-5 text-muted-foreground mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">Profesión u Oficio</p>
                              <p className="text-foreground font-medium" data-testid="text-oficio">
                                {user.oficio}
                              </p>
                            </div>
                          </div>
                        )}

                        {user.experiencia && (
                          <div className="flex items-start space-x-3">
                            <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">Experiencia</p>
                              <p className="text-foreground font-medium" data-testid="text-experiencia">
                                {user.experiencia}
                              </p>
                            </div>
                          </div>
                        )}

                        {(user.lat !== null && user.lat !== undefined && user.lon !== null && user.lon !== undefined) && (
                          <div className="flex items-start space-x-3">
                            <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">Ubicación</p>
                              <p className="text-foreground font-medium text-sm" data-testid="text-location">
                                Lat: {user.lat.toFixed(4)}, Lon: {user.lon.toFixed(4)}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {user.descripcion && (
                        <div className="mt-4">
                          <p className="text-sm text-muted-foreground mb-2">Descripción de Servicios</p>
                          <p className="text-foreground" data-testid="text-descripcion">
                            {user.descripcion}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Documents - Currently hidden for security */}
                    <div className="border-t border-border pt-6">
                      <h3 className="text-lg font-semibold text-foreground mb-4">Documentos</h3>
                      <div className="bg-muted/50 rounded-lg p-4 text-center">
                        <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Los documentos personales están protegidos por seguridad
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Antecedentes penales y CV solo serán visibles cuando se implemente autenticación segura
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {/* Close button */}
                <div className="border-t border-border pt-6">
                  <Button
                    onClick={onClose}
                    className="w-full"
                    data-testid="button-close-profile-bottom"
                  >
                    Cerrar
                  </Button>
                </div>
              </TabsContent>

              {user.userType === 'talent' && (
                <TabsContent value="reviews" className="space-y-4">
                  <ReviewsSection 
                    talentId={user.id}
                    currentUserId={user.id}
                    userType={user.userType}
                  />
                  <div className="pt-4 border-t border-border">
                    <Button
                      onClick={onClose}
                      className="w-full"
                      data-testid="button-close-profile-reviews"
                    >
                      Cerrar
                    </Button>
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
