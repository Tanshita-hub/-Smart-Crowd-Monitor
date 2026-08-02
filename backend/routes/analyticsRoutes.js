import express from 'express';
import { getAlerts, getAnalytics } from '../services/crowdService.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const analytics = await getAnalytics();
    res.json(analytics);
  } catch (error) {
    next(error);
  }
});

router.get('/alerts', async (req, res, next) => {
  try {
    const alerts = await getAlerts();
    res.json(alerts);
  } catch (error) {
    next(error);
  }
});

export default router;
