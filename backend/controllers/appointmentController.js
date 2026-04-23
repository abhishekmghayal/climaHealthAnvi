const Appointment = require('../models/Appointment');

// @desc    Book an appointment
// @route   POST /api/appointments
// @access  Private (Patient)
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, paymentStatus } = req.body;

    // Check if slot is already booked for that doctor
    const existingAppointment = await Appointment.findOne({ doctor: doctorId, date, time });
    
    if (existingAppointment) {
      return res.status(400).json({ message: 'This slot is already booked' });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date,
      time,
      paymentStatus: paymentStatus || 'Pending'
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get appointments for logged in user (patient or doctor)
// @route   GET /api/appointments
// @access  Private
exports.getAppointments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') {
      query.patient = req.user._id;
    } else if (req.user.role === 'doctor') {
      query.doctor = req.user._id;
    }

    const appointments = await Appointment.find(query)
      .populate('doctor', 'name specialty')
      .populate('patient', 'name')
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update an appointment (Status, Meeting Link, Notes)
// @route   PUT /api/appointments/:id
// @access  Private (Doctor)
exports.updateAppointment = async (req, res) => {
  try {
    let appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Ensure only the assigned doctor can update it
    if (appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to update this appointment' });
    }

    const { status, meetingLink, doctorNotes } = req.body;

    if (status) appointment.status = status;
    if (meetingLink) appointment.meetingLink = meetingLink;
    if (doctorNotes) appointment.doctorNotes = doctorNotes;

    await appointment.save();

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
