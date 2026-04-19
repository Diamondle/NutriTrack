const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'nutritrack_secret';

const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Cần đăng nhập' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token không hợp lệ' });
    req.user = user;
    next();
  });
};

module.exports = { authenticateToken, JWT_SECRET };
