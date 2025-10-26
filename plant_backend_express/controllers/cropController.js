const Crop = require('../models/Crop');

exports.createCrop = async (req, res) => {
  try {
    const imageFiles = req.files?.images || [];
    const imageUrls = imageFiles.map(file => file.path); 

    const crop = new Crop({
      ...req.body,
      images: imageUrls,
    });

    await crop.save();
    res.status(201).json(crop);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAllCrops = async (req, res) => {
  const crops = await Crop.find().populate('userid');
  res.json(crops);
};

exports.getCropById = async (req, res) => {
  const crop = await Crop.findById(req.params.id).populate('userid');
  if (!crop) return res.status(404).json({ message: 'Crop not found' });
  res.json(crop);
};

exports.getCropsByUser = async (req, res) => {
  const crops = await Crop.find({ userid: req.params.userid });
  res.json(crops);
};

exports.updateCrop = async (req, res) => {
  try {
    const imageFiles = req.files?.images || [];
    const imageUrls = imageFiles.map(file => file.path);

    const updateData = { ...req.body };

    if (imageUrls.length > 0) {
      // Option 1: Replace all images with new ones
      updateData.images = imageUrls;

      // Option 2 (optional): Add to existing images instead of replacing
      // const crop = await Crop.findById(req.params.id);
      // updateData.images = [...(crop.images || []), ...imageUrls];
    }

    const crop = await Crop.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(crop);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteCrop = async (req, res) => {
  await Crop.findByIdAndDelete(req.params.id);
  res.json({ message: 'Crop deleted' });
};
