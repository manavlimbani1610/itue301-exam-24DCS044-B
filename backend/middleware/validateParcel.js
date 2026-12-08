const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

/**
 * Validates POST /api/v1/parcels request body before any database call.
 */
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    errors.push('originHubId is required');
  }

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    errors.push('destinationCity must be a non-empty string');
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg)) {
    errors.push('weightKg must be a valid number');
  }

  if (serviceType !== undefined && !ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    errors.push('serviceType must be either standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join('; '),
      errors,
    });
  }

  return next();
};

module.exports = validateParcel;
