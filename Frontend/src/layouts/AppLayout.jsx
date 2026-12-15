import Navbar from "../components/Navbar";

const AppLayout = ({ children }) => {
  return (
    <>
      <Navbar />

      {/* Page container controls spacing */}
      <main className="min-h-screen bg-gray-50 pt-6">
        {children}
      </main>
    </>
  );
};

export default AppLayout;
