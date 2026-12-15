import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { reverseGeocode } from "../services/location.service";
import LocationModal from "../components/LocationModal";

const Navbar = () => {
  const { user, logout, isAuthenticated, activeRole, setActiveRole } = useAuth();
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [locationModal, setLocationModal] = useState(false);

  const [location, setLocation] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user_location"));
    } catch {
      return null;
    }
  });

  const accountRef = useRef(null);

  const isProvider = activeRole === "PROVIDER";
  const isAdmin = user?.roles?.includes("ADMIN");

  /* ================= AUTO LOCATION (ONCE) ================= */
  useEffect(() => {
    if (location || !navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = await reverseGeocode(
            pos.coords.latitude,
            pos.coords.longitude
          );

          const payload = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            short: loc.short,
            address: loc.address,
            label: "Home",
            meta: loc.meta,
          };

          localStorage.setItem("user_location", JSON.stringify(payload));
          setLocation(payload);
        } catch {}
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [location]);

  /* ================= CLOSE ACCOUNT DROPDOWN ================= */
  useEffect(() => {
    const handler = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const switchRole = () => {
    if (isProvider) {
      setActiveRole("USER");
      navigate("/");
    } else if (user?.roles?.includes("PROVIDER")) {
      setActiveRole("PROVIDER");
      navigate("/provider/dashboard");
    } else {
      navigate("/become-provider");
    }
    setAccountOpen(false);
  };

  return (
    <>
      {/* ================= NAVBAR ================= */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

          {/* ================= LEFT ================= */}
          <div className="flex items-center gap-4">
            <Link to="/" className="text-lg font-extrabold tracking-tight">
              Ref<span className="text-indigo-600">Karo</span>
            </Link>

            {isAuthenticated && (
              <button
                onClick={() => setLocationModal(true)}
                className="hidden sm:flex flex-col text-left leading-tight px-3 py-1 rounded-lg hover:bg-gray-100 transition"
              >
                <span className="text-[11px] text-gray-500">
                  📍 {location?.label || "Location"}
                </span>
                <span className="text-sm font-semibold max-w-[220px] truncate">
                  {location?.short || "Select delivery location"}
                </span>
              </button>
            )}
          </div>

          {/* ================= CENTER (DESKTOP) ================= */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center gap-8">
              {!isProvider && (
                <>
                  <NavItem to="/">Home</NavItem>
                  <NavItem to="/offers">My Offers</NavItem>
                  <NavItem to="/orders">My Orders</NavItem>
                </>
              )}
              {isProvider && (
                <>
                  <NavItem to="/provider/dashboard">Dashboard</NavItem>
                  <NavItem to="/provider/orders">Orders</NavItem>
                </>
              )}
              {isAdmin && <NavItem to="/admin/dashboard">Admin</NavItem>}
            </div>
          )}

          {/* ================= RIGHT ================= */}
          <div className="flex items-center gap-3">
            {!isAuthenticated && <NavItem to="/login">Login</NavItem>}

            {isAuthenticated && (
              <>
                {/* MOBILE LOCATION */}
                <button
                  onClick={() => setLocationModal(true)}
                  className="sm:hidden flex flex-col text-left leading-tight"
                >
                  <span className="text-[11px] text-gray-500">📍 Location</span>
                  <span className="text-sm font-semibold truncate max-w-[120px]">
                    {location?.short || "Select"}
                  </span>
                </button>

                {/* MOBILE MENU ICON */}
                <button
                  onClick={() => setMobileMenu(!mobileMenu)}
                  className="md:hidden text-2xl"
                >
                  ☰
                </button>

                {/* ACCOUNT */}
                <div className="relative" ref={accountRef}>
                  <button
                    onClick={() => setAccountOpen(!accountOpen)}
                    className="w-9 h-9 rounded-full bg-indigo-600 text-white font-semibold flex items-center justify-center"
                  >
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </button>

                  {accountOpen && (
                    <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden">
                      <div className="px-4 py-3 bg-gray-50 border-b">
                        <p className="text-sm font-semibold">My Account</p>
                        <p className="text-xs text-gray-500 truncate">
                          {user?.email}
                        </p>
                      </div>

                      <DropdownItem to="/profile" icon="👤">
                        Profile
                      </DropdownItem>

                      <button onClick={switchRole} className="dropdown-item">
                        <span>🔁</span>
                        <span>
                          {isProvider ? "Switch to User" : "Switch to Provider"}
                        </span>
                      </button>

                      <button
                        onClick={logout}
                        className="dropdown-item text-red-600"
                      >
                        <span>🚪</span>
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ================= MOBILE MENU ================= */}
        {mobileMenu && isAuthenticated && (
          <div className="md:hidden bg-white shadow-inner px-4 py-5 space-y-4">
            <NavItem to="/" onClick={() => setMobileMenu(false)}>
              Home
            </NavItem>
            <NavItem to="/offers" onClick={() => setMobileMenu(false)}>
              My Offers
            </NavItem>
            <NavItem to="/orders" onClick={() => setMobileMenu(false)}>
              My Orders
            </NavItem>
            {isAdmin && (
              <NavItem
                to="/admin/dashboard"
                onClick={() => setMobileMenu(false)}
              >
                Admin
              </NavItem>
            )}
          </div>
        )}
      </nav>

      {/* ================= LOCATION MODAL ================= */}
      <LocationModal
        open={locationModal}
        onClose={() => setLocationModal(false)}
        onConfirm={(loc) => {
          localStorage.setItem("user_location", JSON.stringify(loc));
          setLocation(loc);
          setLocationModal(false);
        }}
      />
    </>
  );
};

export default Navbar;

/* ================= HELPERS ================= */

const NavItem = ({ to, children, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `block text-sm font-medium transition ${
        isActive
          ? "text-indigo-600"
          : "text-gray-700 hover:text-indigo-600"
      }`
    }
  >
    {children}
  </NavLink>
);

const DropdownItem = ({ to, icon, children }) => (
  <NavLink to={to} className="dropdown-item flex items-center gap-3 px-4 py-2">
    <span>{icon}</span>
    <span>{children}</span>
  </NavLink>
);
