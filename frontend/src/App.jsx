import { useState } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Login from "./pages/auth/Login";
import UserManagement from "./pages/UserManagement";
import DefaultersTable from "./pages/components/DefaultersTable";
import EditProfile from "./pages/profile/Editprofile";
import Sidebar from "./pages/components/Sidebar"; 
import Topbar from "./pages/components/Topbar"; 
import AnalyticDashboard from "./pages/components/AnalyticDashboard";

const ProtectedLayout = ({ mobileOpen, setMobileOpen, isAuthenticated }) => {
  if (!isAuthenticated && !localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        mobileOpen={mobileOpen} 
        onCloseMobile={() => setMobileOpen(false)} 
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        <Topbar onOpenMobile={() => setMobileOpen(true)} />

        <div className="p-8">
          <Outlet />
        </div>

      </div>
    </div>
  );
};

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("token"));

  const handleLoginSuccess = (userData) => {
    console.log("User logged in successfully:", userData);
    setIsAuthenticated(true);
  };

  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <Login onLoginSuccess={handleLoginSuccess} />
          )
        } 
      />

      <Route 
        element={
          <ProtectedLayout 
            mobileOpen={mobileOpen} 
            setMobileOpen={setMobileOpen} 
            isAuthenticated={isAuthenticated} 
          />
        }
      >
        <Route path="/" element={<AnalyticDashboard />} />
        
        <Route path="/defaulters" element={<DefaultersTable />} />
        
        <Route path="/edit-profile" element={<EditProfile />} />

        <Route path="/users" element={<UserManagement />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;