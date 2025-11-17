import { Home, Briefcase, Users, User, Heart, TrendingUp, HelpCircle } from "lucide-react";

interface BottomNavigationProps {
  activeTab: 'home' | 'projects' | 'partners' | 'favorites' | 'activity' | 'profile' | 'help';
  onTabChange: (tab: 'home' | 'projects' | 'partners' | 'favorites' | 'activity' | 'profile' | 'help') => void;
  userType?: string;
}

export default function BottomNavigation({ activeTab, onTabChange, userType }: BottomNavigationProps) {
  const allTabs = [
    { id: 'home' as const, icon: Home, label: 'Inicio' },
    { id: 'projects' as const, icon: Briefcase, label: 'Proyectos' },
    { id: 'partners' as const, icon: Users, label: 'Socios' },
    { id: 'favorites' as const, icon: Heart, label: 'Favoritos' },
    { id: 'activity' as const, icon: TrendingUp, label: 'Actividad' },
    { id: 'help' as const, icon: HelpCircle, label: 'Ayuda' },
    { id: 'profile' as const, icon: User, label: 'Perfil' },
  ];

  // Filter out projects tab for employer users
  const tabs = userType === 'employer' 
    ? allTabs.filter(tab => tab.id !== 'projects')
    : allTabs;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-around items-center py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                data-testid={`tab-${tab.id}`}
                className={`flex flex-col items-center justify-center py-2 px-4 rounded-lg transition-all ${
                  isActive
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <Icon className={`w-6 h-6 mb-1 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
