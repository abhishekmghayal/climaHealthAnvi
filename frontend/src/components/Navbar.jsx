import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Activity } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <Activity className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-slate-800 tracking-tight">Clima<span className="text-blue-600">Health</span></span>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-slate-600 hidden sm:inline-block">
                  Hello, {user.name} ({user.role})
                </span>
                {user.role === 'patient' && (
                  <Link to="/patient-dashboard" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">
                    Dashboard
                  </Link>
                )}
                {user.role === 'doctor' && (
                  <Link to="/doctor-dashboard" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">
                    Dashboard
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">
                  Login
                </Link>
                <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition-colors shadow-sm">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
