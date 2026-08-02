import express from 'express';
import { createRecord, getRecords, generateSimulationData } from '../services/crowdService.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const records = await getRecords();
    res.json(records);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const record = await createRecord(req.body);
    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
});

router.post('/simulate', async (req, res, next) => {
  try {
    const data = await generateSimulationData();
    res.json(data);
  } catch (error) {
    next(error);
  }
});

export default router;
