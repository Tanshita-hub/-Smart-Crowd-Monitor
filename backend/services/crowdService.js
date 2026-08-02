import { v4 as uuidv4 } from 'uuid';
import { db, fallbackStore } from '../config/firebase.js';

const getCollection = (name) => (db ? db.collection(name) : null);

const readCollection = async (name, limitCount = 20) => {
  if (db) {
    const snapshot = await getCollection(name).orderBy('timestamp', 'desc').limit(limitCount).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  return fallbackStore[name].slice().sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || '')).slice(0, limitCount);
};

export const getLocations = async () => {
  if (db) {
    const snapshot = await getCollection('locations').orderBy('name').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  return fallbackStore.locations.slice().sort((a, b) => a.name.localeCompare(b.name));
};

export const getLiveLocations = async () => {
  return getLocations();
};

export const createRecord = async (payload) => {
  const record = {
    id: uuidv4(),
    ...payload,
    timestamp: new Date().toISOString()
  };

  if (db) {
    await getCollection('crowd_records').doc(record.id).set(record);
  } else {
    fallbackStore.records.push(record);
  }

  return record;
};

export const getRecords = async () => {
  return readCollection('records', 50);
};

export const getAlerts = async () => {
  return readCollection('alerts', 20);
};

export const getAnalytics = async () => {
  return readCollection('analytics', 20);
};

export const getPredictionSummary = async () => {
  const records = await getRecords();
  const latest = records[0] || {};
  return {
    horizon15: latest.prediction || 0,
    horizon30: Math.round((latest.prediction || 0) * 1.2),
    horizon60: Math.round((latest.prediction || 0) * 1.4)
  };
};

export const generateSimulationData = async () => {
  let locations = await getLocations();
  if (!locations.length) {
    await seedLocations();
    locations = await getLocations();
  }

  const time = new Date();
  const hour = time.getHours();
  const isWeekend = time.getDay() === 0 || time.getDay() === 6;
  const festivalMode = hour >= 18 && hour <= 22;
  const now = new Date();

  for (const location of locations) {
    let visitors = 40;
    if (hour >= 8 && hour < 12) visitors = 60;
    if (hour >= 12 && hour < 16) visitors = 120;
    if (hour >= 16 && hour < 22) visitors = 180;
    if (hour >= 22 || hour < 5) visitors = 30;
    if (isWeekend) visitors += 35;
    if (festivalMode) visitors += 70;

    const density = Math.min(100, Math.round((visitors / location.capacity) * 100));
    let status = 'Normal';
    let risk = 'low';
    let congestion = 'low';
    let alertLevel = 'Normal';

    if (density > 70) {
      status = 'Critical';
      risk = 'high';
      congestion = 'high';
      alertLevel = 'Critical';
    } else if (density > 50) {
      status = 'Warning';
      risk = 'medium';
      congestion = 'medium';
      alertLevel = 'Warning';
    } else if (density > 30) {
      status = 'Moderate';
      risk = 'low';
      congestion = 'medium';
      alertLevel = 'High';
    }

    const prediction = Math.round(visitors * 1.15);
    const docData = {
      locationId: location.id,
      locationName: location.name,
      visitors,
      capacity: location.capacity,
      density,
      risk,
      congestion,
      status,
      prediction,
      timestamp: now.toISOString(),
      hour
    };

    if (db) {
      await getCollection('crowd_records').add(docData);
      await getCollection('alerts').add({
        locationId: location.id,
        locationName: location.name,
        level: alertLevel,
        message: `${location.name} is experiencing ${status.toLowerCase()} crowd activity`,
        timestamp: now.toISOString()
      });
      await getCollection('analytics').add({
        locationId: location.id,
        locationName: location.name,
        visitors,
        density,
        timestamp: now.toISOString(),
        hour,
        day: now.toISOString().slice(0, 10)
      });
      await getCollection('locations').doc(location.id).update({
        visitors,
        density,
        status,
        prediction,
        lastUpdated: now.toISOString()
      });
    } else {
      fallbackStore.records.push({ id: uuidv4(), ...docData });
      fallbackStore.alerts.push({ id: uuidv4(), locationId: location.id, locationName: location.name, level: alertLevel, message: `${location.name} is experiencing ${status.toLowerCase()} crowd activity`, timestamp: now.toISOString() });
      fallbackStore.analytics.push({ id: uuidv4(), locationId: location.id, locationName: location.name, visitors, density, timestamp: now.toISOString(), hour, day: now.toISOString().slice(0, 10) });
      const idx = fallbackStore.locations.findIndex(item => item.id === location.id);
      if (idx >= 0) {
        fallbackStore.locations[idx] = { ...fallbackStore.locations[idx], visitors, density, status, prediction, lastUpdated: now.toISOString() };
      }
    }
  }

  return getLiveLocations();
};

const seedLocations = async () => {
  const seedData = [
    { name: 'Central Plaza', latitude: 28.6139, longitude: 77.2090, capacity: 500, visitors: 80, density: 16, status: 'Normal', prediction: 90 },
    { name: 'Metro Station', latitude: 28.6358, longitude: 77.2245, capacity: 800, visitors: 140, density: 18, status: 'Normal', prediction: 160 },
    { name: 'Riverfront Park', latitude: 28.6086, longitude: 77.2197, capacity: 700, visitors: 110, density: 16, status: 'Normal', prediction: 130 }
  ];

  if (db) {
    const batch = db.batch();
    seedData.forEach(item => {
      const id = uuidv4();
      batch.set(getCollection('locations').doc(id), { ...item, id });
    });
    await batch.commit();
    return;
  }

  fallbackStore.locations = seedData.map(item => ({ ...item, id: uuidv4() }));
};
