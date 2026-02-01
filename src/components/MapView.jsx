import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useProject } from '../contexts/ProjectContext';

// Fix for default marker icon in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to recenter map when places change
function ChangeView({ center }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, map.getZoom());
    }, [center]);
    return null;
}

const MapView = () => {
    const { currentProject } = useProject();
    const { places } = currentProject;

    // Default center (Seoul) or recenter to first place
    const defaultCenter = [37.5665, 126.9780];
    const center = places.length > 0 ? [places[0].lat, places[0].lng] : defaultCenter;

    return (
        <div style={{ height: 'var(--map-height)', width: '100%' }}>
            <MapContainer
                center={center}
                zoom={10}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {places.map((place) => {
                    const color = (currentProject.dayColors && currentProject.dayColors[place.day]) || '#3b82f6'; // default blue

                    // Helper to get short category name
                    let categoryText = place.category || '';
                    if (categoryText.includes('>')) {
                        categoryText = categoryText.split('>')[0].trim();
                    }
                    // Keep it short (max 2 chars)
                    categoryText = categoryText.substring(0, 2);

                    // Custom SVG Icon
                    const customIcon = L.divIcon({
                        className: 'custom-icon',
                        html: `<div style="
                            background-color: ${color};
                            width: 30px;
                            height: 30px;
                            border-radius: 50%;
                            border: 2px solid white;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                            font-weight: bold;
                            font-size: 10px;
                            white-space: nowrap;
                            overflow: hidden;
                        ">${categoryText}</div>`,
                        iconSize: [30, 30],
                        iconAnchor: [15, 15]
                    });

                    return (
                        <Marker key={place.id} position={[place.lat, place.lng]} icon={customIcon}>
                            <Popup>
                                <strong>{place.name}</strong><br />
                                {place.category}
                            </Popup>
                        </Marker>
                    );
                })}

                {places.length > 0 && <ChangeView center={center} />}
            </MapContainer>
        </div>
    );
};

export default MapView;
