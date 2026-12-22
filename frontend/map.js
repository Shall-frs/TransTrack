import { USER_LOCATION, getAllStops, getBusPosition } from './data.js';
import { state, escapeHtml } from './state.js';

let map = null;
let corridorLayers = new Map();
let stopMarkers = new Map();
let busMarkers = new Map();
let userMarker = null;
let onSelectStopCb = null;
let onSelectBusCb = null;
let onSelectCorridorCb = null;

function resolveBusCoords(bus) {
  if (
    bus.isLiveGps &&
    Number.isFinite(Number(bus.lat)) &&
    Number.isFinite(Number(bus.lng))
  ) {
    return { lat: Number(bus.lat), lng: Number(bus.lng) };
  }
  return getBusPosition(bus, state.corridors);
}

export function initMap({ onSelectStop, onSelectBus, onSelectCorridor }) {
  onSelectStopCb = onSelectStop;
  onSelectBusCb = onSelectBus;
  onSelectCorridorCb = onSelectCorridor;

  const mapEl = document.getElementById('transit-map');
  if (!mapEl || typeof L === 'undefined') return;

  map = L.map('transit-map', {
    center: [-6.925, 107.668],
    zoom: 12,
    zoomControl: false,
  });

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  L.control.zoom({ position: 'bottomright' }).addTo(map);

  userMarker = L.marker([USER_LOCATION.lat, USER_LOCATION.lng], {
    icon: L.divIcon({
      className: '',
      html: '<div class="user-marker-icon" title="Lokasi Anda: Cibiru, Bandung"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    }),
  })
    .addTo(map)
    .bindPopup('<strong>Lokasi Anda</strong><br/>Cibiru, Bandung');

  renderMapCorridorsAndStops();
  renderMapBuses();
}

export function invalidateMapSize() {
  if (map) {
    setTimeout(() => map.invalidateSize(), 60);
  }
}

export function renderMapCorridorsAndStops() {
  if (!map) return;

  corridorLayers.forEach((layer) => map.removeLayer(layer));
  corridorLayers.clear();
  stopMarkers.forEach((m) => map.removeLayer(m));
  stopMarkers.clear();

  const activeFilter = state.mapFilterCorridor;
  const focusedCorridor = state.selectedCorridorId;

  for (const corridor of state.corridors) {
    const isVisible = activeFilter === 'ALL' || activeFilter === corridor.id;
    if (!isVisible) continue;

    const isFocused = !focusedCorridor || focusedCorridor === corridor.id;
    const latlngs = corridor.stops.map((s) => [s.lat, s.lng]);

    if (latlngs.length >= 2) {
      const polyline = L.polyline(latlngs, {
        color: corridor.color,
        weight: focusedCorridor === corridor.id ? 6 : 4,
        opacity: isFocused ? 0.92 : 0.28,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);

      polyline.on('click', () => {
        if (onSelectCorridorCb) onSelectCorridorCb(corridor.id);
      });

      corridorLayers.set(corridor.id, polyline);
    }

    corridor.stops.forEach((stop, idx) => {
      const isSelected = state.selectedHalteId === stop.id || state.expandedStopId === stop.id;
      const marker = L.marker([stop.lat, stop.lng], {
        icon: L.divIcon({
          className: '',
          html: `<div class="halte-marker-icon ${isSelected ? 'selected' : ''}" style="border-color:${isSelected ? '#fff' : corridor.color};${isSelected ? `background:${corridor.color}` : ''}"></div>`,
          iconSize: isSelected ? [20, 20] : [14, 14],
          iconAnchor: isSelected ? [10, 10] : [7, 7],
        }),
        zIndexOffset: isSelected ? 500 : 100,
      }).addTo(map);

      marker.bindTooltip(
        `<strong>${escapeHtml(stop.name)}</strong><br/><span style="color:#5B6776">${escapeHtml(corridor.code)} • Halte ${idx + 1}/${corridor.stops.length}</span>`,
        { direction: 'top', offset: [0, -8] }
      );

      marker.on('click', () => {
        if (onSelectStopCb) onSelectStopCb(stop.id, corridor.id);
      });

      stopMarkers.set(stop.id, marker);
    });
  }
}

export function renderMapBuses() {
  if (!map) return;

  const activeBuses = state.fleet.filter((b) => b.status === 'Aktif');
  const countEl = document.getElementById('live-bus-count');
  if (countEl) countEl.textContent = String(activeBuses.length);

  if (!state.showLiveBuses) {
    busMarkers.forEach((m) => map.removeLayer(m));
    busMarkers.clear();
    return;
  }

  const activeIds = new Set();

  for (const bus of activeBuses) {
    if (state.mapFilterCorridor !== 'ALL' && bus.corridorId !== state.mapFilterCorridor) {
      if (busMarkers.has(bus.id)) {
        map.removeLayer(busMarkers.get(bus.id));
        busMarkers.delete(bus.id);
      }
      continue;
    }

    activeIds.add(bus.id);
    const corridor = state.corridors.find((c) => c.id === bus.corridorId);
    const color = corridor ? corridor.color : '#0056A3';
    const pos = resolveBusCoords(bus);
    const tooltipHtml = `<strong>${escapeHtml(bus.code)} (${escapeHtml(corridor ? corridor.code : bus.badge)})</strong><br/>${escapeHtml(bus.routeName)}<br/>${bus.isLiveGps ? 'GPS Live' : 'Simulasi'} • ETA ${bus.etaMin} mnt • ${escapeHtml(bus.occupancy)}`;

    if (busMarkers.has(bus.id)) {
      const existing = busMarkers.get(bus.id);
      existing.setLatLng([pos.lat, pos.lng]);
      existing.setTooltipContent(tooltipHtml);
    } else {
      const marker = L.marker([pos.lat, pos.lng], {
        icon: L.divIcon({
          className: '',
          html: `<div class="bus-marker-icon" style="background:${color}">🚌 ${escapeHtml(bus.code)}</div>`,
          iconSize: [0, 0],
        }),
        zIndexOffset: 900,
      }).addTo(map);

      marker.bindTooltip(tooltipHtml, { direction: 'top', offset: [0, -14] });
      marker.on('click', () => {
        if (onSelectBusCb) onSelectBusCb(bus.id);
      });

      busMarkers.set(bus.id, marker);
    }
  }

  for (const [id, marker] of busMarkers.entries()) {
    if (!activeIds.has(id)) {
      map.removeLayer(marker);
      busMarkers.delete(id);
    }
  }
}

export function panToStop(stopId) {
  if (!map) return;
  const stop = getAllStops(state.corridors).find((s) => s.id === stopId);
  if (stop) {
    map.flyTo([stop.lat, stop.lng], 15, { duration: 0.7 });
  }
}

export function panToCorridor(corridorId) {
  if (!map) return;
  const corridor = state.corridors.find((c) => c.id === corridorId);
  if (corridor && corridor.stops.length > 0) {
    const bounds = L.latLngBounds(corridor.stops.map((s) => [s.lat, s.lng]));
    map.fitBounds(bounds, { padding: [55, 55], maxZoom: 14 });
  }
}

export function panToBus(fleetId) {
  if (!map) return;
  const bus = state.fleet.find((b) => b.id === fleetId);
  if (!bus) return;
  const pos = resolveBusCoords(bus);
  map.flyTo([pos.lat, pos.lng], 15, { duration: 0.7 });
}

export function centerOnUser() {
  if (!map) return;
  map.flyTo([USER_LOCATION.lat, USER_LOCATION.lng], 14, { duration: 0.7 });
}

export function fitAllCorridors() {
  if (!map) return;
  const allStops = getAllStops(state.corridors);
  if (allStops.length === 0) return;
  const bounds = L.latLngBounds(allStops.map((s) => [s.lat, s.lng]));
  map.fitBounds(bounds, { padding: [45, 45] });
}
