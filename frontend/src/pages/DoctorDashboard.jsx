import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Calendar, Clock, User as UserIcon, CheckCircle2, Video, FileText, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  // Modal states
  const [activeApt, setActiveApt] = useState(null);
  const [meetingLink, setMeetingLink] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [modalType, setModalType] = useState(''); // 'link' or 'notes'

  const fetchAppointments = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.get('http://localhost:5000/api/appointments', config);
      setAppointments(res.data);
    } catch (error) {
      console.error('Error fetching appointments', error);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user.token]);

  const handleUpdateAppointment = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const payload = {};
      
      if (modalType === 'link') {
        payload.meetingLink = meetingLink;
      } else if (modalType === 'notes') {
        payload.doctorNotes = doctorNotes;
        payload.status = 'Completed';
      }

      await axios.put(`http://localhost:5000/api/appointments/${activeApt._id}`, payload, config);
      toast.success(modalType === 'link' ? 'Meeting link added!' : 'Appointment completed & notes saved!');
      
      // Reset state & refresh
      setActiveApt(null);
      setMeetingLink('');
      setDoctorNotes('');
      setModalType('');
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating appointment');
    }
  };

  const upcomingApts = appointments.filter(a => a.status === 'Scheduled');
  const pastApts = appointments.filter(a => a.status !== 'Scheduled');

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome, Dr. {user.name}</h1>
            <p className="mt-2 text-slate-600">Manage your patients and schedule.</p>
          </div>
          <div className="hidden sm:flex bg-blue-50 text-blue-700 p-4 rounded-xl items-center gap-6">
             <div className="flex items-center">
                <Calendar className="mr-3 h-6 w-6 text-blue-500" />
                <div>
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">Upcoming</p>
                    <p className="text-2xl font-bold">{upcomingApts.length}</p>
                </div>
             </div>
             <div className="w-px h-10 bg-blue-200"></div>
             <div className="flex items-center">
                <CheckCircle2 className="mr-3 h-6 w-6 text-blue-500" />
                <div>
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">Completed</p>
                    <p className="text-2xl font-bold">{pastApts.length}</p>
                </div>
             </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Upcoming Appointments Section */}
            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-blue-600" /> Upcoming Appointments
              </h2>
              {upcomingApts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-500">No upcoming appointments scheduled.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {upcomingApts.map((apt) => (
                    <div key={apt._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all hover:shadow-md">
                      <div className="flex items-start">
                        <div className="bg-blue-50 p-3 rounded-full mr-4 shrink-0">
                          <UserIcon className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-lg font-bold text-slate-900">{apt.patient.name}</p>
                          <div className="mt-1 flex flex-wrap items-center text-sm text-slate-600 gap-y-2">
                            <span className="flex items-center mr-4"><Calendar className="mr-1.5 h-4 w-4 text-slate-400" />{apt.date}</span>
                            <span className="flex items-center mr-4"><Clock className="mr-1.5 h-4 w-4 text-slate-400" />{apt.time}</span>
                            {apt.paymentStatus === 'Success' && (
                              <span className="flex items-center text-green-600 bg-green-50 px-2 py-0.5 rounded text-xs font-medium"><CheckCircle2 className="w-3 h-3 mr-1" /> Paid</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col sm:items-end gap-2 shrink-0">
                        {apt.meetingLink ? (
                          <div className="text-sm text-green-600 flex items-center font-medium bg-green-50 px-3 py-1.5 rounded-lg border border-green-100">
                            <Video className="w-4 h-4 mr-2" /> Link Provided
                          </div>
                        ) : (
                          <button 
                            onClick={() => { setActiveApt(apt); setModalType('link'); }}
                            className="text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 py-1.5 px-3 rounded-lg font-medium transition-colors flex items-center border border-blue-200"
                          >
                            <Video className="w-4 h-4 mr-2" /> Add Meeting Link
                          </button>
                        )}
                        <button 
                          onClick={() => { setActiveApt(apt); setModalType('notes'); }}
                          className="text-sm bg-slate-900 hover:bg-slate-800 text-white py-1.5 px-3 rounded-lg font-medium transition-colors flex items-center shadow-sm"
                        >
                          <FileText className="w-4 h-4 mr-2" /> Complete & Add Notes
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Past Appointments Section */}
            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2 text-slate-400" /> Appointment History
              </h2>
              {pastApts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-500">No past appointments found.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {pastApts.map((apt) => (
                    <div key={apt._id} className="bg-white p-6 rounded-2xl border border-slate-100">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 border-b border-slate-50 pb-4">
                        <div className="flex items-center">
                          <p className="font-bold text-slate-900 mr-3">{apt.patient.name}</p>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${apt.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {apt.status}
                          </span>
                        </div>
                        <div className="text-sm text-slate-500 flex items-center mt-2 sm:mt-0">
                          <Calendar className="mr-1.5 h-4 w-4" />{apt.date} at {apt.time}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Doctor's Notes</p>
                        <p className="text-slate-700 text-sm bg-slate-50 p-4 rounded-xl italic border border-slate-100">
                          {apt.doctorNotes || "No notes provided."}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Modals */}
      {activeApt && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900 flex items-center">
                {modalType === 'link' ? <Video className="w-5 h-5 mr-2 text-blue-600" /> : <FileText className="w-5 h-5 mr-2 text-slate-900" />}
                {modalType === 'link' ? 'Add Meeting Link' : 'Complete Appointment'}
              </h3>
              <button onClick={() => {setActiveApt(null); setModalType('');}} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleUpdateAppointment} className="p-6">
              <div className="mb-4">
                <p className="text-sm text-slate-600 mb-1">Patient: <span className="font-semibold text-slate-900">{activeApt.patient.name}</span></p>
                <p className="text-xs text-slate-500">{activeApt.date} at {activeApt.time}</p>
              </div>

              {modalType === 'link' ? (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Virtual Meeting URL</label>
                  <input 
                    type="url" required placeholder="https://zoom.us/j/..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={meetingLink} onChange={e => setMeetingLink(e.target.value)}
                  />
                  <p className="text-xs text-slate-500 mt-2">Paste a Google Meet, Zoom, or Teams link here.</p>
                </div>
              ) : (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Patient Records / Notes</label>
                  <textarea 
                    required rows="4" placeholder="Enter prescription, diagnosis, or general notes here..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-slate-900 outline-none resize-none"
                    value={doctorNotes} onChange={e => setDoctorNotes(e.target.value)}
                  ></textarea>
                  <p className="text-xs text-slate-500 mt-2">These notes will be permanently saved to the patient's history.</p>
                </div>
              )}

              <div className="flex gap-3">
                <button type="button" onClick={() => {setActiveApt(null); setModalType('');}} className="flex-1 py-2 px-4 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors">Cancel</button>
                <button type="submit" className={`flex-1 py-2 px-4 rounded-lg text-white font-medium transition-colors flex items-center justify-center ${modalType === 'link' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-900 hover:bg-slate-800'}`}>
                  <Send className="w-4 h-4 mr-2" /> Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
