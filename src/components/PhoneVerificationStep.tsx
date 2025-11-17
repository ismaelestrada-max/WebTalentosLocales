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
import { Phone, Info, CheckCircle2 } from "lucide-react";

const phoneSchema = z.object({
  phone: z.string()
    .min(9, "El número debe tener al menos 9 dígitos")
    .max(15, "El número no puede tener más de 15 dígitos")
    .regex(/^\+?[0-9\s-]+$/, "Formato de teléfono inválido"),
});

type PhoneFormData = z.infer<typeof phoneSchema>;

interface PhoneVerificationStepProps {
  userId: string;
  onSuccess: () => void;
  onBack: () => void;
}

export default function PhoneVerificationStep({ userId, onSuccess, onBack }: PhoneVerificationStepProps) {
  const { toast } = useToast();
  const [error, setError] = useState("");

  const form = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
    defaultValues: {
      phone: "",
    },
  });

  const verifyPhoneMutation = useMutation({
    mutationFn: async (data: PhoneFormData) => {
      const response = await apiRequest("POST", "/api/verification/phone", {
        userId,
        phone: data.phone,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "¡Verificación completa!",
        description: "Tu cuenta ha sido verificada exitosamente",
        duration: 5000,
      });
      onSuccess();
    },
    onError: (error: any) => {
      setError(error.message || "Error al verificar teléfono. Por favor, intenta de nuevo.");
    },
  });

  const onSubmit = (data: PhoneFormData) => {
    setError("");
    verifyPhoneMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Phone className="text-white w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Número de Teléfono
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Paso 3 de 3: Último paso para completar tu perfil
          </p>
        </div>

        {/* Info Banner */}
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-green-800 dark:text-green-300">
              <p className="font-semibold mb-1">¿Para qué usamos tu teléfono?</p>
              <p>
                Tu número de teléfono se utilizará para facilitar la comunicación entre empleadores y talentos. No compartiremos tu número sin tu consentimiento.
              </p>
            </div>
          </div>
        </div>

        {/* Success Banner (if close to completion) */}
        {!error && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
            <div className="flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-300">
                <p className="font-semibold mb-1">¡Casi terminamos!</p>
                <p>
                  Tu DNI y tu identidad facial ya han sido verificados. Solo falta tu número de teléfono para completar tu perfil.
                </p>
              </div>
            </div>
          </div>
        )}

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
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-900 dark:text-white font-semibold">
                    Número de Teléfono
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      data-testid="input-phone"
                      placeholder="+34 612 345 678"
                      className="text-lg h-12"
                      type="tel"
                    />
                  </FormControl>
                  <FormMessage />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Incluye el código de país (ej: +34 para España, +51 para Perú)
                  </p>
                </FormItem>
              )}
            />

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-12"
                data-testid="button-back-phone"
                onClick={onBack}
                disabled={verifyPhoneMutation.isPending}
              >
                Volver
              </Button>
              <Button
                type="submit"
                className="flex-1 h-12 text-lg bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700"
                data-testid="button-submit-phone"
                disabled={verifyPhoneMutation.isPending}
              >
                {verifyPhoneMutation.isPending ? "Completando..." : "Completar"}
              </Button>
            </div>
          </form>
        </Form>

        {/* Progress Indicator */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">Progreso</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">100%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-gradient-to-r from-green-500 to-teal-600 h-2 rounded-full" style={{ width: "100%" }}></div>
          </div>
        </div>

        {/* Completion Message */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Después de completar este paso, podrás acceder a todas las funcionalidades de la plataforma
          </p>
        </div>
      </div>
    </div>
  );
}
