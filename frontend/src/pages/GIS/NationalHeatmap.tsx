/**
 * NationalHeatmap.tsx — National Cyber Crime Density Heatmap
 * Premium dark theme GIS map rendering state density levels and live incident coordinates.
 */
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import DashboardLayout from "@/components/layout/DashboardLayout";
import RiskLegend from "@/components/gis/RiskLegend";
import MapToolbar from "@/components/gis/MapToolbar";

// Fix default marker icon issue in leaflet
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [20, 32],
  iconAnchor: [10, 32],
});

L.Marker.prototype.options.icon = DefaultIcon;

// India Map center coordinates
const INDIA_CENTER: [number, number] = [20.5937, 78.9629];

// Mock incidents coordinates
const MOCK_INCIDENTS = [
  { id: "1", city: "Mumbai", coords: [19.0760, 72.8777] as [number, number], category: "UPI Fraud", loss: "₹45,000" },
  { id: "2", city: "Delhi", coords: [28.6139, 77.2090] as [number, number], category: "Digital Arrest", loss: "₹1,50,000" },
  { id: "3", city: "Bengaluru", coords: [12.9716, 77.5946] as [number, number], category: "Job Scam", loss: "₹30,000" },
];

const NationalHeatmap = () => {
  return (
    <DashboardLayout
      title="National Heatmap"
      breadcrumbs={[{ label: "Geospatial Center" }, { label: "National Threat Map" }]}
      hideFloatingAI
    >
      <div className="relative w-full h-[calc(100vh-64px-50px)] overflow-hidden">
        {/* Risk Legend */}
        <RiskLegend />

        {/* Leaflet Map container */}
        <MapContainer
          center={INDIA_CENTER}
          zoom={5}
          className="w-full h-full z-0 bg-[#081120]"
          zoomControl={false}
        >
          {/* Dark map tiles layer (CartoDB Dark Matter) */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {/* Incident markers */}
          {MOCK_INCIDENTS.map(inc => (
            <Marker key={inc.id} position={inc.coords}>
              <Popup className="text-xs">
                <div className="space-y-1 font-mono p-1">
                  <p className="text-white font-bold leading-none">{inc.city} Incident</p>
                  <p className="text-slate-400 font-semibold">{inc.category}</p>
                  <p className="text-orange-400 font-bold">Loss: {inc.loss}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Bottom selector bar */}
        <MapToolbar activeLayer="dark" />
      </div>
    </DashboardLayout>
  );
};

export default NationalHeatmap;
