export interface AppState {
  isLoading: boolean;
  showTerms: boolean;
  showUserTypeSelection: boolean;
  currentView: 'login' | 'register' | 'employerRegistration' | 'talentRegistration' | 'main';
  currentUser: { id: string; name: string; email: string; userType?: string; verificationStep?: string; dni?: string | null } | null;
  termsAccepted: boolean;
}

export interface TalentFilters {
  search: string;
  profession: string;
  experienceMin?: string;
  sortBy?: 'relevance' | 'rating' | 'experience';
}
