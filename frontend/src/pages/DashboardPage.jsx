import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js';
import { FaMapMarkedAlt, FaUsers, FaExclamationTriangle, FaChartLine, FaBell, FaShieldAlt } from 'react-icons/fa';
import 'leaflet/dist/leaflet.css';
import MapMarker from '../components/MapMarker';
import EmergencyModal from '../components/EmergencyModal';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const DashboardPage = () => {
  const [payload, setPayload] = useState({ locations: [], alerts: [], history: [], activityLog: [], systemStatus: {} });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [alarmOn, setAlarmOn] = useState(true);
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [lastAlertTime, setLastAlertTime] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('/api/live-crowd');
        const nextPayload = res.data || { locations: [], alerts: [], history: [], activityLog: [], systemStatus: {} };
        setPayload(nextPayload);
        
        // Only show modal if there's a DANGER alert AND 30+ seconds have passed since last modal
        if (alarmOn && nextPayload.alerts?.length && nextPayload.alerts[0]?.type === 'DANGER') {
          const now = Date.now();
          if (now - lastAlertTime > 30000) {
            setShowModal(true);
            setLastAlertTime(now);
            audioRef.current?.play().catch(() => {});
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, [alarmOn, lastAlertTime]);

  const filteredLocations = useMemo(() => {
    const text = search.toLowerCase();
    return (payload.locations || []).filter((item) => {
      return [item.name, item.category, item.riskLevel, item.status].some((value) => (value || '').toString().toLowerCase().includes(text));
    });
  }, [payload.locations, search]);

  const summary = useMemo(() => {
    const locations = payload.locations || [];
    const totalVisitors = locations.reduce((sum, item) => sum + (item.currentVisitors || item.visitors || 0), 0);
    const avgDensity = locations.length ? Math.round(totalVisitors / locations.length) : 0;
    const dangerCount = locations.filter((item) => item.status === 'DANGER').length;
    const peak = locations.reduce((max, item) => ((item.currentVisitors || item.visitors || 0) > (max.currentVisitors || max.visitors || 0) ? item : max), { currentVisitors: 0, name: 'N/A' });
    return {
      totalLocations: locations.length,
      currentVisitors: totalVisitors,
      avgDensity,
      dangerCount,
      peakCrowd: peak.currentVisitors || peak.visitors || 0,
      peakLocation: peak.name || 'N/A'
    };
  }, [payload.locations]);

  const chartData = useMemo(() => ({
    labels: (payload.history || []).slice(-12).map((item) => new Date(item.time).toLocaleTimeString()),
    datasets: [{
      label: 'Visitors',
      data: (payload.history || []).slice(-12).map((item) => item.visitors),
      borderColor: '#60a5fa',
      backgroundColor: 'rgba(96,165,250,0.2)',
      tension: 0.35
    }]
  }), [payload.history]);

  const dangerZones = useMemo(() => {
    return (payload.locations || []).filter((item) => item.status === 'DANGER').sort((a, b) => (b.currentVisitors || b.visitors) - (a.currentVisitors || a.visitors));
  }, [payload.locations]);

  const topCrowded = useMemo(() => {
    return [...(payload.locations || [])].sort((a, b) => (b.currentVisitors || b.visitors) - (a.currentVisitors || a.visitors)).slice(0, 10);
  }, [payload.locations]);

  if (loading) {
    return <div className="card">Loading smart city surveillance feed...</div>;
  }

  return (
    <div className="grid">
      {showModal ? <EmergencyModal alerts={(payload.alerts || []).slice(0, 3)} onClose={() => setShowModal(false)} /> : null}
      <audio ref={audioRef} src="/sounds/alarm.mp3" />
      <div className="cards">
        <div className="card">
          <div className="row"><FaMapMarkedAlt /><span className="badge">LIVE</span></div>
          <h3>{summary.totalLocations}</h3>
          <p className="small">Monitored locations</p>
        </div>
        <div className="card">
          <div className="row"><FaUsers /><span className="badge">Realtime</span></div>
          <h3>{summary.currentVisitors}</h3>
          <p className="small">Current visitors</p>
        </div>
        <div className="card">
          <div className="row"><FaChartLine /><span className="badge">Avg</span></div>
          <h3>{summary.avgDensity}</h3>
          <p className="small">Average crowd density</p>
        </div>
        <div className="card">
          <div className="row"><FaExclamationTriangle /><span className="badge">DANGER</span></div>
          <h3>{summary.dangerCount}</h3>
          <p className="small">Danger zones</p>
        </div>
      </div>

      <div className="cards">
        <div className="card">
          <h3>System Status</h3>
          <p className="small">🟢 ONLINE • Last Updated {new Date(payload.systemStatus?.lastUpdated).toLocaleTimeString()} • Server Connected</p>
          <p className="small">Simulation Running • Weather {payload.systemStatus?.weather} • Event {payload.systemStatus?.event}</p>
        </div>
        <div className="card">
          <h3>Search & Controls</h3>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by location, risk, category" />
          <div className="row" style={{ marginTop: 10 }}>
            <button onClick={() => setShowHeatmap(!showHeatmap)}>{showHeatmap ? 'Markers' : 'Heatmap'}</button>
            <button onClick={() => setAlarmOn(!alarmOn)}>{alarmOn ? 'Alarm ON' : 'Alarm OFF'}</button>
            <button onClick={() => setNotificationsOn(!notificationsOn)}>{notificationsOn ? 'Notify ON' : 'Notify OFF'}</button>
          </div>
        </div>
      </div>

      <div className="cards">
        <div className="card map-card">
          <h3>Live Crowd Map</h3>
          <MapContainer center={[28.6139, 77.2090]} zoom={12} scrollWheelZoom>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
            <MarkerClusterGroup>
              {filteredLocations.map((item) => (
                <MapMarker key={item.id} item={item} />
              ))}
            </MarkerClusterGroup>
          </MapContainer>
        </div>
        <div className="card chart-card">
          <h3>Live Visitors Trend</h3>
          <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
      </div>

      <div className="cards">
        <div className="card">
          <h3>Danger Zones</h3>
          {dangerZones.map((item) => (
            <div key={item.id} className="row" style={{ marginBottom: 8 }}>
              <span>{item.name}</span>
              <span className="status-danger">{item.currentVisitors}/{item.capacity}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Top Crowded Locations</h3>
          {topCrowded.map((item, index) => (
            <div key={item.id} className="row" style={{ marginBottom: 8 }}>
              <span>{index + 1}. {item.name}</span>
              <span className="status-high">{item.currentVisitors}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="cards">
        <div className="card">
          <h3>Live Alerts</h3>
          {(payload.alerts || []).slice(0, 6).map((item) => (
            <div key={item.id} className="row" style={{ marginBottom: 8 }}>
              <span>{item.message}</span>
              <span className="badge">{item.type}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Activity Log</h3>
          {(payload.activityLog || []).slice(0, 8).map((item) => (
            <div key={item.id} className="small" style={{ marginBottom: 8 }}>{item.text}</div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;