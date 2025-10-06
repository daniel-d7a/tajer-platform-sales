import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SalesRepDashboard } from './components/sales-rep-dashboard';
import Login from './components/login';
import RegisterSalesReps from './components/register-sales-reps';
import { useAuth, AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Commision from './pages/Commision';
import Merchant from './pages/Merchant';
import Profile from './pages/Profile';
import RepLayout from './components/layout/layout';
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">جاري التحميل...</div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">جاري التحميل...</div>
      </div>
    );
  }
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() { 
  return (
    <AuthProvider>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register-sales-reps" 
            element={
              <PublicRoute>
                <RegisterSalesReps />
              </PublicRoute>
            } 
          />
          
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <RepLayout>
                  <SalesRepDashboard />
                </RepLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/merchant" 
            element={
              <ProtectedRoute>
                <RepLayout>
                  <Merchant />
                </RepLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/commision" 
            element={
              <ProtectedRoute>
                <RepLayout>
                  <Commision />
                </RepLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <RepLayout>
                  <Profile />
                </RepLayout>
              </ProtectedRoute>
            } 
          />
        </Routes>
        <Toaster position="top-left" reverseOrder={false} />
      </div>
    </AuthProvider>
  );
}