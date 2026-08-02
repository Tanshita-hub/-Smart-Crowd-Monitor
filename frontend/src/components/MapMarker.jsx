import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';

const getMarkerColor = (status) => {
  if (status === 'DANGER') return '#ef4444';
  if (status === 'HIGH') return '#f97316';
  if (status === 'MEDIUM') return '#facc15';
  return '#4ade80';
};

const MapMarker = ({ item }) => {
  const color = getMarkerColor(item.status);
  const icon = L.divIcon({
    html: `<div style="background:${color}; width:${item.status === 'DANGER' ? 18 : 12}px; height:${item.status === 'DANGER' ? 18 : 12}px; border-radius:50%; box-shadow:0 0 0 6px rgba(255,255,255,0.18); animation:${item.status === 'DANGER' ? 'pulse 1s infinite' : 'none'};"></div>`,
    className: '',
    iconSize: [16, 16]
  });

  return (
    <Marker position={[item.latitude, item.longitude]} icon={icon}>
      <Popup>
        <div>
          <strong>{item.name}</strong><br />
          Visitors: {item.currentVisitors || item.visitors}<br />
          Capacity: {item.capacity}<br />
          Density: {item.density}%<br />
          Risk: {item.riskLevel}<br />
          Last Updated: {new Date(item.lastUpdated).toLocaleTimeString()}
        </div>
      </Popup>
    </Marker>
  );
};

export default MapMarker;