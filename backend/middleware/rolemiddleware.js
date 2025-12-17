module.exports = (role) => {
  return (req, res, next) => {
    // console.log(`Role Check: User Role '${req.user.role}' vs Required '${role}'`);
    if (!req.user.role || req.user.role.toLowerCase() !== role.toLowerCase()) {
      console.log(`Access Denied: User role '${req.user.role}' does not match required '${role}'`);
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};
