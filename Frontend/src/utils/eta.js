export const calculateETA = (distanceKm) => {
  const avgSpeed = 20; // km/h (city traffic)
  const travelTime = (distanceKm / avgSpeed) * 60;
  const buffer = 10; // prep time

  return Math.round(travelTime + buffer);
};
