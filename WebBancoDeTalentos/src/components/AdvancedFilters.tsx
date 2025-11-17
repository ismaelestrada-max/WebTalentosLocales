import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X } from "lucide-react";

interface AdvancedFiltersProps {
  onFilterChange: (filters: any) => void;
}

export default function AdvancedFilters({ onFilterChange }: AdvancedFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    profession: "",
    minRating: 0,
    availability: "",
    maxPrice: 100,
  });

  const professions = [
    "Todos",
    "Carpintero",
    "Electricista",
    "Plomera",
    "Albañil",
    "Herrero",
    "Pintor",
    "Mecánico",
    "Jardinero",
  ];

  const availabilityOptions = [
    { value: "all", label: "Todos" },
    { value: "available", label: "Disponible" },
    { value: "busy", label: "Ocupado" },
  ];

  const handleApplyFilters = () => {
    onFilterChange(filters);
    setIsOpen(false);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      search: "",
      profession: "",
      minRating: 0,
      availability: "",
      maxPrice: 100,
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        data-testid="button-advanced-filters"
      >
        <SlidersHorizontal className="w-4 h-4 mr-2" />
        Filtros Avanzados
      </Button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <Card className="absolute right-0 top-12 w-96 z-50 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-lg" data-testid="text-filters-title">
                Filtros Avanzados
              </CardTitle>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsOpen(false)}
                data-testid="button-close-filters"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="search">Buscar</Label>
                <Input
                  id="search"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Nombre o palabra clave..."
                  data-testid="input-filter-search"
                />
              </div>

              <div>
                <Label htmlFor="profession">Profesión</Label>
                <Select
                  value={filters.profession}
                  onValueChange={(value) => setFilters({ ...filters, profession: value === "Todos" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-filter-profession">
                    <SelectValue placeholder="Selecciona profesión" />
                  </SelectTrigger>
                  <SelectContent>
                    {professions.map((prof) => (
                      <SelectItem key={prof} value={prof}>
                        {prof}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Calificación Mínima: {filters.minRating.toFixed(1)} ⭐</Label>
                <Slider
                  value={[filters.minRating]}
                  onValueChange={([value]) => setFilters({ ...filters, minRating: value })}
                  max={5}
                  step={0.5}
                  className="mt-2"
                  data-testid="slider-min-rating"
                />
              </div>

              <div>
                <Label htmlFor="availability">Disponibilidad</Label>
                <Select
                  value={filters.availability}
                  onValueChange={(value) => setFilters({ ...filters, availability: value === "all" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-filter-availability">
                    <SelectValue placeholder="Selecciona disponibilidad" />
                  </SelectTrigger>
                  <SelectContent>
                    {availabilityOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Precio Máximo por Hora: S/{filters.maxPrice}</Label>
                <Slider
                  value={[filters.maxPrice]}
                  onValueChange={([value]) => setFilters({ ...filters, maxPrice: value })}
                  max={200}
                  step={10}
                  className="mt-2"
                  data-testid="slider-max-price"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleApplyFilters}
                  className="flex-1"
                  data-testid="button-apply-filters"
                >
                  Aplicar Filtros
                </Button>
                <Button
                  variant="outline"
                  onClick={handleClearFilters}
                  data-testid="button-clear-filters"
                >
                  Limpiar
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
