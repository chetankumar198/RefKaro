export const calculateDeliveryFee = (distanceKm) => {
  if (distanceKm <= 2) return 20;
  if (distanceKm <= 5) return 35;
  if (distanceKm <= 10) return 60;
  return 90;
};
