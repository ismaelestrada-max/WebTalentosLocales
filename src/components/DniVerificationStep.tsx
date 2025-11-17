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
import { CreditCard, Info, ShieldCheck } from "lucide-react";

const dniSchema = z.object({
  dni: z.string()
    .min(8, "El DNI debe tener al menos 8 caracteres")
    .max(9, "El DNI no puede tener más de 9 caracteres")
    .regex(/^[0-9]{8}[A-Z]?$/, "Formato de DNI inválido. Ejemplo: 12345678 o 12345678A"),
});

type DniFormData = z.infer<typeof dniSchema>;

interface DniVerificationStepProps {
  userId: string;
  onSuccess: (dni: string) => void;
  onBack: () => void;
}

export default function DniVerificationStep({ userId, onSuccess, onBack }: DniVerificationStepProps) {
  const { toast } = useToast();
  const [error, setError] = useState("");

  const form = useForm<DniFormData>({
    resolver: zodResolver(dniSchema),
    defaultValues: {
      dni: "",
    },
  });

  const verifyDniMutation = useMutation({
    mutationFn: async (data: DniFormData) => {
      const response = await apiRequest("POST", "/api/verification/dni", {
        userId,
        dni: data.dni,
      });
      return { ...await response.json(), dni: data.dni };
    },
    onSuccess: (data) => {
      toast({
        title: "DNI guardado",
        description: "Tu información ha sido guardada correctamente",
      });
      onSuccess(data.dni);
    },
    onError: (error: any) => {
      setError(error.message || "Error al verificar DNI. Por favor, intenta de nuevo.");
    },
  });

  const onSubmit = (data: DniFormData) => {
    setError("");
    verifyDniMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <CreditCard className="text-white w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Información de Seguridad
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Paso 1 de 3: Ingresa tu DNI
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-4" data-testid="text-error">
            {error}
          </div>
        )}

        {/* Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="dni"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-900 dark:text-white font-semibold">
                    Número de DNI
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      data-testid="input-dni"
                      placeholder="12345678A"
                      className="text-lg h-12"
                      maxLength={9}
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase();
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Formato: 8 dígitos seguidos de una letra opcional (ej: 12345678 o 12345678A)
                  </p>
                </FormItem>
              )}
            />

            {/* Security Notice */}
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 flex gap-3">
              <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-gray-600 dark:text-gray-400">
                <p className="font-semibold text-gray-900 dark:text-white mb-1">
                  Protección de Datos
                </p>
                <p>
                  Tu DNI está protegido con cifrado de nivel bancario y solo se utiliza como medida de seguridad. Nunca compartiremos tu información sin tu consentimiento.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-12"
                data-testid="button-back-dni"
                onClick={onBack}
                disabled={verifyDniMutation.isPending}
              >
                Volver
              </Button>
              <Button
                type="submit"
                className="flex-1 h-12 text-lg"
                data-testid="button-submit-dni"
                disabled={verifyDniMutation.isPending}
              >
                {verifyDniMutation.isPending ? "Guardando..." : "Continuar"}
              </Button>
            </div>
          </form>
        </Form>

        {/* Progress Indicator */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">Progreso</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">33%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full" style={{ width: "33%" }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
