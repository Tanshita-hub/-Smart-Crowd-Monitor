# Smart Crowd Monitoring and Management System

A production-style smart city solution for crowd monitoring, simulation, analytics, alerts, and map-based visualization.

## Features
- Smart dashboard with realtime metrics
- Interactive map using OpenStreetMap + Leaflet
- Crowd simulation engine with dynamic forecasting
- Firebase Firestore-backed storage
- Realtime alerts and analytics
- Responsive glassmorphism UI

## Project Structure
- frontend/ - React + Vite dashboard
- backend/ - Express + Firestore API
- docs/ - implementation and verification notes

## Installation
1. Install backend dependencies
   - cd backend && npm install
2. Install frontend dependencies
   - cd frontend && npm install
3. Start backend
   - cd backend && npm run dev
4. Start frontend
   - cd frontend && npm run dev

## API Overview
- GET /api/health
- GET /api/locations
- GET /api/locations/live
- GET /api/records
- POST /api/records
- GET /api/alerts
- GET /api/analytics

## Architecture
- Frontend: React, Vite, React Router, Leaflet, Chart.js
- Backend: Express, MVC structure, Firebase Firestore
- Realtime: Firestore snapshot-style updates via polling API integration

## Future Scope
- IoT sensor integrations
- AI-based anomaly detection
- Mobile app expansion
