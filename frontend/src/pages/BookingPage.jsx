import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Calendar as CalendarIcon, Clock, CreditCard, Stethoscope, MapPin, CheckCircle2 } from 'lucide-react';

const BookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [step, setStep] = useState(1); // 1: Select slot, 2: Payment
  const [isProcessing, setIsProcessing] = useState(false);

  // Fake time slots
  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', 
    '02:00 PM', '03:00 PM', '04:00 PM'
  ];

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` }
        };
        const res = await axios.get(`http://localhost:5000/api/doctors/${id}`, config);
        setDoctor(res.data);
      } catch (error) {
        toast.error('Error loading doctor details');
        navigate('/patient-dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id, user.token, navigate]);

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!date || !time) {
      toast.error('Please select both date and time');
      return;
    }
    setStep(2);
  };

  const handlePaymentAndBook = async () => {
    setIsProcessing(true);
    
    // Simulate payment delay
    setTimeout(async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` }
        };
        
        await axios.post('http://localhost:5000/api/appointments', {
          doctorId: id,
          date,
          time,
          paymentStatus: 'Success'
        }, config);
        
        setIsProcessing(false);
        navigate('/payment-success');
      } catch (error) {
        setIsProcessing(false);
        toast.error(error.response?.data?.message || 'Error booking appointment');
      }
    }, 2000);
  };

  if (loading) return (
    <div className="min-h-[calc(100vh-64px)] flex justify-center items-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Doctor Info Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-8 flex flex-col md:flex-row gap-6 items-center md:items-start">
          {doctor?.image ? (
            <img src={doctor.image} alt={doctor.name} className="h-24 w-24 rounded-full object-cover shrink-0" />
          ) : (
            <div className="h-24 w-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-4xl font-bold shrink-0">
              {doctor?.name.charAt(0)}
            </div>
          )}
          <div className="text-center md:text-left flex-1">
            <h1 className="text-2xl font-bold text-slate-900">{doctor?.name}</h1>
            <p className="text-blue-600 font-medium text-lg mt-1 mb-3">{doctor?.specialty}</p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start text-sm text-slate-600">
              <span className="flex items-center"><Stethoscope className="w-4 h-4 mr-1.5" /> {doctor?.qualification}</span>
              <span className="flex items-center"><MapPin className="w-4 h-4 mr-1.5" /> ClimaHealth Clinic</span>
            </div>
          </div>
        </div>

        {step === 1 && (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
              <CalendarIcon className="mr-2 text-blue-600" /> Select Date & Time
            </h2>
            
            <form onSubmit={handleProceedToPayment}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">Select Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-slate-300 placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-slate-700 mb-3">Select Time Slot</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {timeSlots.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setTime(slot)}
                      className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                        time === slot 
                        ? 'bg-blue-600 text-white shadow-md border border-blue-600' 
                        : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all text-lg flex justify-center items-center"
              >
                Proceed to Payment
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
              <CreditCard className="mr-2 text-blue-600" /> Payment Details
            </h2>
            
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 mb-8">
              <h3 className="font-semibold text-slate-900 mb-4 border-b border-slate-200 pb-2">Booking Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-600">Doctor:</span> <span className="font-medium text-slate-900">{doctor?.name}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Date:</span> <span className="font-medium text-slate-900">{date}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Time:</span> <span className="font-medium text-slate-900">{time}</span></div>
                <div className="pt-3 border-t border-slate-200 flex justify-between text-base">
                  <span className="font-semibold text-slate-900">Total Fee:</span> 
                  <span className="font-bold text-blue-600">$150.00</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-8">
               {/* Fake credit card form visual only */}
               <div>
                 <label className="block text-xs font-medium text-slate-500 mb-1">Card Number</label>
                 <input type="text" disabled placeholder="•••• •••• •••• ••••" className="w-full bg-slate-100 border-slate-200 rounded-lg px-3 py-2 text-slate-400 cursor-not-allowed" />
               </div>
               <div className="flex gap-4">
                 <div className="flex-1">
                   <label className="block text-xs font-medium text-slate-500 mb-1">Expiry</label>
                   <input type="text" disabled placeholder="MM/YY" className="w-full bg-slate-100 border-slate-200 rounded-lg px-3 py-2 text-slate-400 cursor-not-allowed" />
                 </div>
                 <div className="flex-1">
                   <label className="block text-xs font-medium text-slate-500 mb-1">CVC</label>
                   <input type="text" disabled placeholder="•••" className="w-full bg-slate-100 border-slate-200 rounded-lg px-3 py-2 text-slate-400 cursor-not-allowed" />
                 </div>
               </div>
               <p className="text-xs text-slate-400 mt-2 flex items-center"><CheckCircle2 className="w-3 h-3 mr-1"/> This is a simulated payment flow. No real card needed.</p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(1)}
                disabled={isProcessing}
                className="flex-1 py-3 px-4 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium rounded-xl transition-all"
              >
                Back
              </button>
              <button
                onClick={handlePaymentAndBook}
                disabled={isProcessing}
                className="flex-[2] py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition-all flex justify-center items-center"
              >
                {isProcessing ? (
                  <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div> Processing...</>
                ) : (
                  'Pay & Book Appointment'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingPage;
