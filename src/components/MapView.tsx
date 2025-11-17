import { useEffect, useRef } from "react";
import { MapPin } from "lucide-react";
import { Talent } from "@shared/schema";

// Leaflet imports
declare global {
  interface Window {
    L: any;
  }
}

interface MapViewProps {
  talents: Talent[];
  onTalentClick: (talentId: string) => void;
}

export default function MapView({ talents, onTalentClick }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapRef.current) return;

    const loadLeaflet = async () => {
      if (!window.L) {
        // Load Leaflet CSS
        const cssLink = document.createElement('link');
        cssLink.rel = 'stylesheet';
        cssLink.href = 'https://unpkg.com/leaflet/dist/leaflet.css';
        document.head.appendChild(cssLink);

        // Load Leaflet JS
        await new Promise((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet/dist/leaflet.js';
          script.onload = resolve;
          document.head.appendChild(script);
        });
      }

      if (!mapInstance.current && window.L) {
        mapInstance.current = window.L.map(mapRef.current).setView([-12.2, -76.8], 10);
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(mapInstance.current);
      }
    };

    loadLeaflet();
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !window.L) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstance.current.removeLayer(marker);
    });
    markersRef.current = [];

    // Add new markers
    talents.forEach(talent => {
      const customIcon = window.L.divIcon({
        className: 'custom-marker',
        html: `<div class="map-marker"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const marker = window.L.marker([talent.lat, talent.lon], { icon: customIcon })
        .addTo(mapInstance.current);

      const popupContent = `
        <div class="p-2 min-w-[200px]">
          <div class="flex items-center space-x-3 mb-2">
            <img src="${talent.imagen}" alt="${talent.nombre}" class="w-12 h-12 rounded-full object-cover">
            <div>
              <h4 class="font-semibold text-sm">${talent.nombre}</h4>
              <p class="text-xs text-gray-600">${talent.oficio}</p>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-yellow-400 mr-1">
                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"></polygon>
              </svg>
              <span class="text-xs">${talent.rating || 0}</span>
            </div>
            <button onclick="window.handleTalentClick('${talent.id}')" 
                    class="bg-primary text-white px-2 py-1 rounded text-xs hover:bg-primary/90">
              Ver perfil
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      markersRef.current.push(marker);
    });

    // Make onTalentClick available globally for popup buttons
    (window as any).handleTalentClick = onTalentClick;
  }, [talents, onTalentClick]);

  return (
    <div className="bg-card rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground flex items-center">
          <MapPin className="mr-2 text-primary w-5 h-5" />
          Banco de Talentos
        </h3>
      </div>
      <div 
        ref={mapRef}
        data-testid="map-container"
        className="h-96 lg:h-[500px]"
      />
    </div>
  );
}
