require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

const HUBS_DATA = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Express Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Sorting Center',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Rajkot Maintenance Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    for (const hubData of HUBS_DATA) {
      await Hub.findOneAndUpdate(
        { pincode: hubData.pincode, name: hubData.name },
        hubData,
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log('Seeded 4 hubs (including 1 non-operational hub).');

    // Seed a sample delivery agent account for Task 2/3 testing
    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('agent123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded default agent account (agent@swiftparcel.in / agent123).');
    } else {
      console.log('Agent account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
