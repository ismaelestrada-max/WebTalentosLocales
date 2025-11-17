import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { User, Upload, MapPin } from "lucide-react";

const talentRegistrationSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  oficio: z.string().min(2, "Ingresa tu oficio"),
  descripcion: z.string().min(10, "Describe brevemente tu experiencia y servicios (mínimo 10 caracteres)"),
  experiencia: z.string().min(1, "Ingresa tus años de experiencia"),
  lat: z.number(),
  lon: z.number(),
});

type TalentRegistrationData = z.infer<typeof talentRegistrationSchema>;

interface TalentRegistrationFormProps {
  onSuccess: (user: { id: string; name: string; email: string }) => void;
  onBack: () => void;
}

export default function TalentRegistrationForm({ onSuccess, onBack }: TalentRegistrationFormProps) {
  const { toast } = useToast();
  const [error, setError] = useState("");
  const [locationStatus, setLocationStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);

  const form = useForm<TalentRegistrationData>({
    resolver: zodResolver(talentRegistrationSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      oficio: "",
      descripcion: "",
      experiencia: "",
      lat: 0,
      lon: 0,
    },
  });

  const getLocation = () => {
    setLocationStatus("loading");
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          form.setValue("lat", position.coords.latitude);
          form.setValue("lon", position.coords.longitude);
          setLocationStatus("success");
          toast({
            title: "Ubicación obtenida",
            description: "Tu ubicación se ha guardado correctamente",
          });
        },
        (error) => {
          setLocationStatus("error");
          setError("No se pudo obtener tu ubicación. Por favor, permite el acceso a tu ubicación.");
        }
      );
    } else {
      setLocationStatus("error");
      setError("Tu navegador no soporta geolocalización.");
    }
  };

  const registerMutation = useMutation({
    mutationFn: async (data: TalentRegistrationData) => {
      const response = await apiRequest("POST", "/api/auth/register", {
        ...data,
        name: `${data.firstName} ${data.lastName}`,
        userType: "talent",
        background: backgroundFile?.name || "antecedentes-penales.pdf",
        cv: cvFile?.name || "curriculum-vitae.pdf",
        imagen: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.firstName + ' ' + data.lastName)}&background=random`,
      });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Registro exitoso",
        description: "Tu perfil de talento ha sido creado correctamente",
      });
      onSuccess(data.user);
    },
    onError: (error: any) => {
      setError(error.message || "Error al registrar. Por favor, intenta de nuevo.");
    },
  });

  const onSubmit = (data: TalentRegistrationData) => {
    setError("");
    
    if (!backgroundFile) {
      setError("Debes adjuntar tu certificado de antecedentes penales");
      return;
    }
    
    if (!cvFile) {
      setError("Debes adjuntar tu currículum vitae");
      return;
    }
    
    if (locationStatus !== "success") {
      setError("Debes obtener tu ubicación antes de continuar");
      return;
    }
    
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-xl p-8 w-full max-w-md fade-in">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="text-primary-foreground w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Registro de Talento</h2>
          <p className="text-muted-foreground text-sm">Completa tu perfil profesional</p>
        </div>

        {error && (
          <div className="bg-destructive/10 text-destructive border border-destructive/20 rounded-lg p-3 mb-4" data-testid="text-error">
            {error}
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-first-name" placeholder="Tu nombre" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Apellido</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-last-name" placeholder="Tu apellido" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correo Electrónico</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" data-testid="input-email" placeholder="correo@ejemplo.com" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contraseña</FormLabel>
                  <FormControl>
                    <Input {...field} type="password" data-testid="input-password" placeholder="Mínimo 6 caracteres" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="oficio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Oficio</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-oficio" placeholder="Ej: Carpintero, Plomero, Electricista" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="experiencia"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Años de Experiencia</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-experiencia" placeholder="Ej: 5 años" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción de tus Servicios</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      data-testid="input-descripcion" 
                      placeholder="Describe brevemente tu experiencia y los servicios que ofreces"
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">
                Ubicación
              </label>
              <Button
                type="button"
                onClick={getLocation}
                disabled={locationStatus === "loading" || locationStatus === "success"}
                className="w-full"
                data-testid="button-get-location"
                variant={locationStatus === "success" ? "default" : "outline"}
              >
                <MapPin className="w-4 h-4 mr-2" />
                {locationStatus === "idle" && "Obtener mi ubicación"}
                {locationStatus === "loading" && "Obteniendo ubicación..."}
                {locationStatus === "success" && "Ubicación obtenida ✓"}
                {locationStatus === "error" && "Error - Reintentar"}
              </Button>
              <p className="text-xs text-muted-foreground">
                Tu ubicación es necesaria para aparecer en el Banco de talentos
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Antecedentes Penales
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept=".jpg,.jpeg,.png,.gif,.doc,.docx"
                  data-testid="input-background"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setBackgroundFile(file);
                    }
                  }}
                  className="flex-1"
                />
                <Upload className="w-5 h-5 text-muted-foreground" />
              </div>
              {backgroundFile && (
                <p className="text-sm text-muted-foreground">Archivo: {backgroundFile.name}</p>
              )}
              <p className="text-xs text-muted-foreground">Acepta imágenes (JPG, PNG) o Word (DOC, DOCX)</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Currículum Vitae
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept=".jpg,.jpeg,.png,.gif,.doc,.docx"
                  data-testid="input-cv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setCvFile(file);
                    }
                  }}
                  className="flex-1"
                />
                <Upload className="w-5 h-5 text-muted-foreground" />
              </div>
              {cvFile && (
                <p className="text-sm text-muted-foreground">Archivo: {cvFile.name}</p>
              )}
              <p className="text-xs text-muted-foreground">Acepta imágenes (JPG, PNG) o Word (DOC, DOCX)</p>
            </div>

            <div className="space-y-3 pt-2 sticky bottom-0 bg-card pb-2">
              <Button
                type="submit"
                className="w-full"
                data-testid="button-submit-talent"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? "Registrando..." : "Crear Perfil"}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                data-testid="button-back"
                onClick={onBack}
              >
                Volver
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
