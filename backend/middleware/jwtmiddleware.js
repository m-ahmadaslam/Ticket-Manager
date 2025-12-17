const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  // console.log('Auth Header:', authHeader); // Debug log

  // Check token existence
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: Missing or invalid header' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // console.log('Decoded User:', decoded);
    req.user = decoded; // attach user id to request
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};
