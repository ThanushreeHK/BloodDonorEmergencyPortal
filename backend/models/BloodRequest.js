class BloodRequest {
  constructor(id, requesterId, bloodGroup, city, hospital, status) {
    this.id = id; this.requesterId = requesterId; this.bloodGroup = bloodGroup; this.city = city; this.hospital = hospital; this.status = status || 'pending'; this.createdAt = new Date();
  }
}
module.exports = BloodRequest;
