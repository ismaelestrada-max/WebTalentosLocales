import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Camera, CheckCircle2, AlertCircle, Info, Shield, RefreshCw } from "lucide-react";

interface FaceVerificationStepProps {
  userId: string;
  dni: string;
  onSuccess: () => void;
  onBack: () => void;
}

export default function FaceVerificationStep({ userId, dni, onSuccess, onBack }: FaceVerificationStepProps) {
  const { toast } = useToast();
  const [error, setError] = useState("");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    console.log("=== INICIANDO CÁMARA ===");
    setIsStarting(true);
    setError("");
    
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Tu navegador no soporta acceso a la cámara");
      }

      console.log("1. Solicitando permisos de cámara...");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
        audio: false,
      });

      console.log("2. ✓ Cámara obtenida");

      if (!videoRef.current) {
        throw new Error("Elemento de video no encontrado");
      }

      console.log("3. Asignando stream al video...");
      videoRef.current.srcObject = stream;
      streamRef.current = stream;
      
      console.log("4. ✓ Stream asignado");
      console.log("5. Cambiando estado a activo...");
      
      // Force state update
      setCameraActive(true);
      setIsStarting(false);
      
      console.log("6. ✓ Estado actualizado - cameraActive = true");
      
      // Wait a bit and try to play
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.play().catch(err => {
            console.log("Autoplay bloqueado:", err);
          });
        }
      }, 100);
      
      console.log("=== CÁMARA INICIADA EXITOSAMENTE ===");
    } catch (err: any) {
      console.error("ERROR al iniciar cámara:", err);
      setIsStarting(false);
      const errorMsg = err.name === "NotAllowedError" 
        ? "Permiso de cámara denegado. Por favor, permite el acceso a tu cámara en la configuración del navegador."
        : err.name === "NotFoundError"
        ? "No se encontró ninguna cámara en tu dispositivo."
        : err.message || "No se pudo acceder a la cámara. Por favor, intenta de nuevo.";
      setError(errorMsg);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const imageData = canvas.toDataURL("image/jpeg", 0.9);
        setCapturedImage(imageData);
        stopCamera();
      }
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    startCamera();
  };

  const verifyFaceMutation = useMutation({
    mutationFn: async () => {
      if (!capturedImage) {
        throw new Error("No se ha capturado ninguna imagen");
      }

      const response = await apiRequest("POST", "/api/verification/face", {
        userId,
        dni,
        selfieImage: capturedImage,
      });
      return response.json();
    },
    onSuccess: (data) => {
      stopCamera();
      toast({
        title: "Foto guardada",
        description: data.message || "Tu foto de perfil ha sido guardada correctamente",
      });
      onSuccess();
    },
    onError: (error: any) => {
      setError(error.message || "Error al guardar la foto. Por favor, intenta de nuevo.");
    },
  });

  const handleSubmit = () => {
    setError("");
    verifyFaceMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Camera className="text-white w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Foto de Perfil
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Paso 2 de 3: Toma una foto para tu perfil
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4 mb-6">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-purple-800 dark:text-purple-300">
              <p className="font-semibold mb-2">Consejos para una buena foto:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Asegúrate de estar en un lugar bien iluminado</li>
                <li>Mira directamente a la cámara</li>
                <li>Mantén tu rostro visible sin obstrucciones</li>
                <li>Puedes sonreír o mantener una expresión neutral</li>
                <li>Esta será tu foto de perfil visible para otros usuarios</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-4 flex gap-2" data-testid="text-error">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Camera/Image Display */}
        <div className="mb-6">
          <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video flex items-center justify-center">
            {/* Video element - always rendered but hidden when not active */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${!cameraActive || capturedImage ? 'hidden' : ''}`}
              data-testid="video-camera"
            />
            
            {isStarting && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                <div className="text-center p-8">
                  <RefreshCw className="w-16 h-16 text-gray-400 mx-auto mb-4 animate-spin" />
                  <p className="text-gray-400">Iniciando cámara...</p>
                </div>
              </div>
            )}
            
            {!isStarting && !cameraActive && !capturedImage && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                <div className="text-center p-8">
                  <Camera className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400">Presiona "Iniciar Cámara" para comenzar</p>
                </div>
              </div>
            )}

            {capturedImage && (
              <div className="absolute inset-0">
                <div className="relative w-full h-full">
                  <img
                    src={capturedImage}
                    alt="Captured selfie"
                    className="w-full h-full object-cover"
                    data-testid="img-captured"
                  />
                  <div className="absolute top-4 right-4">
                    <CheckCircle2 className="w-8 h-8 text-green-500" />
                  </div>
                </div>
              </div>
            )}
            
            {/* Debug info */}
            <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded z-10">
              Starting: {isStarting ? 'Sí' : 'No'} | Active: {cameraActive ? 'Sí' : 'No'}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {!cameraActive && !capturedImage && (
            <>
              <Button
                onClick={startCamera}
                className="w-full h-12 text-lg"
                data-testid="button-start-camera"
                disabled={isStarting}
              >
                {isStarting ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Iniciando...
                  </>
                ) : (
                  <>
                    <Camera className="w-5 h-5 mr-2" />
                    Iniciar Cámara
                  </>
                )}
              </Button>
              <Button
                onClick={() => window.location.reload()}
                variant="secondary"
                className="w-full h-12"
                data-testid="button-refresh-page"
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                Refrescar Página (Si la cámara no funciona)
              </Button>
              <Button
                onClick={onBack}
                variant="outline"
                className="w-full h-12"
                data-testid="button-back-face"
              >
                Volver al Paso Anterior
              </Button>
            </>
          )}

          {cameraActive && !capturedImage && (
            <>
              <div className="flex gap-3">
                <Button
                  onClick={stopCamera}
                  variant="outline"
                  className="flex-1 h-12"
                  data-testid="button-cancel-camera"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={capturePhoto}
                  className="flex-1 h-12 text-lg"
                  data-testid="button-capture-photo"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Capturar Foto
                </Button>
              </div>
              <Button
                onClick={() => {
                  stopCamera();
                  onBack();
                }}
                variant="outline"
                className="w-full h-12"
                data-testid="button-back-face-camera"
              >
                Volver al Paso Anterior
              </Button>
            </>
          )}

          {capturedImage && (
            <>
              <div className="flex gap-3">
                <Button
                  onClick={retakePhoto}
                  variant="outline"
                  className="flex-1 h-12"
                  data-testid="button-retake-photo"
                >
                  Tomar Otra Foto
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="flex-1 h-12 text-lg"
                  data-testid="button-submit-face"
                  disabled={verifyFaceMutation.isPending}
                >
                  {verifyFaceMutation.isPending ? "Guardando..." : "Continuar"}
                </Button>
              </div>
              <Button
                onClick={onBack}
                variant="outline"
                className="w-full h-12"
                data-testid="button-back-face-captured"
                disabled={verifyFaceMutation.isPending}
              >
                Volver al Paso Anterior
              </Button>
            </>
          )}
        </div>

        {/* Security Notice */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 mt-6 flex gap-3">
          <Shield className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-gray-600 dark:text-gray-400">
            <p className="font-semibold text-gray-900 dark:text-white mb-1">
              Privacidad y Seguridad
            </p>
            <p>
              Tu foto de perfil será visible para otros usuarios de la plataforma. Puedes cambiarla más tarde desde tu perfil.
            </p>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">Progreso</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">66%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 h-2 rounded-full" style={{ width: "66%" }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
