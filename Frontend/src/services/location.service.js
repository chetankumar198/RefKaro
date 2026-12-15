const NOMINATIM = "https://nominatim.openstreetmap.org";

/* 🔹 SEARCH (CITY / AREA / STREET) */
export const searchPlaces = async (query, lat, lng) => {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "6");
  url.searchParams.set("countrycodes", "in"); // 🔥 FIX
  url.searchParams.set("accept-language", "en");

  // Bias search near user
  if (lat && lng) {
    url.searchParams.set("lat", lat);
    url.searchParams.set("lon", lng);
  }

  const res = await fetch(url);
  return res.json();
};


/* 🔹 REVERSE GEOCODE */
export const reverseGeocode = async (lat, lng) => {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
  );

  const data = await res.json();
  const a = data.address || {};

  const locality =
    a.suburb ||
    a.neighbourhood ||
    a.residential ||
    a.village ||
    "";

  const city =
    a.city ||
    a.town ||
    a.state_district ||
    a.county ||
    "";

  const street =
    a.road ||
    a.pedestrian ||
    a.footway ||
    "";

  return {
    lat,
    lng,

    // 👉 For navbar bold text
    short: [locality, city].filter(Boolean).join(", "),

    // 👉 Full address
    address: data.display_name || "",

    // 👉 Optional structured data (future use)
    meta: {
      street,
      locality,
      city,
      state: a.state,
      postcode: a.postcode,
    },
  };
};


/* 🔹 DISTANCE (KM) */
export function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
