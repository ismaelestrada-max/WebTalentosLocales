import { useState } from "react";
import { Mail, Lock, User, Briefcase, Eye, EyeOff, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AuthFormProps {
  mode: 'login' | 'register';
  onLogin: (user: { id: string; name: string; email: string }) => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

export default function AuthForm({ mode, onLogin, onSwitchMode }: AuthFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    profession: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    
    if (!formData.email) {
      newErrors.email = 'El correo electrónico es requerido';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Ingresa un correo electrónico válido';
    }
    
    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (mode === 'register' && formData.password.length < 8) {
      newErrors.password = 'La contraseña debe tener al menos 8 caracteres';
    }
    
    if (mode === 'register') {
      if (!formData.name || formData.name.length < 2) {
        newErrors.name = 'El nombre debe tener al menos 2 caracteres';
      }
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      if (mode === 'register') {
        // Redirect to proper registration flow
        toast({
          title: "Registro no disponible",
          description: "Por favor usa el botón 'Regístrate aquí' para comenzar el proceso de registro completo.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      } else {
        const response = await apiRequest('POST', '/api/auth/login', {
          email: formData.email,
          password: formData.password
        });
        
        const result = await response.json();
        onLogin(result.user);
        
        toast({
          title: "Inicio de sesión exitoso",
          description: `Bienvenido ${result.user.name}`,
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Ha ocurrido un error",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-2xl shadow-xl p-8 card-hover">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              {mode === 'login' ? (
                <User className="text-primary-foreground w-8 h-8" />
              ) : (
                <UserPlus className="text-primary-foreground w-8 h-8" />
              )}
            </div>
            <h1 className="text-3xl font-bold text-foreground">
              {mode === 'login' ? 'Bienvenido' : 'Crear Cuenta'}
            </h1>
            <p className="text-muted-foreground mt-2">
              {mode === 'login' 
                ? 'Inicia sesión en tu cuenta'
                : 'Únete a nuestra comunidad de talentos'
              }
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  Nombre completo
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  data-testid="input-name"
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  placeholder="Tu nombre completo"
                  required
                />
                {errors.name && (
                  <div className="text-destructive text-sm mt-1" data-testid="error-name">
                    {errors.name}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Correo electrónico
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                data-testid="input-email"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                placeholder="tu@email.com"
                required
              />
              {errors.email && (
                <div className="text-destructive text-sm mt-1" data-testid="error-email">
                  {errors.email}
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  <Briefcase className="w-4 h-4 inline mr-2" />
                  Profesión
                </label>
                <select
                  value={formData.profession}
                  onChange={(e) => handleInputChange('profession', e.target.value)}
                  data-testid="select-profession"
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  required
                >
                  <option value="">Selecciona tu profesión</option>
                  <option value="Carpintero">Carpintero</option>
                  <option value="Plomero">Plomero</option>
                  <option value="Electricista">Electricista</option>
                  <option value="Pintor">Pintor</option>
                  <option value="Jardinero">Jardinero</option>
                  <option value="Mecánico">Mecánico</option>
                  <option value="Albañil">Albañil</option>
                  <option value="Desarrollador">Desarrollador</option>
                  <option value="Diseñador">Diseñador</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                <Lock className="w-4 h-4 inline mr-2" />
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  data-testid="input-password"
                  className="w-full px-4 py-3 pr-12 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  data-testid="button-toggle-password"
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {mode === 'register' && (
                <div className="text-muted-foreground text-xs mt-1">Mínimo 8 caracteres</div>
              )}
              {errors.password && (
                <div className="text-destructive text-sm mt-1" data-testid="error-password">
                  {errors.password}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              data-testid={mode === 'login' ? "button-login" : "button-register"}
              className="w-full gradient-bg text-primary-foreground py-3 px-6 rounded-lg font-medium hover:opacity-90 transition-all transform hover:scale-105 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>
                {isLoading
                  ? (mode === 'login' ? 'Iniciando sesión...' : 'Creando cuenta...')
                  : (mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta')
                }
              </span>
              {isLoading && (
                <div className="loading-spinner ml-2 w-4 h-4 border-2 border-current border-t-transparent rounded-full"></div>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground">
              ¿No tienes cuenta?
              {' '}
              <button
                onClick={() => {
                  // Clear storage and reload to start fresh registration flow
                  localStorage.removeItem('currentUser');
                  localStorage.removeItem('termsAccepted');
                  localStorage.removeItem('privacyAccepted');
                  window.location.reload();
                }}
                data-testid="link-register"
                className="text-primary hover:text-primary/80 font-medium"
              >
                Regístrate aquí
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
