const mongoose = require('mongoose');
require('dotenv').config();

const Lead = require('../models/Lead');

const sampleLeads = [
  {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91-9876500011',
    source: 'Website',
    status: 'New',
    notes: [{ text: 'Filled pricing form and requested callback.' }]
  },
  {
    name: 'Sofia Patel',
    email: 'sofia.patel@example.com',
    phone: '+91-9876500012',
    source: 'LinkedIn',
    status: 'Contacted',
    notes: [{ text: 'Intro call completed. Shared proposal.' }]
  },
  {
    name: 'Rohan Singh',
    email: 'rohan.singh@example.com',
    phone: '+91-9876500013',
    source: 'Referral',
    status: 'Converted',
    notes: [{ text: 'Converted after second demo.' }]
  },
  {
    name: 'Maya Nair',
    email: 'maya.nair@example.com',
    phone: '+91-9876500014',
    source: 'Cold Call',
    status: 'New',
    notes: [{ text: 'Interested in enterprise plan.' }]
  },
  {
    name: 'Kabir Shah',
    email: 'kabir.shah@example.com',
    phone: '+91-9876500015',
    source: 'Other',
    status: 'Contacted',
    notes: [{ text: 'Waiting on internal approval.' }]
  },
  {
    name: 'Anika Roy',
    email: 'anika.roy@example.com',
    phone: '+91-9876500016',
    source: 'Website',
    status: 'Converted',
    notes: [{ text: 'Signed annual plan.' }]
  },
  {
    name: 'Dev Khanna',
    email: 'dev.khanna@example.com',
    phone: '+91-9876500017',
    source: 'LinkedIn',
    status: 'New',
    notes: [{ text: 'Asked for product deck by email.' }]
  },
  {
    name: 'Isha Verma',
    email: 'isha.verma@example.com',
    phone: '+91-9876500018',
    source: 'Referral',
    status: 'Contacted',
    notes: [{ text: 'Follow-up scheduled for Friday.' }]
  },
  {
    name: 'Neel Joshi',
    email: 'neel.joshi@example.com',
    phone: '+91-9876500019',
    source: 'Website',
    status: 'New',
    notes: [{ text: 'Requested WhatsApp communication.' }]
  },
  {
    name: 'Priya Desai',
    email: 'priya.desai@example.com',
    phone: '+91-9876500020',
    source: 'Cold Call',
    status: 'Contacted',
    notes: [{ text: 'Budget discussion pending.' }]
  }
];

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }

  await mongoose.connect(process.env.MONGO_URI);

  let inserted = 0;
  let updated = 0;

  for (const lead of sampleLeads) {
    const existing = await Lead.findOne({ email: lead.email.toLowerCase() });
    if (existing) {
      await Lead.updateOne({ _id: existing._id }, { $set: lead });
      updated += 1;
    } else {
      await Lead.create(lead);
      inserted += 1;
    }
  }

  console.log(`Sample leads seed complete. Inserted: ${inserted}, Updated: ${updated}`);
  process.exit(0);
};

run().catch((error) => {
  console.error('Sample leads seed failed:', error.message);
  process.exit(1);
});