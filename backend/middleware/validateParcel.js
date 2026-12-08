module.exports = (req, res, next) => {
  const { destinationCity, weightKg, serviceType = 'standard' } = req.body;
  if (typeof destinationCity !== 'string' || !destinationCity.trim() || typeof weightKg !== 'number' || !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30 || !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'Provide destinationCity, numeric weightKg (0.1–30), and standard or express serviceType' });
  }
  next();
};
