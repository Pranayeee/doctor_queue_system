const express = require('express');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Visit = require('../models/Visit');
const auth = require('../middleware/auth');

const router = express.Router();

// Get doctor dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Get today's patients count by status
    const patientsStats = await Patient.aggregate([
      {
        $match: {
          doctor: req.doctor._id,
          visitDate: { $gte: today, $lt: tomorrow }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Calculate total collection for today
    const collectionStats = await Visit.aggregate([
      {
        $match: {
          doctor: req.doctor._id,
          date: { $gte: today, $lt: tomorrow }
        }
      },
      {
        $group: {
          _id: null,
          totalFees: { $sum: '$fees' }
        }
      }
    ]);
    
    // Format the response
    const stats = {
      total: 0,
      waiting: 0,
      inProgress: 0,
      completed: 0,
      collection: collectionStats[0]?.totalFees || 0
    };
    
    patientsStats.forEach(stat => {
      stats.total += stat.count;
      if (stat._id === 'waiting') stats.waiting = stat.count;
      if (stat._id === 'in-progress') stats.inProgress = stat.count;
      if (stat._id === 'completed') stats.completed = stat.count;
    });
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard stats'
    });
  }
});

// Update doctor profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, specialization, dndMode } = req.body;
    
    const doctor = await Doctor.findByIdAndUpdate(
      req.doctor._id,
      { name, specialization, dndMode },
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      doctor
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating profile'
    });
  }
});

module.exports = router;