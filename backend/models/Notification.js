class Notification {
  constructor(id, data) {
    this.id = id; Object.assign(this, data);
  }
}
module.exports = Notification;
