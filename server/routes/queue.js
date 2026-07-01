const express = require('express');
const Patient = require('../models/Patient');
const auth = require('../middleware/auth');

const router = express.Router();

// Get queue for today
router.get('/', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const patients = await Patient.find({
      doctor: req.doctor._id,
      visitDate: { $gte: today, $lt: tomorrow },
      status: { $in: ['waiting', 'in-progress'] }
    }).sort({ queuePosition: 1 }).populate('doctor', 'name specialization');
    
    res.json({
      success: true,
      patients
    });
  } catch (error) {
    console.error('Get queue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching queue'
    });
  }
});

// Move patient in queue
router.put('/:id/move', auth, async (req, res) => {
  try {
    const { direction } = req.body; // 'up' or 'down'
    
    const patient = await Patient.findOne({
      _id: req.params.id,
      doctor: req.doctor._id,
      status: 'waiting'
    });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found in queue'
      });
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Get all waiting patients for today
    const waitingPatients = await Patient.find({
      doctor: req.doctor._id,
      visitDate: { $gte: today, $lt: tomorrow },
      status: 'waiting'
    }).sort({ queuePosition: 1 });
    
    // Find current patient index
    const currentIndex = waitingPatients.findIndex(p => p._id.toString() === patient._id.toString());
    
    if (direction === 'up' && currentIndex > 0) {
      // Swap with previous patient
      const tempPosition = waitingPatients[currentIndex].queuePosition;
      waitingPatients[currentIndex].queuePosition = waitingPatients[currentIndex - 1].queuePosition;
      waitingPatients[currentIndex - 1].queuePosition = tempPosition;
      
      await waitingPatients[currentIndex].save();
      await waitingPatients[currentIndex - 1].save();
    } else if (direction === 'down' && currentIndex < waitingPatients.length - 1) {
      // Swap with next patient
      const tempPosition = waitingPatients[currentIndex].queuePosition;
      waitingPatients[currentIndex].queuePosition = waitingPatients[currentIndex + 1].queuePosition;
      waitingPatients[currentIndex + 1].queuePosition = tempPosition;
      
      await waitingPatients[currentIndex].save();
      await waitingPatients[currentIndex + 1].save();
    }
    
    res.json({
      success: true,
      message: 'Patient moved successfully'
    });
  } catch (error) {
    console.error('Move patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error moving patient'
    });
  }
});

// Accept patient (move to in-progress)
router.put('/:id/accept', auth, async (req, res) => {
  try {
    // First, set any other in-progress patient to completed
    await Patient.updateMany(
      {
        doctor: req.doctor._id,
        status: 'in-progress'
      },
      { status: 'completed' }
    );
    
    // Set the selected patient to in-progress
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, doctor: req.doctor._id },
      { status: 'in-progress' },
      { new: true }
    ).populate('doctor', 'name specialization');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Patient accepted successfully',
      patient
    });
  } catch (error) {
    console.error('Accept patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error accepting patient'
    });
  }
});

module.exports = router;