import { getLocations, getLiveLocations } from '../services/crowdService.js';

export const listLocations = async (req, res, next) => {
  try {
    const locations = await getLocations();
    res.json(locations);
  } catch (error) {
    next(error);
  }
};

export const listLiveLocations = async (req, res, next) => {
  try {
    const locations = await getLiveLocations();
    res.json(locations);
  } catch (error) {
    next(error);
  }
};
