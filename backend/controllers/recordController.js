import { createRecord, getRecords, generateSimulationData } from '../services/crowdService.js';

export const listRecords = async (req, res, next) => {
  try {
    const records = await getRecords();
    res.json(records);
  } catch (error) {
    next(error);
  }
};

export const addRecord = async (req, res, next) => {
  try {
    const record = await createRecord(req.body);
    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

export const simulateRecords = async (req, res, next) => {
  try {
    const result = await generateSimulationData();
    res.json(result);
  } catch (error) {
    next(error);
  }
};
