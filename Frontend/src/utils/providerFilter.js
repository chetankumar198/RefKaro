import { getDistanceKm } from "./distance";

export const getNearestProviders = (
  providers,
  userLocation,
  maxRadiusKm = 10
) => {
  return providers
    .map((p) => ({
      ...p,
      distance: getDistanceKm(
        userLocation.lat,
        userLocation.lng,
        p.lat,
        p.lng
      ),
    }))
    .filter((p) => p.distance <= maxRadiusKm)
    .sort((a, b) => a.distance - b.distance);
};
