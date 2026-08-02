import express from 'express';
import { getSnapshot, startSimulation } from '../services/simulationService.js';

const router = express.Router();
startSimulation();

router.get('/live-crowd', (req, res) => {
  res.json(getSnapshot());
});

router.get('/alerts', (req, res) => {
  res.json(getSnapshot().alerts);
});

router.get('/history', (req, res) => {
  res.json(getSnapshot().history);
});

export default router;