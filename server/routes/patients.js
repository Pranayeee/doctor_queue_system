const express = require('express');
const { body, validationResult } = require('express-validator');
const Patient = require('../models/Patient');
const Visit = require('../models/Visit');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all patients for a doctor with optional date filter
router.get('/', auth, async (req, res) => {
  try {
    const { date, status } = req.query;
    let filter = { doctor: req.doctor._id };
    
    // Filter by date if provided
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      
      filter.visitDate = { $gte: startDate, $lt: endDate };
    }
    
    // Filter by status if provided
    if (status) {
      filter.status = status;
    }
    
    const patients = await Patient.find(filter)
      .sort({ queuePosition: 1, createdAt: 1 })
      .populate('doctor', 'name specialization');
    
    res.json({
      success: true,
      patients
    });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching patients'
    });
  }
});

// Get a specific patient
router.get('/:id', auth, async (req, res) => {
  try {
    const patient = await Patient.findOne({
      _id: req.params.id,
      doctor: req.doctor._id
    }).populate('doctor', 'name specialization');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    // Get visit history
    const visits = await Visit.find({
      patient: patient._id,
      doctor: req.doctor._id
    }).sort({ date: -1 });
    
    res.json({
      success: true,
      patient: {
        ...patient.toObject(),
        visitHistory: visits
      }
    });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching patient'
    });
  }
});

// Add a new patient
router.post('/', [
  auth,
  body('name').trim().notEmpty().withMessage('Patient name is required'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Gender is required'),
  body('age').isInt({ min: 0 }).withMessage('Age must be a positive number'),
  body('complaint').trim().notEmpty().withMessage('Complaint is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const { name, gender, age, phone, complaint } = req.body;
    
    // Get the highest queue position for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const lastPatient = await Patient.findOne({
      doctor: req.doctor._id,
      visitDate: { $gte: today, $lt: tomorrow }
    }).sort({ queuePosition: -1 });
    
    const queuePosition = lastPatient ? lastPatient.queuePosition + 1 : 1;
    
    // Create new patient
    const patient = new Patient({
      name,
      gender,
      age,
      phone,
      complaint,
      queuePosition,
      doctor: req.doctor._id
    });
    
    await patient.save();
    await patient.populate('doctor', 'name specialization');
    
    res.status(201).json({
      success: true,
      message: 'Patient added successfully',
      patient
    });
  } catch (error) {
    console.error('Add patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding patient'
    });
  }
});

// Update patient status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, doctor: req.doctor._id },
      { status },
      { new: true, runValidators: true }
    ).populate('doctor', 'name specialization');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Patient status updated successfully',
      patient
    });
  } catch (error) {
    console.error('Update patient status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating patient status'
    });
  }
});

// Complete patient visit
router.post('/:id/complete', auth, async (req, res) => {
  try {
    const { fees, diagnosis, prescription } = req.body;
    
    const patient = await Patient.findOne({
      _id: req.params.id,
      doctor: req.doctor._id
    });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    // Create visit record
    const visit = new Visit({
      complaint: patient.complaint,
      diagnosis,
      prescription,
      fees,
      doctor: req.doctor._id,
      patient: patient._id
    });
    
    await visit.save();
    
    // Update patient status
    patient.status = 'completed';
    patient.fees = fees;
    await patient.save();
    
    res.json({
      success: true,
      message: 'Patient visit completed successfully'
    });
  } catch (error) {
    console.error('Complete visit error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error completing visit'
    });
  }
});

module.exports = router;