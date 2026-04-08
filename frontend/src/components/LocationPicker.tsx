'use client';
import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with Next.js
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  initialPos?: [number, number];
}

function LocationMarker({ onSelect, position }: { onSelect: (lat: number, lng: number) => void, position: [number, number] }) {
  const map = useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  useEffect(() => {
    map.locate();
  }, [map]);

  return position ? <Marker position={position}></Marker> : null;
}

export default function LocationPicker({ onLocationSelect, initialPos }: LocationPickerProps) {
  const [position, setPosition] = useState<[number, number]>(initialPos || [26.9124, 75.7873]); // Default to Jaipur coords as a placeholder

  const handleSelect = (lat: number, lng: number) => {
    setPosition([lat, lng]);
    onLocationSelect(lat, lng);
  };

  return (
    <div className="location-picker-container">
      <p className="mb-1 text-muted small">Click on the map to pin your exact delivery location</p>
      <div style={{ height: '300px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid #eee' }}>
        <MapContainer center={position} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker onSelect={handleSelect} position={position} />
        </MapContainer>
      </div>
      <div className="mt-1 flex-between items-center">
        <span className="small text-muted">Lat: {position[0].toFixed(6)}, Lng: {position[1].toFixed(6)}</span>
        <button type="button" onClick={() => {
             if (navigator.geolocation) {
                 navigator.geolocation.getCurrentPosition((pos) => {
                     handleSelect(pos.coords.latitude, pos.coords.longitude);
                 });
             }
        }} className="btn-outline btn-sm">Use My Current Location</button>
      </div>
    </div>
  );
}
