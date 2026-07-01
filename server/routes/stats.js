const express = require('express');
const Patient = require('../models/Patient');
const Visit = require('../models/Visit');
const auth = require('../middleware/auth');

const router = express.Router();

// Get daily stats
router.get('/daily', auth, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    
    const nextDate = new Date(targetDate);
    nextDate.setDate(nextDate.getDate() + 1);
    
    // Get patient counts by status
    const patientsStats = await Patient.aggregate([
      {
        $match: {
          doctor: req.doctor._id,
          visitDate: { $gte: targetDate, $lt: nextDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get total collection
    const collectionStats = await Visit.aggregate([
      {
        $match: {
          doctor: req.doctor._id,
          date: { $gte: targetDate, $lt: nextDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$fees' }
        }
      }
    ]);
    
    // Format the response
    const stats = {
      total: 0,
      waiting: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
      collection: collectionStats[0]?.total || 0
    };
    
    patientsStats.forEach(stat => {
      stats.total += stat.count;
      if (stat._id === 'waiting') stats.waiting = stat.count;
      if (stat._id === 'in-progress') stats.inProgress = stat.count;
      if (stat._id === 'completed') stats.completed = stat.count;
      if (stat._id === 'cancelled') stats.cancelled = stat.count;
    });
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get daily stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching daily stats'
    });
  }
});

// Get analytics data with filters
router.get('/analytics', auth, async (req, res) => {
  try {
    const { startDate, endDate, groupBy } = req.query;
    
    let matchStage = { doctor: req.doctor._id };
    
    // Date filter
    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      
      matchStage.date = { $gte: start, $lte: end };
    }
    
    let groupStage;
    switch (groupBy) {
      case 'day':
        groupStage = {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          totalFees: { $sum: '$fees' },
          patientCount: { $sum: 1 }
        };
        break;
      case 'month':
        groupStage = {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          totalFees: { $sum: '$fees' },
          patientCount: { $sum: 1 }
        };
        break;
      case 'year':
        groupStage = {
          _id: { $dateToString: { format: '%Y', date: '$date' } },
          totalFees: { $sum: '$fees' },
          patientCount: { $sum: 1 }
        };
        break;
      default:
        groupStage = {
          _id: null,
          totalFees: { $sum: '$fees' },
          patientCount: { $sum: 1 }
        };
    }
    
    const analytics = await Visit.aggregate([
      { $match: matchStage },
      { $group: groupStage },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      success: true,
      analytics
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching analytics'
    });
  }
});

module.exports = router;