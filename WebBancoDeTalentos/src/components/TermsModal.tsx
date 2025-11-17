import { Shield } from "lucide-react";

interface TermsModalProps {
  onAccept: () => void;
  onDeny: () => void;
}

export default function TermsModal({ onAccept, onDeny }: TermsModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
      <div className="bg-card rounded-xl p-8 mx-4 max-w-md w-full shadow-2xl fade-in">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="text-primary-foreground w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-4">Términos y Condiciones</h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            ¿Permite usted compartir su nombre, correo electrónico e imagen para conectar con otros profesionales?
          </p>
          <div className="flex space-x-3">
            <button 
              onClick={onAccept}
              data-testid="button-accept-terms"
              className="flex-1 bg-primary text-primary-foreground py-3 px-6 rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Aceptar
            </button>
            <button 
              onClick={onDeny}
              data-testid="button-deny-terms"
              className="flex-1 bg-secondary text-secondary-foreground py-3 px-6 rounded-lg font-medium hover:bg-secondary/80 transition-colors"
            >
              Denegar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
