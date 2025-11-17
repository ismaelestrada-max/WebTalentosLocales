import { useState, useEffect } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import PrivacyConsentModal from "@/components/PrivacyConsentModal";
import TermsModal from "@/components/TermsModal";
import UserTypeSelectionModal from "@/components/UserTypeSelectionModal";
import EmployerRegistrationForm from "@/components/EmployerRegistrationForm";
import TalentRegistrationForm from "@/components/TalentRegistrationForm";
import DniVerificationStep from "@/components/DniVerificationStep";
import FaceVerificationStep from "@/components/FaceVerificationStep";
import PhoneVerificationStep from "@/components/PhoneVerificationStep";
import AuthForm from "@/components/AuthForm";
import MapView from "@/components/MapView";
import TalentList from "@/components/TalentList";
import TalentModal from "@/components/TalentModal";
import UserProfile from "@/components/UserProfile";
import NotificationsPanel from "@/components/NotificationsPanel";
import MessagesPanel from "@/components/MessagesPanel";
import ActivityFeed from "@/components/ActivityFeed";
import ConnectionsTab from "@/components/ConnectionsTab";
import TalentDetailModal from "@/components/TalentDetailModal";
import SearchFilters from "@/components/SearchFilters";
import BottomNavigation from "@/components/BottomNavigation";
import ProjectsFeed from "@/components/ProjectsFeed";
import PartnersGrid from "@/components/PartnersGrid";
import QuickProfessionSelect from "@/components/QuickProfessionSelect";
import OficiosFeed from "@/components/OficiosFeed";
import HelpSupport from "@/components/HelpSupport";
import { AppState, TalentFilters } from "@/lib/types";
import { useQuery } from "@tanstack/react-query";
import { Talent } from "@shared/schema";
import { Users, LogOut } from "lucide-react";

