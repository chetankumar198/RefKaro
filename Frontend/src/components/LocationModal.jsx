import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { searchPlaces, reverseGeocode } from "../services/location.service";

const LocationModal = ({ open, onClose, onConfirm }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [position, setPosition] = useState(null);

  /* SEARCH */
  useEffect(() => {
    if (!query) return setResults([]);

    const t = setTimeout(async () => {
      const loc = JSON.parse(localStorage.getItem("user_location"));
      const data = await searchPlaces(query, loc?.lat, loc?.lng);
      setResults(data);
    }, 400);

    return () => clearTimeout(t);
  }, [query]);

  /* MAP CLICK */
  const MapClick = () => {
    useMapEvents({
      click: async (e) => {
        const loc = await reverseGeocode(e.latlng.lat, e.latlng.lng);
        setPosition(loc);
        setQuery(loc.short);
      },
    });
    return null;
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden">

        <div className="p-4 border-b">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search area, street name..."
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        {/* RESULTS */}
        {results.length > 0 && (
          <div className="max-h-48 overflow-auto">
            {results.map((r) => (
              <button
                key={r.place_id}
                className="w-full text-left px-4 py-3 hover:bg-gray-100"
                onClick={async () => {
                  const loc = await reverseGeocode(r.lat, r.lon);
                  setPosition(loc);
                  setQuery(loc.short);
                  setResults([]);
                }}
              >
                📍 {r.display_name}
              </button>
            ))}
          </div>
        )}

        {/* MAP */}
        <MapContainer
          center={[position?.lat || 22.06, position?.lng || 88.07]}
          zoom={15}
          className="h-64"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapClick />
          {position && <Marker position={[position.lat, position.lng]} />}
        </MapContainer>

        <div className="p-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 border rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              localStorage.setItem("user_location", JSON.stringify(position));
              onConfirm(position);
            }}
            className="flex-1 py-2 bg-green-600 text-white rounded-lg"
          >
            Confirm location
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
