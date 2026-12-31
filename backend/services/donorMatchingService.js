const { canDonate } = require('../utils/bloodCompatibility');

const ELIGIBILITY_DAYS = 90;

/**
 * Returns true if donor is eligible by date (>= 90 days since last donation)
 */
function isEligibleByDate(donor, now = new Date()) {
  if (!donor.lastDonationDate) return true;
  const last = new Date(donor.lastDonationDate);
  if (isNaN(last.getTime())) return true;
  const daysSince = (now - last) / (1000 * 60 * 60 * 24);
  return daysSince >= ELIGIBILITY_DAYS;
}

/**
 * Matching logic: compatible blood group + same city + isAvailable + consent + eligible
 */
function findMatches(request, donors) {
  return donors.filter(donor =>
    donor.city && request.city &&
    donor.city.trim().toLowerCase() === request.city.trim().toLowerCase() &&
    donor.isAvailable &&
    donor.consent &&
    canDonate(donor.bloodGroup, request.bloodGroup) &&
    isEligibleByDate(donor)
  );
}

module.exports = { findMatches, isEligibleByDate, ELIGIBILITY_DAYS };