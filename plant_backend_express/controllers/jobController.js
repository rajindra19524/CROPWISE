const Job = require('../models/Job');
const mongoose = require('mongoose');


// Create
exports.createJob = async (req, res) => {
  try {
    const job = new Job({
      ...req.body,
      createdBy: req.user.id
    });
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Get all
exports.getAllJobs = async (req, res) => {
  const jobs = await Job.find().populate('createdBy');
  res.json(jobs);
};

// Get by ID
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('createdBy');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete
exports.deleteJob = async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getJobsByUserId = async (req, res) => {
  try {
    const { userid } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userid)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    const jobs = await Job.find({ createdBy: userid })
      .populate('createdBy', 'username email');

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};