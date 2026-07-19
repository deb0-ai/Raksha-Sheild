/**
 * IncidentPlayback.tsx — Chronological threat replay console
 * Features PlaybackController overlaying the Leaflet maps.
 */
import DashboardLayout from "@/components/layout/DashboardLayout";
import PlaybackController from "@/components/gis/PlaybackController";
import RiskLegend from "@/components/gis/RiskLegend";
import { MapContainer, TileLayer } from "react-leaflet";

const INDIA_CENTER: [number, number] = [20.5937, 78.9629];

const IncidentPlayback = () => {
  return (
    <DashboardLayout
      title="GIS Replay"
      breadcrumbs={[{ label: "Geospatial Center" }, { label: "Incident Playback" }]}
      hideFloatingAI
    >
      <div className="relative w-full h-[calc(100vh-64px-50px)] overflow-hidden">
        {/* Legends */}
        <RiskLegend />

        <MapContainer center={INDIA_CENTER} zoom={5} className="w-full h-full z-0 bg-[#081120]" zoomControl={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
        </MapContainer>

        {/* Playback Overlay */}
        <PlaybackController />
      </div>
    </DashboardLayout>
  );
};

export default IncidentPlayback;
