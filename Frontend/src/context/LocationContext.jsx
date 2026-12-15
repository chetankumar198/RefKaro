import { createContext, useContext, useEffect, useState } from "react";
import { reverseGeocode } from "../services/location.service";

const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [addresses, setAddresses] = useState(() => {
    return JSON.parse(localStorage.getItem("addresses")) || [];
  });

  const [activeAddress, setActiveAddress] = useState(() => {
    return JSON.parse(localStorage.getItem("active_address")) || null;
  });

  /* AUTO DETECT LOCATION ON FIRST LOAD */
  useEffect(() => {
    if (addresses.length) return;
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const geo = await reverseGeocode(
          pos.coords.latitude,
          pos.coords.longitude
        );

        const home = {
          id: crypto.randomUUID(),
          label: "Home",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          short: geo.short,
          address: geo.address,
        };

        setAddresses([home]);
        setActiveAddress(home);

        localStorage.setItem("addresses", JSON.stringify([home]));
        localStorage.setItem("active_address", JSON.stringify(home));
      },
      () => {},
      { enableHighAccuracy: true }
    );
  }, []);

  const addAddress = (addr) => {
    const updated = [...addresses, addr];
    setAddresses(updated);
    setActiveAddress(addr);

    localStorage.setItem("addresses", JSON.stringify(updated));
    localStorage.setItem("active_address", JSON.stringify(addr));
  };

  const selectAddress = (addr) => {
    setActiveAddress(addr);
    localStorage.setItem("active_address", JSON.stringify(addr));
  };

  return (
    <LocationContext.Provider
      value={{ addresses, activeAddress, addAddress, selectAddress }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => useContext(LocationContext);
