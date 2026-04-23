import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

// Components
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import BookingPage from './pages/BookingPage';
import PaymentSuccess from './pages/PaymentSuccess';

const HomeRoute = () => {
  const { user, loading } = useContext(AuthContext);
  
  if (loading) return null;
  
  if (user) {
    if (user.role === 'doctor') return <Navigate to="/doctor-dashboard" />;
    return <Navigate to="/patient-dashboard" />;
  }
  
  return <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100">
          <Navbar />
          <Toaster position="top-right" toastOptions={{
            style: {
              background: '#334155',
              color: '#fff',
              borderRadius: '12px',
            },
            success: {
              iconTheme: { primary: '#4ade80', secondary: '#fff' },
            },
          }} />
          
          <main>
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              <Route 
                path="/patient-dashboard" 
                element={
                  <PrivateRoute role="patient">
                    <PatientDashboard />
                  </PrivateRoute>
                } 
              />
              
              <Route 
                path="/doctor-dashboard" 
                element={
                  <PrivateRoute role="doctor">
                    <DoctorDashboard />
                  </PrivateRoute>
                } 
              />
              
              <Route 
                path="/book/:id" 
                element={
                  <PrivateRoute role="patient">
                    <BookingPage />
                  </PrivateRoute>
                } 
              />

              <Route 
                path="/payment-success" 
                element={
                  <PrivateRoute role="patient">
                    <PaymentSuccess />
                  </PrivateRoute>
                } 
              />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
