/**
 * Computes parcel delivery charge in INR.
 * Rule: ₹50 + ₹20 * weightKg, multiplied by 1.5 for express, rounded to nearest rupee.
 */
const calculateCharge = (weightKg, serviceType = 'standard') => {
  const base = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
};

module.exports = calculateCharge;
