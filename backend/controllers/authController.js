const generateToken = require('../utils/generateToken');
exports.login = async (req, res) => {
  const { email } = req.body;
  // Mock auth logic
  const token = generateToken('mock-user-id');
  res.json({ success: true, data: { token, email, role: 'donor' } });
};
