const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    source: {
      type: String,
      enum: ['Website', 'LinkedIn', 'Referral', 'Cold Call', 'Other'],
      default: 'Website'
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Converted'],
      default: 'New'
    },
    notes: { type: [noteSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lead', leadSchema);