export default function Home() {
  const [appState, setAppState] = useState<AppState>({
    isLoading: true,
    showTerms: false,
    showUserTypeSelection: false,
    currentView: 'login',
    currentUser: null,
    termsAccepted: false,
  });

  const [showPrivacyConsent, setShowPrivacyConsent] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [verificationState, setVerificationState] = useState<{
    step: 'pending' | 'dni' | 'face' | 'phone' | 'completed';
    userId: string | null;
    dni: string | null;
  }>({
    step: 'pending',
    userId: null,
    dni: null,
  });

  const [filters, setFilters] = useState<TalentFilters>({
    search: '',
    profession: '',
    experienceMin: '',
    sortBy: 'relevance'
  });

  const [selectedTalent, setSelectedTalent] = useState<string | null>(null);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'projects' | 'partners' | 'favorites' | 'activity' | 'profile' | 'help'>('home');

  const { data: talents = [], isLoading: talentsLoading, refetch } = useQuery<Talent[]>({
    queryKey: [`/api/talents?search=${filters.search}&profession=${filters.profession}&experienceMin=${filters.experienceMin || ''}&sortBy=${filters.sortBy || 'relevance'}`],
    enabled: appState.currentView === 'main',
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const termsAccepted = localStorage.getItem('termsAccepted');
    const privacyAcceptedStorage = localStorage.getItem('privacyAccepted');
    
    const timer = setTimeout(() => {
      if (savedUser && termsAccepted === 'true' && privacyAcceptedStorage === 'true') {
        const user = JSON.parse(savedUser);
        const verificationStep = user.verificationStep || 'pending';
        
        setAppState(prev => ({ 
          ...prev, 
          isLoading: false, 
          currentUser: user,
          termsAccepted: true,
          showTerms: false
        }));
        setPrivacyAccepted(true);
        
        // Route user based on verification status
        if (verificationStep === 'pending' || verificationStep === 'dni_collected') {
          setVerificationState({
            step: 'dni',
            userId: user.id,
            dni: user.dni || null,
          });
        } else if (verificationStep === 'face_verified') {
          setVerificationState({
            step: 'phone',
            userId: user.id,
            dni: user.dni || null,
          });
        } else if (verificationStep === 'completed') {
          setAppState(prev => ({ 
            ...prev, 
            currentView: 'main'
          }));
        } else {
          setAppState(prev => ({ 
            ...prev, 
            currentView: 'main'
          }));
        }
      } else {
        setAppState(prev => ({ 
          ...prev, 
          isLoading: false
        }));
        setShowPrivacyConsent(privacyAcceptedStorage !== 'true');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (appState.currentView === 'main') {
      const searchParams = new URLSearchParams();
      if (filters.search) searchParams.set('search', filters.search);
      if (filters.profession) searchParams.set('profession', filters.profession);
      
      refetch();
    }
  }, [filters, appState.currentView, refetch]);

  const handleAcceptPrivacy = async () => {
    localStorage.setItem('privacyAccepted', 'true');
    setPrivacyAccepted(true);
    setShowPrivacyConsent(false);
    
    // If user is already registered, save consent to database
    if (appState.currentUser) {
      try {
        await fetch('/api/auth/accept-privacy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: appState.currentUser.id })
        });
      } catch (error) {
        console.error('Error saving consent to database:', error);
      }
    }
    
    setAppState(prev => ({ 
      ...prev, 
      showTerms: true 
    }));
  };

  const handleDenyPrivacy = () => {
    alert("No puedes continuar sin aceptar la política de privacidad.");
    window.location.href = "https://www.google.com";
  };

  const handleAcceptTerms = () => {
    localStorage.setItem('termsAccepted', 'true');
    setAppState(prev => ({ 
      ...prev, 
      showTerms: false, 
      termsAccepted: true,
      showUserTypeSelection: true
    }));
  };

  const handleDenyTerms = () => {
    alert("No puedes continuar sin aceptar los términos.");
    window.location.href = "https://www.google.com";
  };

  const handleLogin = (user: { id: string; name: string; email: string; userType?: string; verificationStep?: string; dni?: string | null }) => {
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    // Check if user needs to complete verification
    const verificationStep = user.verificationStep || 'pending';
    
    if (verificationStep === 'pending' || verificationStep === 'dni_collected') {
      // User needs to verify DNI
      setAppState(prev => ({ 
        ...prev, 
        currentUser: user
      }));
      setVerificationState({
        step: 'dni',
        userId: user.id,
        dni: user.dni || null,
      });
    } else if (verificationStep === 'face_verified') {
      // User needs to add phone
      setAppState(prev => ({ 
        ...prev, 
        currentUser: user
      }));
      setVerificationState({
        step: 'phone',
        userId: user.id,
        dni: user.dni || null,
      });
    } else if (verificationStep === 'completed') {
      // User is fully verified
      setAppState(prev => ({ 
        ...prev, 
        currentUser: user, 
        currentView: 'main' 
      }));
    } else {
      // Default to main for backwards compatibility
      setAppState(prev => ({ 
        ...prev, 
        currentUser: user, 
        currentView: 'main' 
      }));
    }
  };

  const handleLogout = () => {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      localStorage.removeItem('currentUser');
      setAppState(prev => ({ 
        ...prev, 
        currentUser: null, 
        currentView: 'login' 
      }));
    }
  };

  const handleSelectEmployer = () => {
    setAppState(prev => ({
      ...prev,
      showUserTypeSelection: false,
      currentView: 'employerRegistration'
    }));
  };

  const handleSelectTalent = () => {
    setAppState(prev => ({
      ...prev,
      showUserTypeSelection: false,
      currentView: 'talentRegistration'
    }));
  };

  const handleBackToUserTypeSelection = () => {
    setAppState(prev => ({
      ...prev,
      currentView: 'login',
      showUserTypeSelection: true
    }));
  };

  const handleGoToLogin = () => {
    setAppState(prev => ({
      ...prev,
      showUserTypeSelection: false,
      currentView: 'login'
    }));
  };

  const handleRegistrationSuccess = async (user: { id: string; name: string; email: string; userType?: string }) => {
    // Save consent to database for new user
    try {
      await fetch('/api/auth/accept-privacy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
    } catch (error) {
      console.error('Error saving consent to database:', error);
    }
    
    const userWithVerification = { ...user, verificationStep: 'pending' };
    localStorage.setItem('currentUser', JSON.stringify(userWithVerification));
    setAppState(prev => ({ 
      ...prev, 
      currentUser: userWithVerification
    }));
    
    // Start verification flow
    setVerificationState({
      step: 'dni',
      userId: user.id,
      dni: null,
    });
  };

  const handleDniVerificationSuccess = (dni: string) => {
    setVerificationState(prev => ({
      ...prev,
      step: 'face',
      dni,
    }));
  };

  const handleDniVerificationBack = () => {
    if (confirm('¿Estás seguro de que quieres volver? Tendrás que iniciar sesión nuevamente.')) {
      localStorage.removeItem('currentUser');
      setAppState(prev => ({ 
        ...prev, 
        currentUser: null, 
        currentView: 'login' 
      }));
      setVerificationState({
        step: 'pending',
        userId: null,
        dni: null,
      });
    }
  };

  const handleFaceVerificationSuccess = () => {
    setVerificationState(prev => ({
      ...prev,
      step: 'phone',
    }));
  };

  const handleFaceVerificationBack = () => {
    setVerificationState(prev => ({
      ...prev,
      step: 'dni',
    }));
  };

  const handlePhoneVerificationSuccess = () => {
    // Update user in localStorage with completed verification
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      const updatedUser = { ...user, verificationStep: 'completed' };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      setAppState(prev => ({ 
        ...prev, 
        currentUser: updatedUser,
        currentView: 'main' 
      }));
    }
    
    setVerificationState({
      step: 'completed',
      userId: null,
      dni: null,
    });
  };

  const handlePhoneVerificationBack = () => {
    setVerificationState(prev => ({
      ...prev,
      step: 'face',
    }));
  };

  if (appState.isLoading) {
    return <LoadingScreen />;
  }

  if (showPrivacyConsent) {
    return (
      <PrivacyConsentModal 
        onAccept={handleAcceptPrivacy}
        onDeny={handleDenyPrivacy}
      />
    );
  }

  if (appState.showTerms) {
    return (
      <TermsModal 
        onAccept={handleAcceptTerms}
        onDeny={handleDenyTerms}
      />
    );
  }

  // Verification flow
  if (verificationState.step === 'dni' && verificationState.userId) {
    return (
      <DniVerificationStep
        userId={verificationState.userId}
        onSuccess={handleDniVerificationSuccess}
        onBack={handleDniVerificationBack}
      />
    );
  }

  if (verificationState.step === 'face' && verificationState.userId) {
    return (
      <FaceVerificationStep
        userId={verificationState.userId}
        dni={verificationState.dni || ''}
        onSuccess={handleFaceVerificationSuccess}
        onBack={handleFaceVerificationBack}
      />
    );
  }

  if (verificationState.step === 'phone' && verificationState.userId) {
    return (
      <PhoneVerificationStep
        userId={verificationState.userId}
        onSuccess={handlePhoneVerificationSuccess}
        onBack={handlePhoneVerificationBack}
      />
    );
  }

  if (appState.showUserTypeSelection) {
    return (
      <UserTypeSelectionModal 
        onSelectEmployer={handleSelectEmployer}
        onSelectTalent={handleSelectTalent}
        onGoToLogin={handleGoToLogin}
      />
    );
  }

  if (appState.currentView === 'employerRegistration') {
    return (
      <EmployerRegistrationForm
        onSuccess={handleRegistrationSuccess}
        onBack={handleBackToUserTypeSelection}
      />
    );
  }

  if (appState.currentView === 'talentRegistration') {
    return (
      <TalentRegistrationForm
        onSuccess={handleRegistrationSuccess}
        onBack={handleBackToUserTypeSelection}
      />
    );
  }

  if (appState.currentView === 'login' || appState.currentView === 'register') {
    return (
      <AuthForm 
        mode={appState.currentView}
        onLogin={handleLogin}
        onSwitchMode={(mode) => setAppState(prev => ({ ...prev, currentView: mode }))}
      />
    );
  }

  const handleTabChange = (tab: 'home' | 'projects' | 'partners' | 'favorites' | 'activity' | 'profile' | 'help') => {
    if (tab === 'profile') {
      setShowUserProfile(true);
    } else if (tab === 'projects' && appState.currentUser?.userType === 'employer') {
      // Employer users cannot access projects tab, redirect to home
      setActiveTab('home');
    } else {
      setActiveTab(tab);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <>
            <OficiosFeed />
          </>
        );

      case 'projects':
        return <ProjectsFeed />;

      case 'partners':
        return (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-2">Nuestros Socios Profesionales</h2>
              <p className="text-muted-foreground mb-4">
                Encuentra al profesional perfecto para tu proyecto
              </p>
            </div>

            <div className="mb-6">
              <QuickProfessionSelect 
                onSuggestionSelect={(profession) => {
                  setFilters(prev => ({ ...prev, profession }));
                }}
              />
            </div>

            <SearchFilters 
              filters={filters}
              onFiltersChange={setFilters}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-2">
                <MapView 
                  talents={talents} 
                  onTalentClick={setSelectedTalent}
                />
              </div>
              
              <div className="lg:col-span-1">
                <TalentList 
                  talents={talents}
                  onTalentClick={setSelectedTalent}
                />
              </div>
            </div>

            <PartnersGrid 
              talents={talents}
              isLoading={talentsLoading}
              onTalentClick={setSelectedTalent} 
            />
          </>
        );

      case 'favorites':
        return appState.currentUser ? (
          <ConnectionsTab
            userId={appState.currentUser.id}
            onTalentClick={setSelectedTalent}
          />
        ) : null;

      case 'activity':
        return <ActivityFeed />;

      case 'help':
        return <HelpSupport />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mr-3">
                <Users className="text-primary-foreground w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Banco de Talentos</h1>
                <p className="text-sm text-muted-foreground hidden sm:block">Conecta con profesionales en oficios técnicos</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {appState.currentUser && (
                <>
                  <NotificationsPanel userId={appState.currentUser.id} />
                  <MessagesPanel userId={appState.currentUser.id} />
                </>
              )}
              <button 
                onClick={handleLogout}
                data-testid="button-logout"
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderContent()}
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation 
        activeTab={activeTab}
        onTabChange={handleTabChange}
        userType={appState.currentUser?.userType}
      />

      {selectedTalent && appState.currentUser && appState.currentUser.userType && (
        <TalentDetailModal 
          talentId={selectedTalent}
          currentUserId={appState.currentUser.id}
          currentUserType={appState.currentUser.userType}
          onClose={() => setSelectedTalent(null)}
        />
      )}

      {showUserProfile && appState.currentUser && (
        <UserProfile 
          userId={appState.currentUser.id}
          onClose={() => setShowUserProfile(false)}
        />
      )}
    </div>
  );
}
