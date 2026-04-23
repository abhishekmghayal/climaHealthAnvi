import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Search, MapPin, Star, Clock, Calendar, Video, FileText, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const PatientDashboard = () => {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingApts, setLoadingApts] = useState(true);
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const url = specialtyFilter 
          ? `http://localhost:5000/api/doctors?specialty=${specialtyFilter}`
          : 'http://localhost:5000/api/doctors';
        const res = await axios.get(url, config);
        setDoctors(res.data);
      } catch (error) {
        console.error('Error fetching doctors', error);
      } finally {
        setLoadingDoctors(false);
      }
    };

    const fetchAppointments = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const res = await axios.get('http://localhost:5000/api/appointments', config);
        setAppointments(res.data);
      } catch (error) {
        console.error('Error fetching appointments', error);
      } finally {
        setLoadingApts(false);
      }
    };

    fetchDoctors();
    fetchAppointments();
  }, [specialtyFilter, user.token]);

  const upcomingApts = appointments.filter(a => a.status === 'Scheduled');
  const pastApts = appointments.filter(a => a.status !== 'Scheduled');

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Appointments Section */}
        <section>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome, {user.name}</h1>
            <p className="mt-2 text-slate-600">Here is your appointment overview.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upcoming */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-blue-600" /> Upcoming Appointments
              </h2>
              {loadingApts ? (
                <div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-4 py-1"><div className="h-4 bg-slate-200 rounded w-3/4"></div></div></div>
              ) : upcomingApts.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No upcoming appointments.</p>
              ) : (
                <div className="space-y-4">
                  {upcomingApts.map(apt => (
                    <div key={apt._id} className="border border-slate-100 rounded-xl p-5 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-slate-900 flex items-center">Dr. {apt.doctor.name} <span className="ml-2 text-xs font-normal text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">{apt.doctor.specialty}</span></p>
                        <p className="text-sm text-slate-600 mt-1 flex items-center"><Calendar className="w-4 h-4 mr-1"/> {apt.date} at {apt.time}</p>
                      </div>
                      {apt.meetingLink ? (
                        <a href={apt.meetingLink} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                          <Video className="w-4 h-4 mr-2" /> Join Call
                        </a>
                      ) : (
                        <span className="text-xs text-amber-600 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-lg flex items-center"><Clock className="w-3 h-3 mr-1" /> Waiting for link</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* History */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2 text-slate-400" /> Appointment History
              </h2>
              {loadingApts ? (
                <div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-4 py-1"><div className="h-4 bg-slate-200 rounded w-3/4"></div></div></div>
              ) : pastApts.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No past appointments yet.</p>
              ) : (
                <div className="space-y-4">
                  {pastApts.map(apt => (
                    <div key={apt._id} className="border border-slate-100 rounded-xl p-5 bg-white">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-bold text-slate-900">Dr. {apt.doctor.name}</p>
                          <p className="text-xs text-slate-500">{apt.date} • {apt.time}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${apt.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{apt.status}</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mt-2">
                        <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center"><FileText className="w-3 h-3 mr-1" /> Doctor's Notes & Records</p>
                        <p className="text-sm text-slate-700 italic">{apt.doctorNotes || 'No notes provided by the doctor.'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Book a Doctor Section */}
        <section>
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 border-t border-slate-200 pt-16">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Book a New Appointment</h2>
              <p className="mt-2 text-slate-600">Find a specialist and schedule your next visit.</p>
            </div>
            
            <div className="relative max-w-md w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                className="appearance-none rounded-xl block w-full pl-10 pr-3 py-3 border border-slate-200 bg-white placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-shadow hover:shadow-md"
                placeholder="Search by specialty (e.g., Dentist)"
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
              />
            </div>
          </div>

          {loadingDoctors ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
              <Search className="mx-auto h-12 w-12 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-900">No doctors found</h3>
              <p className="mt-1 text-slate-500">Try adjusting your search filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map((doctor) => (
                <div key={doctor._id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg transition-all group">
                  <div className="flex items-start justify-between mb-4">
                    {doctor.image ? (
                      <img src={doctor.image} alt={doctor.name} className="h-16 w-16 rounded-full object-cover" />
                    ) : (
                      <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        {doctor.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex items-center text-amber-500 bg-amber-50 px-2 py-1 rounded-md text-sm font-medium">
                      <Star className="w-4 h-4 mr-1 fill-current" />
                      4.9
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-900 mb-1">{doctor.name}</h3>
                  <p className="text-blue-600 font-medium mb-4">{doctor.specialty}</p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center text-slate-600 text-sm">
                      <GraduationCapIcon className="w-4 h-4 mr-2" />
                      {doctor.qualification}
                    </div>
                    <div className="flex items-center text-slate-600 text-sm">
                      <MapPin className="w-4 h-4 mr-2" />
                      ClimaHealth Clinic
                    </div>
                  </div>
                  
                  <Link
                    to={`/book/${doctor._id}`}
                    className="block w-full text-center bg-slate-50 hover:bg-blue-600 text-blue-600 hover:text-white border border-blue-100 hover:border-blue-600 py-3 rounded-xl font-medium transition-colors"
                  >
                    Book Appointment
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

// Helper component for icon
function GraduationCapIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21.42 10.922a2 2 0 0 1-.01 3.147l-8.6 6.643a2 2 0 0 1-2.427-.008L1.6 14.07a2 2 0 0 1-.005-3.153l8.6-6.634a2 2 0 0 1 2.428-.01l8.797 6.65z" />
      <path d="M12 22v-6" />
      <path d="M22 13v3" />
    </svg>
  );
}

export default PatientDashboard;
