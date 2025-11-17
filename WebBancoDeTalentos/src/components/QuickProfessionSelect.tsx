import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wrench, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QuickProfessionSelectProps {
  onSuggestionSelect?: (profession: string) => void;
}

const COMMON_PROFESSIONS = [
  "Plomero",
  "Electricista",
  "Carpintero",
  "Albañil",
  "Pintor",
  "Mecánico",
  "Jardinero",
  "Soldador",
  "Cerrajero",
  "Techador",
  "Vidriero",
  "Instalador de Aire Acondicionado",
];

export default function QuickProfessionSelect({ onSuggestionSelect }: QuickProfessionSelectProps) {
  const { toast } = useToast();

  const handleSelectProfession = (profession: string) => {
    if (onSuggestionSelect) {
      onSuggestionSelect(profession);
      toast({
        title: "Profesión seleccionada",
        description: `Buscando profesionales en: ${profession}`,
      });
    }
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Wrench className="w-5 h-5 text-primary" />
          <span>Busca por Profesión</span>
        </CardTitle>
        <CardDescription>
          Selecciona una profesión para encontrar profesionales disponibles
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {COMMON_PROFESSIONS.map((profession, index) => (
            <Button
              key={index}
              variant="outline"
              onClick={() => handleSelectProfession(profession)}
              data-testid={`button-select-profession-${index}`}
              className="justify-between group hover:bg-primary hover:text-primary-foreground transition-all h-auto py-3"
            >
              <span className="font-medium text-sm">{profession}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform flex-shrink-0" />
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
