import { getDistanceKm } from "../services/location.service";

export const getNearestProviders = (providers, userLocation) => {
  if (!userLocation) return [];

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
    .filter((p) => p.distance <= userLocation.radius)
    .sort((a, b) => a.distance - b.distance);
};
