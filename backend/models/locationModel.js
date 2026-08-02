export const createLocationPayload = (body) => ({
  name: body.name,
  latitude: Number(body.latitude),
  longitude: Number(body.longitude),
  capacity: Number(body.capacity),
  visitors: Number(body.visitors || 0),
  density: Number(body.density || 0),
  status: body.status || 'Normal',
  prediction: Number(body.prediction || 0)
});
