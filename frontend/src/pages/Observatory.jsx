import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {
  MapPin, Compass, Thermometer, Wind, Search, Layers,
  Globe2, Shield, Eye, ArrowUpRight, Filter, RefreshCw
} from 'lucide-react';
import api from '../api/client';

// Custom SVG Icons for Leaflet markers
const createStationIcon = (type, isActive) => {
  const color = type === 'weather' ? '#F0B429' : '#168C91';
  const pulseClass = isActive ? 'animate-pulse' : '';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28">
      <circle cx="12" cy="12" r="10" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="2"/>
      <circle cx="12" cy="12" r="5" fill="${color}"/>
    </svg>
  `;
  return L.divIcon({
    className: 'custom-station-icon',
    html: svg,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
};

// Helper component to smoothly pan/zoom map
function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && zoom) {
      map.flyTo(center, zoom, { duration: 1.5 });
    }
  }, [center, zoom, map]);
  return null;
}

export default function Observatory() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [hemisphereFilter, setHemisphereFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedStation, setSelectedStation] = useState(null);
  const [basemap, setBasemap] = useState('ocean'); // 'ocean', 'dark', 'imagery'
  const [mapTarget, setMapTarget] = useState({ center: [20, 0], zoom: 2 });

  // Reliable Esri tile sources — 100% free, no API keys, zero 403 blocks
  const basemapLayers = {
    ocean: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
      refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri &mdash; Sources: GEBCO, NOAA, CHS, OSU, UNH, CSUMB, National Geographic, DeLorme, NAVTEQ, and Esri',
      label: 'Ocean Bathymetry'
    },
    dark: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
      label: 'Polar Dark Canvas'
    },
    imagery: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      refUrl: null,
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      label: 'Satellite Imagery'
    }
  };

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    let url = '/observatory/stations/';
    if (hemisphereFilter !== 'all') {
      url += `?hemisphere=${hemisphereFilter}`;
    }
    api.get(url)
      .then(res => {
        const payload = res.data?.features
          ? res.data.features.map((feature, index) => ({ id: feature.id ?? index, ...feature.properties, latitude: feature.geometry?.coordinates?.[1], longitude: feature.geometry?.coordinates?.[0] }))
          : (Array.isArray(res.data) ? res.data : res.data?.results ?? []);
        setStations(payload.filter(s => Number.isFinite(Number(s.latitude)) && Number.isFinite(Number(s.longitude))));
      })
      .catch(() => { setStations([]); setLoadError('Station locations could not be loaded. Check your connection and try again.'); })
      .finally(() => setLoading(false));
  }, [hemisphereFilter]);

  const filteredStations = stations.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.operator_country.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.scientific_focus.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || s.station_type === typeFilter;
    return Number.isFinite(Number(s.latitude)) && Number.isFinite(Number(s.longitude)) && matchesSearch && matchesType;
  });

  const jumpToArctic = () => {
    setHemisphereFilter('arctic');
    setMapTarget({ center: [78.9, 11.9], zoom: 4 }); // Svalbard focus
  };

  const jumpToAntarctic = () => {
    setHemisphereFilter('antarctic');
    setMapTarget({ center: [-75.0, 0.0], zoom: 3 }); // Antarctic continent
  };

  const resetGlobal = () => {
    setHemisphereFilter('all');
    setMapTarget({ center: [20, 0], zoom: 2 });
  };

  return (
    <div className="polar-map-shell relative w-full flex flex-col md:flex-row overflow-hidden bg-[#102A43]">
      {/* Sidebar Controls */}
      <div className="polar-map-sidebar w-full md:w-80 bg-white z-20 shadow-xl flex flex-col border-r border-[#D9E2EC]">
        {/* Header */}
        <div className="p-4 border-b border-[#D9E2EC] bg-[#F5F8FA]">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Compass className="text-[#168C91]" size={20} />
              <h1 className="text-base font-bold text-[#102A43]">Polar Observatory</h1>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-[#168C91]/10 text-[#168C91] font-semibold">
              {filteredStations.length} Active
            </span>
          </div>
          <p className="text-xs text-[#627D98]">Explore polar research locations</p>

          {/* Quick Pole Jumps */}
          <div className="grid grid-cols-3 gap-1.5 mt-3">
            <button
              onClick={jumpToArctic}
              className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer text-center ${
                hemisphereFilter === 'arctic'
                  ? 'bg-[#168C91] text-white'
                  : 'bg-white border border-[#D9E2EC] text-[#243B53] hover:bg-slate-100'
              }`}
            >
              Arctic (North)
            </button>
            <button
              onClick={jumpToAntarctic}
              className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer text-center ${
                hemisphereFilter === 'antarctic'
                  ? 'bg-[#168C91] text-white'
                  : 'bg-white border border-[#D9E2EC] text-[#243B53] hover:bg-slate-100'
              }`}
            >
              Antarctic (South)
            </button>
            <button
              onClick={resetGlobal}
              className="py-1.5 px-2 rounded-md text-xs font-semibold bg-white border border-[#D9E2EC] text-[#243B53] hover:bg-slate-100 cursor-pointer text-center"
            >
              Global View
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3 border-b border-[#D9E2EC] space-y-2 bg-white">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-2.5 text-[#627D98]" />
            <input
              type="text"
              placeholder="Search station, nation, focus..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#168C91]"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 flex gap-1">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-2 py-1 text-xs border border-[#D9E2EC] rounded bg-white text-[#243B53]"
              >
                <option value="all">All Facility Types</option>
                <option value="research">Permanent Stations</option>
                <option value="weather">AWS & Weather Buoys</option>
                <option value="camp">Seasonal Field Camps</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <Layers size={14} className="text-[#627D98]" />
              <select
                value={basemap}
                onChange={(e) => setBasemap(e.target.value)}
                className="px-2 py-1 text-xs border border-[#D9E2EC] rounded bg-white text-[#243B53]"
              >
                <option value="ocean">Ocean Map</option>
                <option value="dark">Dark Canvas</option>
                <option value="imagery">Satellite</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stations List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loading ? (
            <div className="text-center py-8 text-xs text-[#627D98]">Loading spatial coordinates...</div>
          ) : loadError ? (
            <div role="alert" className="text-center py-8 px-3 text-xs text-rose-700">{loadError}</div>
          ) : filteredStations.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#627D98]">No stations found matching filters.</div>
          ) : (
            filteredStations.map(station => (
              <div
                key={station.id}
                onClick={() => {
                  setSelectedStation(station);
                  setMapTarget({ center: [station.latitude, station.longitude], zoom: 6 });
                }}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                  selectedStation?.id === station.id
                    ? 'border-[#168C91] bg-[#B9E6F2]/15 shadow-sm'
                    : 'border-[#D9E2EC] hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-xs text-[#102A43] leading-snug">{station.name}</h4>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-[#627D98] whitespace-nowrap">
                    {station.operator_country}
                  </span>
                </div>
                <div className="text-[11px] text-[#627D98] mt-1 line-clamp-1">{station.scientific_focus}</div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px] font-mono text-[#627D98]">
                  <span>{station.latitude.toFixed(2)}°, {station.longitude.toFixed(2)}°</span>
                  {station.current_temp_c !== null && (
                    <span className="font-semibold text-[#168C91]">{station.current_temp_c}°C</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Selected Station Detail Footer Card */}
        {selectedStation && (
          <div className="p-4 bg-[#102A43] text-white border-t border-[#168C91]/30">
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#B9E6F2]">
                  {selectedStation.type_display}
                </span>
                <h3 className="text-sm font-bold text-white leading-tight">{selectedStation.name}</h3>
              </div>
              <button
                onClick={() => setSelectedStation(null)}
                className="text-white/60 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-white/80 line-clamp-2 mb-3 leading-relaxed">
              {selectedStation.description}
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-white/10 p-2 rounded">
              <div>
                <span className="text-white/60 block text-[9px] uppercase">Elevation</span>
                {selectedStation.elevation_m ? `${selectedStation.elevation_m}m` : 'Sea level'}
              </div>
              <div>
                <span className="text-white/60 block text-[9px] uppercase">Telemetry</span>
                {selectedStation.current_temp_c !== null ? `${selectedStation.current_temp_c}°C` : 'Telemetry offline'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Leaflet Map Container */}
      <div className="polar-map-canvas flex-1 w-full relative">
        <MapContainer
          center={mapTarget.center}
          zoom={mapTarget.zoom}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <MapController center={mapTarget.center} zoom={mapTarget.zoom} />

          {/* Primary Base Layer (No 403 blocks) */}
          <TileLayer
            attribution={basemapLayers[basemap].attribution}
            url={basemapLayers[basemap].url}
            maxZoom={18}
          />

          {/* Reference Layer (Labels & Boundaries) if available */}
          {basemapLayers[basemap].refUrl && (
            <TileLayer
              url={basemapLayers[basemap].refUrl}
              maxZoom={18}
            />
          )}

          {/* Markers */}
          {filteredStations.map(station => (
            <Marker
              key={station.id}
              position={[station.latitude, station.longitude]}
              icon={createStationIcon(station.station_type, selectedStation?.id === station.id)}
              eventHandlers={{
                click: () => setSelectedStation(station)
              }}
            >
              <Popup className="custom-polar-popup">
                <div className="p-2 max-w-xs text-[#243B53]">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] uppercase font-bold text-[#168C91]">{station.type_display}</span>
                    <span className="text-[10px] font-mono text-[#627D98]">{station.operator_country}</span>
                  </div>
                  <h3 className="font-bold text-sm text-[#102A43] mb-1 leading-snug">{station.name}</h3>
                  <p className="text-xs text-[#627D98] mb-2 leading-relaxed">{station.description}</p>
                  <div className="text-[11px] font-mono bg-slate-50 p-1.5 rounded border border-[#D9E2EC] flex justify-between">
                    <span>Focus: {station.scientific_focus}</span>
                    {station.current_temp_c !== null && <span className="font-bold text-[#168C91]">{station.current_temp_c}°C</span>}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
