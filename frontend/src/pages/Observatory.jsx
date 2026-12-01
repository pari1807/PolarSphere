import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Compass, Search, Layers } from 'lucide-react';
import api from '../api/client';

const createStationIcon = (type) => {
  const color = type === 'weather' ? '#F0B429' : '#38BDF8';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28">
      <circle cx="12" cy="12" r="10" fill="${color}" fill-opacity="0.28" stroke="${color}" stroke-width="2"/>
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
  const [searchQuery, setSearchQuery] = useState('');
  const [hemisphereFilter, setHemisphereFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedStation, setSelectedStation] = useState(null);
  const [basemap, setBasemap] = useState('dark');
  const [mapTarget, setMapTarget] = useState({ center: [20, 0], zoom: 2 });

  const basemapLayers = {
    dark: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri',
    },
    ocean: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
      refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri, GEBCO, NOAA',
    },
    imagery: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      refUrl: null,
      attribution: 'Tiles &copy; Esri',
    },
  };

  useEffect(() => {
    setLoading(true);
    let url = '/observatory/stations/';
    if (hemisphereFilter !== 'all') url += `?hemisphere=${hemisphereFilter}`;
    api.get(url)
      .then(res => setStations(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [hemisphereFilter]);

  const filteredStations = stations.filter(s => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.operator_country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.scientific_focus.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || s.station_type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="relative w-full h-[calc(100vh-64px)] flex flex-col md:flex-row overflow-hidden bg-[#07131F]">
      {/* Dark Mission Control Sidebar */}
      <div className="w-full md:w-96 bg-[#0B1C2D] z-20 shadow-2xl flex flex-col h-1/2 md:h-full border-r border-white/10">
        <div className="p-4 border-b border-white/10 bg-[#07131F]/60">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Compass className="text-cyan-400" size={20} />
              <h1 className="text-base font-bold text-white">Polar Observatory</h1>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-cyan-500/15 text-cyan-300 font-semibold">
              {filteredStations.length} Active
            </span>
          </div>
          <p className="text-xs text-slate-400">Real-time spatial geodata & field scientific stations</p>

          <div className="grid grid-cols-3 gap-1.5 mt-3">
            <button
              onClick={() => { setHemisphereFilter('arctic'); setMapTarget({ center: [78.9, 11.9], zoom: 4 }); }}
              className={`py-1.5 px-2 rounded-md text-xs font-semibold cursor-pointer ${
                hemisphereFilter === 'arctic' ? 'bg-[#168C91] text-white' : 'bg-[#07131F] border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              Arctic
            </button>
            <button
              onClick={() => { setHemisphereFilter('antarctic'); setMapTarget({ center: [-75.0, 0.0], zoom: 3 }); }}
              className={`py-1.5 px-2 rounded-md text-xs font-semibold cursor-pointer ${
                hemisphereFilter === 'antarctic' ? 'bg-[#168C91] text-white' : 'bg-[#07131F] border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              Antarctic
            </button>
            <button
              onClick={() => { setHemisphereFilter('all'); setMapTarget({ center: [20, 0], zoom: 2 }); }}
              className="py-1.5 px-2 rounded-md text-xs font-semibold bg-[#07131F] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
            >
              Global
            </button>
          </div>
        </div>

        <div className="p-3 border-b border-white/10 space-y-2">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search station, nation, focus..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#07131F] border border-white/15 rounded-lg text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="flex-1 px-2 py-1 text-xs bg-[#07131F] border border-white/15 rounded text-slate-200"
            >
              <option value="all">All Facility Types</option>
              <option value="research">Permanent Stations</option>
              <option value="weather">AWS & Weather Buoys</option>
              <option value="camp">Seasonal Field Camps</option>
            </select>

            <div className="flex items-center gap-1">
              <Layers size={14} className="text-slate-400" />
              <select
                value={basemap}
                onChange={(e) => setBasemap(e.target.value)}
                className="px-2 py-1 text-xs bg-[#07131F] border border-white/15 rounded text-slate-200"
              >
                <option value="dark">Dark Canvas</option>
                <option value="ocean">Ocean Map</option>
                <option value="imagery">Satellite</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loading ? (
            <div className="text-center py-8 text-xs text-slate-400">Loading spatial coordinates...</div>
          ) : filteredStations.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">No stations found matching filters.</div>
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
                    ? 'border-cyan-400/60 bg-cyan-500/10'
                    : 'border-white/10 bg-[#07131F]/60 hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-xs text-white leading-snug">{station.name}</h4>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-slate-300 whitespace-nowrap">
                    {station.operator_country}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">{station.scientific_focus}</div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[10px] font-mono text-slate-400">
                  <span>{station.latitude.toFixed(2)}°, {station.longitude.toFixed(2)}°</span>
                  {station.current_temp_c !== null && (
                    <span className="font-semibold text-cyan-300">{station.current_temp_c}°C</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {selectedStation && (
          <div className="p-4 bg-[#07131F] text-white border-t border-cyan-500/30">
            <div className="flex justify-between items-start mb-1.5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300">{selectedStation.type_display}</span>
                <h3 className="text-sm font-bold text-white leading-tight">{selectedStation.name}</h3>
              </div>
              <button onClick={() => setSelectedStation(null)} className="text-slate-400 hover:text-white text-xs cursor-pointer">✕</button>
            </div>
            <p className="text-xs text-slate-300 line-clamp-2 mb-2.5">{selectedStation.description}</p>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-[#0B1C2D] p-2 rounded border border-white/10">
              <div><span className="text-slate-400 block text-[9px] uppercase">Elevation</span>{selectedStation.elevation_m ? `${selectedStation.elevation_m}m` : 'Sea level'}</div>
              <div><span className="text-slate-400 block text-[9px] uppercase">Telemetry</span>{selectedStation.current_temp_c !== null ? `${selectedStation.current_temp_c}°C` : 'Offline'}</div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 h-full w-full relative">
        <MapContainer center={mapTarget.center} zoom={mapTarget.zoom} scrollWheelZoom={true} className="h-full w-full">
          <MapController center={mapTarget.center} zoom={mapTarget.zoom} />
          <TileLayer attribution={basemapLayers[basemap].attribution} url={basemapLayers[basemap].url} maxZoom={18} />
          {basemapLayers[basemap].refUrl && <TileLayer url={basemapLayers[basemap].refUrl} maxZoom={18} />}

          {filteredStations.map(station => (
            <Marker
              key={station.id}
              position={[station.latitude, station.longitude]}
              icon={createStationIcon(station.station_type)}
              eventHandlers={{ click: () => setSelectedStation(station) }}
            >
              <Popup>
                <div className="p-1 max-w-xs">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono uppercase font-bold text-cyan-300">{station.type_display}</span>
                    <span className="text-[10px] font-mono text-slate-400">{station.operator_country}</span>
                  </div>
                  <h3 className="font-bold text-sm text-white mb-1">{station.name}</h3>
                  <p className="text-xs text-slate-300 mb-2">{station.description}</p>
                  <div className="text-[11px] font-mono bg-[#07131F] p-1.5 rounded border border-white/10 flex justify-between">
                    <span className="text-slate-300">{station.scientific_focus}</span>
                    {station.current_temp_c !== null && <span className="font-bold text-cyan-300 ml-2">{station.current_temp_c}°C</span>}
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
