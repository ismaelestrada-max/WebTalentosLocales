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
import { Shield } from "lucide-react";

const employerRegistrationSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

type EmployerRegistrationData = z.infer<typeof employerRegistrationSchema>;

interface EmployerRegistrationFormProps {
  onSuccess: (user: { id: string; name: string; email: string }) => void;
  onBack: () => void;
}

export default function EmployerRegistrationForm({ onSuccess, onBack }: EmployerRegistrationFormProps) {
  const { toast } = useToast();
  const [error, setError] = useState("");

  const form = useForm<EmployerRegistrationData>({
    resolver: zodResolver(employerRegistrationSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: EmployerRegistrationData) => {
      const response = await apiRequest("POST", "/api/auth/register", {
        ...data,
        name: `${data.firstName} ${data.lastName}`,
        userType: "employer",
      });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Registro exitoso",
        description: "Tu cuenta ha sido creada correctamente",
      });
      onSuccess(data.user);
    },
    onError: (error: any) => {
      setError(error.message || "Error al registrar. Por favor, intenta de nuevo.");
    },
  });

  const onSubmit = (data: EmployerRegistrationData) => {
    setError("");
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-xl p-8 w-full max-w-md fade-in">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="text-primary-foreground w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Registro de Empleador</h2>
          <p className="text-muted-foreground text-sm">Completa tus datos para buscar talentos</p>
        </div>

        {error && (
          <div className="bg-destructive/10 text-destructive border border-destructive/20 rounded-lg p-3 mb-4" data-testid="text-error">
            {error}
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

            <div className="space-y-3 pt-6">
              <Button
                type="submit"
                className="w-full"
                data-testid="button-submit-employer"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? "Registrando..." : "Crear Cuenta"}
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
