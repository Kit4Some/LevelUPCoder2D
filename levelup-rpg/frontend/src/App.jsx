import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PixelLayout from './components/PixelLayout';
import PixelLogin from './pages/PixelLogin';
import PixelRegister from './pages/PixelRegister';
import PixelDashboard from './pages/PixelDashboard';
import PixelCodingMode from './pages/PixelCodingMode';
import PixelDungeons from './pages/PixelDungeons';
import Challenges from './pages/Challenges';
import Quests from './pages/Quests';
import Shop from './pages/Shop';
import Inventory from './pages/Inventory';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import MyRoom from './pages/MyRoom';
import './i18n';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-game-darker">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <PixelLogin /> : <Navigate to="/" />} />
      <Route path="/register" element={!isAuthenticated ? <PixelRegister /> : <Navigate to="/" />} />
      
      <Route element={<ProtectedRoute><PixelLayout /></ProtectedRoute>}>
        <Route path="/" element={<PixelDashboard />} />
        <Route path="/coding" element={<PixelCodingMode />} />
        <Route path="/dungeons" element={<PixelDungeons />} />
        <Route path="/challenges" element={<Challenges />} />
        <Route path="/quests" element={<Quests />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/myroom" element={<MyRoom />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <AppRoutes />
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1F2937',
              color: '#fff',
              border: '1px solid #374151',
            },
          }}
        />
      </AuthProvider>
    </Router>
  );
}

export default App;