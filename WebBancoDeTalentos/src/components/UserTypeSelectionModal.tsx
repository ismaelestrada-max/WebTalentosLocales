import { Briefcase, User } from "lucide-react";

interface UserTypeSelectionModalProps {
  onSelectEmployer: () => void;
  onSelectTalent: () => void;
  onGoToLogin: () => void;
}

export default function UserTypeSelectionModal({ onSelectEmployer, onSelectTalent, onGoToLogin }: UserTypeSelectionModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
      <div className="bg-card rounded-xl p-8 mx-4 max-w-2xl w-full shadow-2xl fade-in">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">¿Cómo deseas usar la plataforma?</h2>
          <p className="text-muted-foreground">Selecciona una opción para continuar</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <button
            onClick={onSelectEmployer}
            data-testid="button-select-employer"
            className="bg-background border-2 border-border hover:border-primary rounded-xl p-8 transition-all hover:shadow-lg group"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Briefcase className="text-primary-foreground w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Buscar Talentos</h3>
                <p className="text-muted-foreground text-sm">
                  Encuentra profesionales en oficios técnicos para tus proyectos
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={onSelectTalent}
            data-testid="button-select-talent"
            className="bg-background border-2 border-border hover:border-primary rounded-xl p-8 transition-all hover:shadow-lg group"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <User className="text-primary-foreground w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Ser un Talento</h3>
                <p className="text-muted-foreground text-sm">
                  Ofrece tus servicios en oficios técnicos y conecta con clientes
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="text-center pt-4 border-t border-border">
          <p className="text-muted-foreground text-sm mb-3">¿Ya tienes una cuenta?</p>
          <button
            onClick={onGoToLogin}
            data-testid="button-go-to-login"
            className="text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Iniciar Sesión
          </button>
        </div>
      </div>
    </div>
  );
}
