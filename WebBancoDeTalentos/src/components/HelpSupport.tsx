import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { HelpCircle, Mail, Phone, MessageSquare, BookOpen, Users, Briefcase } from "lucide-react";

export default function HelpSupport() {
  const faqs = [
    {
      question: "¿Cómo me registro en la plataforma?",
      answer: "Para registrarte, haz clic en el botón 'Regístrate aquí' en la página de inicio. Selecciona si eres un talento (profesional) o un empleador (buscas profesionales). Completa el formulario con tus datos y sigue el proceso de verificación que incluye DNI, reconocimiento facial y verificación telefónica."
    },
    {
      question: "¿Qué es el proceso de verificación?",
      answer: "El proceso de verificación consta de 3 pasos: 1) Ingreso de DNI para validar tu identidad, 2) Verificación facial tomando una foto con tu cámara, 3) Verificación de número telefónico. Este proceso garantiza la seguridad de todos los usuarios de la plataforma."
    },
    {
      question: "¿Cómo busco profesionales?",
      answer: "Una vez iniciada sesión, ve a la pestaña 'Socios' en la navegación inferior. Allí encontrarás un mapa interactivo, una lista de profesionales y filtros de búsqueda. Puedes buscar por nombre, profesión o ubicación. También puedes usar el asistente de IA para encontrar el profesional perfecto para tu proyecto."
    },
    {
      question: "¿Cómo puedo contactar a un profesional?",
      answer: "Haz clic en la tarjeta de cualquier profesional para ver su perfil completo. Desde ahí puedes agregar a favoritos, enviar un mensaje o ver sus reseñas y estadísticas. Para contactar directamente, usa el botón de mensajes en el encabezado de la aplicación."
    },
    {
      question: "¿Cómo funciona el sistema de reseñas?",
      answer: "Los empleadores pueden dejar reseñas en el perfil de los talentos después de trabajar con ellos. Las reseñas incluyen una calificación de 1 a 5 estrellas y un comentario. Las reseñas ayudan a otros usuarios a tomar decisiones informadas."
    },
    {
      question: "¿Cómo publico un proyecto?",
      answer: "Los talentos pueden publicar proyectos en la pestaña 'Proyectos'. Haz clic en 'Nuevo Proyecto', completa los detalles (título, descripción, categoría, imágenes) y publica. Tus proyectos serán visibles para todos los usuarios y te ayudarán a mostrar tu trabajo."
    },
    {
      question: "¿Puedo editar mi perfil?",
      answer: "Sí, puedes ver tu perfil haciendo clic en la pestaña 'Perfil' en la navegación inferior. Actualmente estamos trabajando en la funcionalidad de edición de perfil que estará disponible próximamente."
    },
    {
      question: "¿La plataforma es gratuita?",
      answer: "Sí, la plataforma es completamente gratuita tanto para profesionales como para empleadores. Puedes registrarte, buscar profesionales, publicar proyectos y contactar a otros usuarios sin ningún costo."
    },
    {
      question: "¿Cómo funcionan las notificaciones?",
      answer: "Recibirás notificaciones cuando alguien te envíe un mensaje, deje una reseña, o interactúe con tus proyectos. Puedes ver tus notificaciones haciendo clic en el icono de campana en el encabezado."
    },
    {
      question: "¿Mis datos están seguros?",
      answer: "Sí, tomamos muy en serio la seguridad de tus datos. Tu DNI y documentos personales están protegidos y no son visibles para otros usuarios. Implementamos medidas de seguridad estrictas para proteger tu información personal."
    }
  ];

  const guides = [
    {
      title: "Para Talentos (Profesionales)",
      icon: <Users className="w-6 h-6 text-blue-500" />,
      steps: [
        "Regístrate como talento y completa el proceso de verificación",
        "Completa tu perfil con tu oficio, experiencia y descripción de servicios",
        "Publica proyectos para mostrar tu trabajo",
        "Responde a mensajes de empleadores interesados",
        "Construye tu reputación recibiendo reseñas positivas"
      ]
    },
    {
      title: "Para Empleadores",
      icon: <Briefcase className="w-6 h-6 text-green-500" />,
      steps: [
        "Regístrate como empleador y completa el proceso de verificación",
        "Busca profesionales por ubicación, oficio o nombre",
        "Revisa perfiles, reseñas y proyectos de los talentos",
        "Contacta directamente a los profesionales mediante mensajes",
        "Deja reseñas después de trabajar con un talento"
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <HelpCircle className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-help-title">
          Centro de Ayuda
        </h1>
        <p className="text-muted-foreground">
          Encuentra respuestas a tus preguntas y aprende a usar la plataforma
        </p>
      </div>

      <Tabs defaultValue="faq" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="faq" className="flex items-center gap-2" data-testid="tab-faq">
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Preguntas</span>
          </TabsTrigger>
          <TabsTrigger value="guides" className="flex items-center gap-2" data-testid="tab-guides">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Guías</span>
          </TabsTrigger>
          <TabsTrigger value="contact" className="flex items-center gap-2" data-testid="tab-contact">
            <MessageSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Contacto</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="faq" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-faq-title">Preguntas Frecuentes</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger data-testid={`faq-question-${index}`}>
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent data-testid={`faq-answer-${index}`}>
                      <p className="text-muted-foreground">{faq.answer}</p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="guides" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-guides-title">Guías de Uso</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {guides.map((guide, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex items-center gap-3 mb-3">
                    {guide.icon}
                    <h3 className="text-lg font-semibold text-foreground" data-testid={`guide-title-${index}`}>
                      {guide.title}
                    </h3>
                  </div>
                  <ol className="space-y-2 ml-9">
                    {guide.steps.map((step, stepIndex) => (
                      <li key={stepIndex} className="text-muted-foreground flex gap-2" data-testid={`guide-step-${index}-${stepIndex}`}>
                        <span className="font-semibold text-primary">{stepIndex + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}

              <div className="border-t border-border pt-6 mt-6">
                <h3 className="text-lg font-semibold text-foreground mb-3">Características Principales</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium text-foreground mb-2">🗺️ Mapa Interactivo</h4>
                    <p className="text-sm text-muted-foreground">
                      Encuentra profesionales cerca de ti usando nuestro mapa interactivo
                    </p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium text-foreground mb-2">💬 Mensajería Directa</h4>
                    <p className="text-sm text-muted-foreground">
                      Contacta directamente con profesionales o empleadores
                    </p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium text-foreground mb-2">⭐ Sistema de Reseñas</h4>
                    <p className="text-sm text-muted-foreground">
                      Califica y comenta sobre tu experiencia trabajando con talentos
                    </p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium text-foreground mb-2">📱 Notificaciones</h4>
                    <p className="text-sm text-muted-foreground">
                      Mantente al día con mensajes, reseñas y actividades
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-contact-title">Información de Contacto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center space-y-4">
                <p className="text-muted-foreground">
                  ¿No encontraste la respuesta que buscabas? Contáctanos y te ayudaremos.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div className="p-6 bg-muted/50 rounded-lg text-center">
                    <Mail className="w-8 h-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold text-foreground mb-2">Email</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Envíanos un correo electrónico
                    </p>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.location.href = 'mailto:soporte@bancotalentos.com'}
                      data-testid="button-email-contact"
                    >
                      soporte@bancotalentos.com
                    </Button>
                  </div>

                  <div className="p-6 bg-muted/50 rounded-lg text-center">
                    <Phone className="w-8 h-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold text-foreground mb-2">Teléfono</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Llámanos de lunes a viernes
                    </p>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.location.href = 'tel:+34900123456'}
                      data-testid="button-phone-contact"
                    >
                      +34 900 123 456
                    </Button>
                  </div>
                </div>

                <div className="border-t border-border pt-6 mt-6">
                  <h3 className="text-lg font-semibold text-foreground mb-3">Horario de Atención</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Lunes a Viernes: 9:00 AM - 6:00 PM</p>
                    <p>Sábados: 10:00 AM - 2:00 PM</p>
                    <p>Domingos: Cerrado</p>
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mt-6">
                  <p className="text-sm text-blue-900 dark:text-blue-100">
                    💡 <strong>Tip:</strong> Antes de contactarnos, revisa nuestras preguntas frecuentes. 
                    La mayoría de las dudas se resuelven allí.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
