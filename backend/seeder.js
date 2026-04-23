const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const doctors = [
  {
    name: 'Sarah Jenkins',
    email: 'sarah@climahealth.com',
    password: 'password123',
    role: 'doctor',
    specialty: 'Cardiologist',
    qualification: 'MD, FACC',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=256&auto=format&fit=crop'
  },
  {
    name: 'Michael Chen',
    email: 'michael@climahealth.com',
    password: 'password123',
    role: 'doctor',
    specialty: 'Neurologist',
    qualification: 'MD, PhD',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=256&auto=format&fit=crop'
  },
  {
    name: 'Emily Rodriguez',
    email: 'emily@climahealth.com',
    password: 'password123',
    role: 'doctor',
    specialty: 'Pediatrician',
    qualification: 'MD, FAAP',
    image: 'https://images.unsplash.com/photo-1594824432258-0056637e192c?q=80&w=256&auto=format&fit=crop'
  },
  {
    name: 'James Wilson',
    email: 'james@climahealth.com',
    password: 'password123',
    role: 'doctor',
    specialty: 'Orthopedist',
    qualification: 'MD',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=256&auto=format&fit=crop'
  }
];

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    // Optional: Clear existing doctors
    // await User.deleteMany({ role: 'doctor' });

    for (const doc of doctors) {
      const exists = await User.findOne({ email: doc.email });
      if (!exists) {
        await User.create(doc);
        console.log(`Added Dr. ${doc.name}`);
      } else {
        console.log(`Dr. ${doc.name} already exists. Updating image...`);
        exists.image = doc.image;
        await exists.save();
      }
    }
    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedDoctors();
