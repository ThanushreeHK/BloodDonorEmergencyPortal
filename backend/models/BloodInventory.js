const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

class BloodInventory {
  constructor(data = {}) {
    this.hospitalId = data.hospitalId || null;
    this.hospitalName = data.hospitalName || '';
    BLOOD_GROUPS.forEach(bg => { this[bg] = Number(data[bg]) || 0; });
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  validate() {
    const errors = [];
    BLOOD_GROUPS.forEach(bg => {
      if (typeof this[bg] !== 'number' || this[bg] < 0 || !Number.isInteger(this[bg])) {
        errors.push(`${bg}: must be non-negative integer`);
      }
    });
    return { valid: errors.length === 0, errors };
  }

  totalUnits() {
    return BLOOD_GROUPS.reduce((sum, bg) => sum + this[bg], 0);
  }

  lowStockGroups(threshold = 5) {
    return BLOOD_GROUPS.filter(bg => this[bg] < threshold);
  }

  adjust(bloodGroup, delta) {
    if (!BLOOD_GROUPS.includes(bloodGroup)) {
      return { allowed: false, reason: `Invalid blood group: ${bloodGroup}` };
    }
    const previous = this[bloodGroup];
    const next = previous + Number(delta);
    if (next < 0) {
      return { allowed: false, previous, current: previous, reason: 'Cannot go below 0' };
    }
    this[bloodGroup] = next;
    this.updatedAt = new Date().toISOString();
    return { allowed: true, previous, current: next };
  }

  toFirestore() {
    const out = { hospitalName: this.hospitalName, updatedAt: this.updatedAt };
    BLOOD_GROUPS.forEach(bg => { out[bg] = this[bg]; });
    return out;
  }
}

BloodInventory.BLOOD_GROUPS = BLOOD_GROUPS;
module.exports = BloodInventory;
