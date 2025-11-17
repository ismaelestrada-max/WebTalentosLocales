import { useState } from 'react';
import { Shield, Lock, Eye, UserCheck, Building2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface PrivacyConsentModalProps {
  onAccept: () => void;
  onDeny: () => void;
}

export default function PrivacyConsentModal({ onAccept, onDeny }: PrivacyConsentModalProps) {
  const [consentAccepted, setConsentAccepted] = useState(false);

  const handleAccept = () => {
    if (consentAccepted) {
      onAccept();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Política de Privacidad y Consentimiento
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Por favor, lee atentamente antes de continuar
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-6">
            {/* Consent Section */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Consentimiento para Tratamiento de Datos Personales
              </h3>
              <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <p>
                  <strong>Finalidad:</strong> Recopilamos y procesamos tus datos personales (nombre, correo electrónico, DNI, fotografía facial, y número de teléfono) con las siguientes finalidades:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-3">
                  <li>Verificación de tu identidad mediante tecnología de reconocimiento facial y validación de documentos oficiales</li>
                  <li>Creación y gestión de tu cuenta de usuario en nuestra plataforma</li>
                  <li>Conexión entre empleadores y profesionales en oficios técnicos</li>
                  <li>Prevención de fraude y cumplimiento de obligaciones legales</li>
                  <li>Comunicaciones relacionadas con el servicio</li>
                </ul>
                <p className="mt-3">
                  <strong>Base legal:</strong> Tu consentimiento explícito es la base legal para el tratamiento de tus datos biométricos (fotografía facial) según lo establecido en el RGPD (Artículo 9.2.a).
                </p>
                <p>
                  <strong>Destinatarios:</strong> Tus datos podrán ser compartidos con proveedores de servicios de verificación de identidad certificados (Veridas u otros proveedores autorizados) que cumplen con las normativas europeas de protección de datos.
                </p>
                <p>
                  <strong>Conservación:</strong> Tus datos se conservarán durante el tiempo necesario para la prestación del servicio y, posteriormente, durante el plazo legal aplicable.
                </p>
              </div>
            </div>

            <Separator />

            {/* Privacy Policy */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Lock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                Política de Privacidad
              </h3>
              <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">1. Responsable del Tratamiento</h4>
                  <p>
                    El responsable del tratamiento de tus datos personales es nuestra plataforma de conexión entre empleadores y profesionales en oficios técnicos.
                  </p>
                  <div className="mt-2 flex items-start gap-2 text-xs">
                    <Mail className="w-4 h-4 mt-0.5 text-blue-600 dark:text-blue-400" />
                    <div>
                      <strong>Contacto DPO:</strong> privacidad@talentosplatform.com<br />
                      <strong>Dirección:</strong> Calle Principal 123, 28001 Madrid, España
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">2. Datos Recopilados</h4>
                  <p>Recopilamos los siguientes datos personales:</p>
                  <ul className="list-disc list-inside ml-3 mt-2 space-y-1">
                    <li>Datos de identificación: nombre, apellidos, DNI</li>
                    <li>Datos de contacto: correo electrónico, número de teléfono</li>
                    <li>Datos biométricos: fotografía facial para verificación de identidad</li>
                    <li>Datos profesionales: experiencia, profesión, servicios ofrecidos (solo para talentos)</li>
                    <li>Datos de ubicación: geolocalización aproximada (solo para talentos)</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">3. Tus Derechos</h4>
                  <p>Tienes derecho a:</p>
                  <ul className="list-disc list-inside ml-3 mt-2 space-y-1">
                    <li><strong>Acceso:</strong> Obtener confirmación sobre si estamos tratando tus datos personales</li>
                    <li><strong>Rectificación:</strong> Solicitar la corrección de datos inexactos o incompletos</li>
                    <li><strong>Supresión:</strong> Solicitar la eliminación de tus datos ("derecho al olvido")</li>
                    <li><strong>Oposición:</strong> Oponerte al tratamiento de tus datos personales</li>
                    <li><strong>Portabilidad:</strong> Recibir tus datos en formato estructurado y transmitirlos a otro responsable</li>
                    <li><strong>Limitación:</strong> Solicitar la limitación del tratamiento de tus datos</li>
                    <li><strong>Revocación:</strong> Retirar tu consentimiento en cualquier momento sin afectar la licitud del tratamiento previo</li>
                  </ul>
                  <p className="mt-2">
                    Para ejercer estos derechos, contacta con nosotros en: <strong>privacidad@talentosplatform.com</strong>
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">4. Seguridad de los Datos</h4>
                  <p>
                    Implementamos medidas técnicas y organizativas apropiadas para proteger tus datos personales contra accesos no autorizados, pérdida o destrucción. Utilizamos cifrado SSL/TLS para todas las transmisiones de datos y almacenamiento seguro en servidores certificados.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">5. Verificación Biométrica</h4>
                  <p>
                    La captura y procesamiento de tu fotografía facial se realiza exclusivamente para verificar tu identidad mediante tecnología de detección de vida (liveness detection) y comparación facial con tu documento de identidad. Esta información biométrica:
                  </p>
                  <ul className="list-disc list-inside ml-3 mt-2 space-y-1">
                    <li>Se procesa de forma segura por proveedores certificados que cumplen con el RGPD</li>
                    <li>No se utiliza para ningún otro propósito más allá de la verificación de identidad</li>
                    <li>Se almacena de forma cifrada y protegida</li>
                    <li>Puedes solicitar su eliminación contactando con nuestro DPO</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">6. Reclamaciones</h4>
                  <p>
                    Tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD) en caso de que consideres que se han vulnerado tus derechos: <strong>www.aepd.es</strong>
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Contact Section */}
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                Información de Contacto
              </h3>
              <div className="text-sm text-gray-700 dark:text-gray-300 space-y-2">
                <p><strong>Email DPO:</strong> privacidad@talentosplatform.com</p>
                <p><strong>Email soporte:</strong> soporte@talentosplatform.com</p>
                <p><strong>Teléfono:</strong> +34 900 123 456</p>
                <p><strong>Horario:</strong> Lunes a Viernes, 9:00 - 18:00 (CET)</p>
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
          <div className="flex items-start gap-3 mb-4">
            <Checkbox
              id="privacy-consent"
              checked={consentAccepted}
              onCheckedChange={(checked) => setConsentAccepted(checked === true)}
              data-testid="checkbox-privacy-consent"
              className="mt-1"
            />
            <label
              htmlFor="privacy-consent"
              className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer leading-relaxed"
            >
              He leído y acepto la <strong>Política de Privacidad</strong> y doy mi <strong>consentimiento explícito</strong> para el tratamiento de mis datos personales, incluidos datos biométricos (fotografía facial), con las finalidades descritas anteriormente. Entiendo que puedo retirar mi consentimiento en cualquier momento.
            </label>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={onDeny}
              variant="outline"
              className="flex-1"
              data-testid="button-deny-privacy"
            >
              Rechazar
            </Button>
            <Button
              onClick={handleAccept}
              disabled={!consentAccepted}
              className="flex-1"
              data-testid="button-accept-privacy"
            >
              Aceptar y Continuar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
