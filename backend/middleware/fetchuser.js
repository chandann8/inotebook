const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'inotebook-dev-secret-change-in-prod';

const fetchuser = (req, res, next) => {
  // Read JWT from the "auth-token" request header
  const token = req.header('auth-token');
  if (!token) {
    return res.status(401).json({ error: 'Please authenticate using a valid token' });
  }

  try {
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data.user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Please authenticate using a valid token' });
  }
};

module.exports = fetchuser;