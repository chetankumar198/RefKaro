import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

const ChooseMode = () => {
  const navigate = useNavigate();
  const { user, setActiveRole, isAuthenticated } = useAuth();

  // 🛡 ADMIN MUST NEVER SEE THIS PAGE
  useEffect(() => {
    if (user?.roles?.includes("ADMIN")) {
      navigate("/admin", { replace: true });
    }
  }, [user, navigate]);

  const selectRole = (role) => {
    setActiveRole(role);
    localStorage.setItem("activeRole", role);
  };

  const goUser = () => {
    selectRole("USER");
    navigate("/");
  };

  const goProvider = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user?.roles?.includes("PROVIDER")) {
      selectRole("PROVIDER");
      navigate("/provider/dashboard");
    } else {
      navigate("/become-provider");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-50 p-4">
      <h1 className="text-2xl font-bold">What are you here for?</h1>

      <button
        onClick={goUser}
        className="w-full max-w-sm p-4 rounded-xl bg-white shadow hover:shadow-md transition"
      >
        📦 Get Things Done
      </button>

      <button
        onClick={goProvider}
        className="w-full max-w-sm p-4 rounded-xl bg-white shadow hover:shadow-md transition"
      >
        💼 Earn by Helping
      </button>
    </div>
  );
};

export default ChooseMode;
