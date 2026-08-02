import { getAlerts, getAnalytics, getPredictionSummary } from '../services/crowdService.js';

export const listAnalytics = async (req, res, next) => {
  try {
    const analytics = await getAnalytics();
    const summary = await getPredictionSummary();
    res.json({ analytics, summary });
  } catch (error) {
    next(error);
  }
};

export const listAlerts = async (req, res, next) => {
  try {
    const alerts = await getAlerts();
    res.json(alerts);
  } catch (error) {
    next(error);
  }
};
