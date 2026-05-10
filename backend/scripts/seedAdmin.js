const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');

const run = async () => {
  const name = process.env.ADMIN_NAME || 'Admin User';
  const email = process.env.ADMIN_EMAIL || 'admin@crm.local';
  const password = process.env.ADMIN_PASSWORD || 'admin123';

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }

  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
    process.exit(0);
  }

  await User.create({ name, email, password });
  console.log(`Admin seeded: ${email}`);
  process.exit(0);
};

run().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});