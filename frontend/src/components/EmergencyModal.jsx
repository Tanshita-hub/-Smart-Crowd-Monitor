import React from 'react';

const EmergencyModal = ({ alerts, onClose }) => {
  if (!alerts?.length) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: '#111827', color: 'white', borderRadius: 16, padding: 24, width: 'min(640px, 90vw)', boxShadow: '0 12px 40px rgba(0,0,0,0.35)' }}>
        <h2 style={{ marginTop: 0 }}>🚨 EMERGENCY CROWD ALERT</h2>
        <p>The following locations have exceeded safe capacity.</p>
        {alerts.map((alert) => (
          <div key={alert.id} style={{ marginBottom: 10, padding: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 10 }}>
            <strong>{alert.location}</strong><br />
            Visitors: {alert.currentVisitors} • Capacity: {alert.capacity} • Density: {Math.round((alert.currentVisitors / alert.capacity) * 100)}% • Time: {new Date(alert.time).toLocaleTimeString()}
          </div>
        ))}
        <button onClick={onClose} style={{ marginTop: 12 }}>Acknowledge</button>
      </div>
    </div>
  );
};

export default EmergencyModal;