import { useState } from "react";
import { Search, Filter, X, ChevronDown, ChevronUp, Star, Award, TrendingUp } from "lucide-react";
import { TalentFilters } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface SearchFiltersProps {
  filters: TalentFilters;
  onFiltersChange: (filters: TalentFilters) => void;
}

export default function SearchFilters({ filters, onFiltersChange }: SearchFiltersProps) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const professions = [
    "Carpintero",
    "Plomero", 
    "Electricista",
    "Pintor",
    "Jardinero",
    "Mecánico",
    "Albañil",
    "Soldador",
    "Cerrajero",
    "Techador",
    "Vidriero",
    "Instalador de Aire Acondicionado"
  ];

  const experienceLevels = [
    { value: "", label: "Cualquier experiencia" },
    { value: "1", label: "Mínimo 1 año" },
    { value: "3", label: "Mínimo 3 años" },
    { value: "5", label: "Mínimo 5 años" },
    { value: "10", label: "Mínimo 10 años" }
  ];

  const sortOptions = [
    { value: "relevance", label: "Más relevantes", icon: TrendingUp },
    { value: "rating", label: "Mejor valorados", icon: Star },
    { value: "experience", label: "Más experiencia", icon: Award }
  ];

  const hasActiveFilters = filters.search || filters.profession || filters.experienceMin || (filters.sortBy && filters.sortBy !== 'relevance');

  const clearFilters = () => {
    onFiltersChange({
      search: '',
      profession: '',
      experienceMin: '',
      sortBy: 'relevance'
    });
  };

  return (
    <div className="bg-card rounded-xl shadow-sm p-6 mb-6 border border-border">
      {/* Main Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-muted-foreground w-5 h-5" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              data-testid="input-search"
              className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all bg-background"
              placeholder="Buscar por nombre, servicio o ubicación..."
            />
          </div>
        </div>
        <div className="flex gap-2">
          <select
            value={filters.profession}
            onChange={(e) => onFiltersChange({ ...filters, profession: e.target.value })}
            data-testid="select-profession-filter"
            className="px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all bg-background min-w-[180px]"
          >
            <option value="">Todas las profesiones</option>
            {professions.map(profession => (
              <option key={profession} value={profession}>{profession}</option>
            ))}
          </select>
          <Button
            variant="outline"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            data-testid="button-toggle-filters"
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            Filtros
            {showAdvancedFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <div className="pt-4 border-t border-border space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Experience Filter */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Experiencia Mínima
              </label>
              <select
                value={filters.experienceMin || ''}
                onChange={(e) => onFiltersChange({ ...filters, experienceMin: e.target.value })}
                data-testid="select-experience-filter"
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all bg-background"
              >
                {experienceLevels.map(level => (
                  <option key={level.value} value={level.value}>{level.label}</option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Ordenar Por
              </label>
              <select
                value={filters.sortBy || 'relevance'}
                onChange={(e) => onFiltersChange({ ...filters, sortBy: e.target.value as 'relevance' | 'rating' | 'experience' })}
                data-testid="select-sort-filter"
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all bg-background"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filters Summary & Clear */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-2">
              <div className="flex flex-wrap gap-2">
                {filters.search && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                    Búsqueda: {filters.search}
                  </span>
                )}
                {filters.profession && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                    {filters.profession}
                  </span>
                )}
                {filters.experienceMin && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                    {experienceLevels.find(l => l.value === filters.experienceMin)?.label}
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                data-testid="button-clear-filters"
                className="gap-1 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
                Limpiar filtros
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
