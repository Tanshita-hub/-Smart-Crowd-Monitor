import express from 'express';
import { getLocations, getLiveLocations } from '../services/crowdService.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const locations = await getLocations();
    res.json(locations);
  } catch (error) {
    next(error);
  }
});

router.get('/live', async (req, res, next) => {
  try {
    const locations = await getLiveLocations();
    res.json(locations);
  } catch (error) {
    next(error);
  }
});

export default router;
