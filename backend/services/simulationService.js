import { v4 as uuidv4 } from 'uuid';

const categories = [
  'Railway Station',
  'Bus Stand',
  'Shopping Mall',
  'Temple',
  'Hospital',
  'Beach',
  'Market',
  'Tourist Place',
  'College',
  'Cinema'
];

const seedLocations = [
  { name: 'Central Railway Station', latitude: 28.6139, longitude: 77.2090, capacity: 900, currentVisitors: 220, averageVisitors: 215, status: 'LOW', riskLevel: 'SAFE', category: 'Railway Station', lastUpdated: new Date().toISOString() },
  { name: 'Connaught Bus Stand', latitude: 28.6315, longitude: 77.2167, capacity: 700, currentVisitors: 180, averageVisitors: 170, status: 'MEDIUM', riskLevel: 'LOW', category: 'Bus Stand', lastUpdated: new Date().toISOString() },
  { name: 'Phoenix Mall', latitude: 28.5906, longitude: 77.3136, capacity: 1100, currentVisitors: 260, averageVisitors: 248, status: 'MEDIUM', riskLevel: 'LOW', category: 'Shopping Mall', lastUpdated: new Date().toISOString() },
  { name: 'Lotus Temple', latitude: 28.5548, longitude: 77.2588, capacity: 650, currentVisitors: 150, averageVisitors: 145, status: 'LOW', riskLevel: 'SAFE', category: 'Temple', lastUpdated: new Date().toISOString() },
  { name: 'City Hospital', latitude: 28.6264, longitude: 77.1994, capacity: 600, currentVisitors: 130, averageVisitors: 128, status: 'LOW', riskLevel: 'SAFE', category: 'Hospital', lastUpdated: new Date().toISOString() },
  { name: 'Marine Drive', latitude: 28.6129, longitude: 77.2295, capacity: 800, currentVisitors: 170, averageVisitors: 162, status: 'MEDIUM', riskLevel: 'LOW', category: 'Beach', lastUpdated: new Date().toISOString() },
  { name: 'Chandni Chowk Market', latitude: 28.6562, longitude: 77.2303, capacity: 850, currentVisitors: 240, averageVisitors: 233, status: 'MEDIUM', riskLevel: 'LOW', category: 'Market', lastUpdated: new Date().toISOString() },
  { name: 'India Gate', latitude: 28.6129, longitude: 77.2295, capacity: 750, currentVisitors: 190, averageVisitors: 182, status: 'MEDIUM', riskLevel: 'LOW', category: 'Tourist Place', lastUpdated: new Date().toISOString() },
  { name: 'Tech College', latitude: 28.4700, longitude: 77.0273, capacity: 700, currentVisitors: 140, averageVisitors: 138, status: 'LOW', riskLevel: 'SAFE', category: 'College', lastUpdated: new Date().toISOString() },
  { name: 'Metro Cinema', latitude: 28.6497, longitude: 77.2057, capacity: 650, currentVisitors: 160, averageVisitors: 156, status: 'LOW', riskLevel: 'SAFE', category: 'Cinema', lastUpdated: new Date().toISOString() }
];

const state = {
  locations: seedLocations.map((item, index) => ({ id: `loc-${index + 1}`, ...item })),
  alerts: [],
  activityLog: [],
  history: [],
  weather: 'Sunny',
  event: null,
  eventTimer: 0,
  lastUpdated: new Date().toISOString(),
  simulationRunning: true,
  speed: 'Normal'
};

const getTimeBand = (hour) => {
  if (hour >= 5 && hour < 12) return 'Morning';
  if (hour >= 12 && hour < 17) return 'Afternoon';
  if (hour >= 17 && hour < 22) return 'Evening';
  return 'Night';
};

const getWeather = () => {
  const roll = Math.random();
  if (roll < 0.2) return 'Rain';
  if (roll < 0.4) return 'Cloudy';
  if (roll < 0.55) return 'Heatwave';
  return 'Sunny';
};

const maybeTriggerEvent = () => {
  if (Math.random() < 0.08) {
    const events = ['Festival', 'Political Meeting', 'Concert', 'Cricket Match', 'Temple Festival'];
    state.event = events[Math.floor(Math.random() * events.length)];
    state.eventTimer = 8;
  }
  if (state.event && state.eventTimer > 0) {
    state.eventTimer -= 1;
    if (state.eventTimer <= 0) state.event = null;
  }
};

