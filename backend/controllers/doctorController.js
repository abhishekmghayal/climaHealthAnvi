const User = require('../models/User');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Private (Patient/Doctor)
exports.getDoctors = async (req, res) => {
  try {
    let query = { role: 'doctor' };
    
    // Filter by specialty if provided
    if (req.query.specialty) {
      query.specialty = { $regex: req.query.specialty, $options: 'i' };
    }

    const doctors = await User.find(query).select('-password');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single doctor
// @route   GET /api/doctors/:id
// @access  Private
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id).select('-password');
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
