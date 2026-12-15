import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

/* ---------- Auth ---------- */
import Login from "./pages/Auth/Login";
import Signup from "./pages/Auth/Signup";
import ForgotPassword from "./pages/Auth/ForgotPassword";

/* ---------- Core ---------- */
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { Toaster } from "react-hot-toast";

/* ---------- User ---------- */
import ChooseMode from "./pages/ChooseMode";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import BecomeProvider from "./pages/BecomeProvider";
import CreateIntent from "./pages/CreateIntent";
import Offers from "./pages/Offers";
import Orders from "./pages/Orders";
import OrderTracking from "./pages/OrderTracking"; // ✅ ADDED

/* ---------- Provider ---------- */
import ProviderDashboard from "./pages/ProviderDashboard";
import ProviderOrders from "./pages/ProviderOrders";
import ProviderOrderTracking from "./pages/ProviderOrderTracking";


/* ---------- Admin ---------- */
import AdminDashboard from "./pages/Admin/AdminDashboard";
import ProvidersApproval from "./pages/Admin/ProvidersApproval";
import AdminLayout from "./pages/Admin/AdminLayout";

/* ---------- Layout ---------- */
function AppLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        {children}
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Toaster position="top-right" />

          <Routes>
            {/* ========= PUBLIC ========= */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* ========= AUTH ========= */}
            <Route
              path="/choose-mode"
              element={
                <ProtectedRoute>
                  <ChooseMode />
                </ProtectedRoute>
              }
            />

            {/* ========= USER ========= */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <RoleRoute role="USER">
                    <AppLayout>
                      <Home />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <RoleRoute role="USER">
                    <AppLayout>
                      <Profile />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/create-intent"
              element={
                <ProtectedRoute>
                  <RoleRoute role="USER">
                    <AppLayout>
                      <CreateIntent />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/offers"
              element={
                <ProtectedRoute>
                  <RoleRoute role="USER">
                    <AppLayout>
                      <Offers />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/requests/:intentId/offers"
              element={
                <ProtectedRoute>
                  <RoleRoute role="USER">
                    <AppLayout>
                      <Offers />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />

            {/* 🔥 Orders list */}
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <RoleRoute role="USER">
                    <AppLayout>
                      <Orders />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />

            {/* 🔥 Order Tracking (NEW) */}
<Route
  path="/orders"
  element={
    <ProtectedRoute>
      <RoleRoute role="USER">
        <AppLayout>
          <Orders />
        </AppLayout>
      </RoleRoute>
    </ProtectedRoute>
  }
/>

<Route
  path="/orders/:orderId"
  element={
    <ProtectedRoute>
      <RoleRoute role="USER">
        <AppLayout>
          <OrderTracking />
        </AppLayout>
      </RoleRoute>
    </ProtectedRoute>
  }
/>

            <Route
              path="/become-provider"
              element={
                <ProtectedRoute>
                  <RoleRoute role="USER">
                    <AppLayout>
                      <BecomeProvider />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />

            {/* ========= PROVIDER ========= */}
            <Route
              path="/provider/dashboard"
              element={
                <ProtectedRoute>
                  <RoleRoute role="PROVIDER">
                    <AppLayout>
                      <ProviderDashboard />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/provider/orders"
              element={
                <ProtectedRoute>
                  <RoleRoute role="PROVIDER">
                    <AppLayout>
                      <ProviderOrders />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            />
            <Route
  path="/provider/orders/:orderId"
  element={
    <ProtectedRoute>
      <RoleRoute role="PROVIDER">
        <AppLayout>
          <ProviderOrderTracking />
        </AppLayout>
      </RoleRoute>
    </ProtectedRoute>
  }
/>


            {/* ========= ADMIN ========= */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <RoleRoute role="ADMIN">
                    <AppLayout>
                      <AdminLayout />
                    </AppLayout>
                  </RoleRoute>
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="providers" element={<ProvidersApproval />} />
            </Route>

            {/* ========= FALLBACK ========= */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