const getBaseDelta = (location, timeBand, isWeekend) => {
  const category = location.category;
  let delta = 0;

  if (category === 'Railway Station') delta += timeBand === 'Morning' ? 4 : timeBand === 'Evening' ? 6 : 2;
  if (category === 'Bus Stand') delta += 3;
  if (category === 'Shopping Mall') delta += timeBand === 'Evening' ? 5 : timeBand === 'Afternoon' ? 2 : 1;
  if (category === 'Temple') delta += timeBand === 'Morning' ? 4 : timeBand === 'Evening' ? 2 : 1;
  if (category === 'Hospital') delta += 1;
  if (category === 'Beach') delta += timeBand === 'Evening' ? 4 : timeBand === 'Morning' ? -2 : 1;
  if (category === 'Market') delta += timeBand === 'Morning' ? 4 : timeBand === 'Evening' ? 3 : 1;
  if (category === 'Tourist Place') delta += timeBand === 'Evening' ? 4 : timeBand === 'Afternoon' ? 2 : 1;
  if (category === 'College') delta += timeBand === 'Morning' ? 3 : timeBand === 'Afternoon' ? 2 : -1;
  if (category === 'Cinema') delta += timeBand === 'Evening' ? 5 : timeBand === 'Weekend' ? 2 : 1;

  if (isWeekend) {
    if (['Beach', 'Shopping Mall', 'Cinema', 'Tourist Place'].includes(category)) delta += 4;
  }

  if (state.event && ['Beach', 'Market', 'Railway Station', 'Bus Stand', 'Tourist Place', 'Cinema'].includes(category)) delta += 8;

  if (state.weather === 'Rain') {
    if (['Beach', 'Tourist Place', 'Market'].includes(category)) delta -= 6;
    if (category === 'Railway Station') delta += 2;
  }
  if (state.weather === 'Sunny') {
    if (category === 'Beach') delta += 5;
  }
  if (state.weather === 'Heatwave') {
    if (category === 'Beach') delta += 4;
    if (category === 'Hospital') delta += 1;
  }

  return delta;
};

const getStatus = (density, prevStatus) => {
  if (density >= 85) return { status: 'DANGER', riskLevel: 'HIGH' };
  if (density >= 65) return { status: 'HIGH', riskLevel: 'HIGH' };
  if (density >= 40) return { status: 'MEDIUM', riskLevel: 'MEDIUM' };
  return { status: 'LOW', riskLevel: 'SAFE' };
};

export const tickSimulation = () => {
  const now = new Date();
  const timeBand = getTimeBand(now.getHours());
  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  if (Math.random() < 0.35) state.weather = getWeather();
  maybeTriggerEvent();

  state.locations = state.locations.map((location) => {
    const delta = getBaseDelta(location, timeBand, isWeekend);
    const nextVisitors = Math.max(20, Math.min(location.capacity * 1.25, location.currentVisitors + delta + Math.round((Math.random() - 0.5) * 6)));
    const density = Math.round((nextVisitors / location.capacity) * 100);
    const { status, riskLevel } = getStatus(density, location.status);
    const prediction = Math.round(nextVisitors + (density > 60 ? 25 : 12));

    return {
      ...location,
      currentVisitors: nextVisitors,
      averageVisitors: Math.round(location.averageVisitors * 0.7 + nextVisitors * 0.3),
      density,
      status,
      riskLevel,
      lastUpdated: now.toISOString(),
      prediction,
      timeBand,
      weather: state.weather,
      event: state.event
    };
  });

  state.lastUpdated = now.toISOString();

  const dangerZones = state.locations.filter((location) => location.currentVisitors > location.capacity);
  if (dangerZones.length) {
    const alertId = uuidv4();
    const message = `${dangerZones.length} locations exceed safe capacity.`;
    const alert = {
      id: alertId,
      time: now.toISOString(),
      location: dangerZones[0].name,
      capacity: dangerZones[0].capacity,
      currentVisitors: dangerZones[0].currentVisitors,
      risk: dangerZones[0].riskLevel,
      message,
      type: 'DANGER'
    };
    state.alerts = [alert, ...state.alerts].slice(0, 15);
    state.activityLog = [{ id: uuidv4(), text: `Alert triggered at ${dangerZones[0].name}`, time: now.toISOString() }, ...state.activityLog].slice(0, 20);
  }

  state.history = [...state.history, {
    id: uuidv4(),
    time: now.toISOString(),
    weather: state.weather,
    event: state.event || 'None',
    visitors: state.locations.reduce((sum, loc) => sum + loc.currentVisitors, 0)
  }].slice(-30);

  return getSnapshot();
};

export const getSnapshot = () => ({
  locations: state.locations,
  alerts: state.alerts,
  history: state.history,
  activityLog: state.activityLog,
  systemStatus: {
    online: true,
    lastUpdated: state.lastUpdated,
    serverConnected: true,
    simulationRunning: state.simulationRunning,
    weather: state.weather,
    event: state.event || 'None'
  }
});

export const startSimulation = (intervalMs = 2000) => {
  if (state.interval) return state.interval;
  state.interval = setInterval(() => {
    tickSimulation();
  }, intervalMs);
  return state.interval;
};

export const stopSimulation = () => {
  if (state.interval) {
    clearInterval(state.interval);
    state.interval = null;
  }
};

export const setSimulationSpeed = (speed) => {
  state.speed = speed;
  if (state.interval) {
    clearInterval(state.interval);
    const intervalMs = speed === 'Fast' ? 1200 : speed === 'Very Fast' ? 800 : 2000;
    state.interval = setInterval(() => tickSimulation(), intervalMs);
  }
};

export const getLocations = () => state.locations;
export const getAlerts = () => state.alerts;
export const getHistory = () => state.history;
export const getActivityLog = () => state.activityLog;
export const getSystemStatus = () => state.systemStatus;
