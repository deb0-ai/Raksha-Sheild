/**
 * ResourceDeployment.tsx — GIS police station deployment
 * Overlays Cyber Cells, stations, and patrols on India Map.
 */
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import DashboardLayout from "@/components/layout/DashboardLayout";
import RiskLegend from "@/components/gis/RiskLegend";
import { Landmark, Shield, Users } from "lucide-react";

// India Center
const INDIA_CENTER: [number, number] = [20.5937, 78.9629];

// Mock cyber cell coordinates
const MOCK_RESOURCES = [
  { id: "r1", name: "Maharashtra Head Cyber Cell", coords: [18.9268, 72.8327] as [number, number], officers: 142, teams: 4 },
  { id: "r2", name: "Delhi central Cyber Cell", coords: [28.6250, 77.2200] as [number, number], officers: 120, teams: 3 },
  { id: "r3", name: "Karnataka Head Cyber Cell", coords: [12.9800, 77.5900] as [number, number], officers: 98, teams: 2 },
];

const ResourceDeployment = () => {
  return (
    <DashboardLayout
      title="GIS Resources"
      breadcrumbs={[{ label: "Geospatial Center" }, { label: "Resource Deployments" }]}
      hideFloatingAI
    >
      <div className="relative w-full h-[calc(100vh-64px-50px)] overflow-hidden">
        {/* Risk Legend */}
        <RiskLegend />

        <MapContainer center={INDIA_CENTER} zoom={5} className="w-full h-full z-0 bg-[#081120]" zoomControl={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {MOCK_RESOURCES.map(res => (
            <Marker key={res.id} position={res.coords}>
              <Popup className="text-xs">
                <div className="space-y-1 font-mono p-1">
                  <p className="text-white font-bold leading-none">{res.name}</p>
                  <p className="text-slate-400 font-semibold flex items-center gap-1"><Users size={10} /> Officers: {res.officers}</p>
                  <p className="text-accent-cyan font-bold">Rapid Teams: {res.teams}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </DashboardLayout>
  );
};

export default ResourceDeployment;
