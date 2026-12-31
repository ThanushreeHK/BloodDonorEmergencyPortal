/**
 * @file bloodCompatibility.js
 * @description Core blood-group compatibility and donor eligibility rules.
 */

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

/**
 * Compatibility map: recipient group -> array of donor groups that can give to them.
 */
const COMPATIBILITY_MAP = {
  'A+':  ['A+', 'A-', 'O+', 'O-'],
  'A-':  ['A-', 'O-'],
  'B+':  ['B+', 'B-', 'O+', 'O-'],
  'B-':  ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'O+':  ['O+', 'O-'],
  'O-':  ['O-'],
};

function canDonate(donorGroup, recipientGroup) {
  if (!BLOOD_GROUPS.includes(donorGroup) || !BLOOD_GROUPS.includes(recipientGroup)) {
    return false;
  }
  return COMPATIBILITY_MAP[recipientGroup].includes(donorGroup);
}

function getCompatibleDonors(recipientGroup) {
  return COMPATIBILITY_MAP[recipientGroup] || [];
}

function isEligibleByDate(lastDonationDate, minDays = 90) {
  if (!lastDonationDate) return true;
  const last = new Date(lastDonationDate);
  if (Number.isNaN(last.getTime())) return false;
  const diffMs = Date.now() - last.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays >= minDays;
}

module.exports = {
  BLOOD_GROUPS,
  COMPATIBILITY_MAP,
  canDonate,
  getCompatibleDonors,
  isEligibleByDate,
};
