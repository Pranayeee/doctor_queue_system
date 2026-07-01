const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Patient name is required'],
    trim: true
  },
  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: ['Male', 'Female', 'Other']
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [0, 'Age cannot be negative']
  },
  phone: {
    type: String,
    trim: true
  },
  complaint: {
    type: String,
    required: [true, 'Complaint is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['waiting', 'in-progress', 'completed', 'cancelled'],
    default: 'waiting'
  },
  queuePosition: {
    type: Number,
    default: 0
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  visitDate: {
    type: Date,
    default: Date.now
  },
  fees: {
    type: Number,
    default: 0,
    min: [0, 'Fees cannot be negative']
  }
}, {
  timestamps: true
});

// Index for better query performance
patientSchema.index({ doctor: 1, visitDate: 1, status: 1 });

module.exports = mongoose.model('Patient', patientSchema);