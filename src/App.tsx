import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SalesRepDashboard } from './components/sales-rep-dashboard';
import Login from './components/login';
import RegisterSalesReps from './components/register-sales-reps';
import { useAuth, AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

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
            path="/"
            element={
              <ProtectedRoute>
                <SalesRepDashboard />
              </ProtectedRoute>
            }
          />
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
        </Routes>
        <Toaster position="top-left" reverseOrder={false} />
      </div>
    </AuthProvider>
  );
}
