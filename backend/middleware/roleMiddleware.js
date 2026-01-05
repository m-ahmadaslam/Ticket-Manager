module.exports = (role) => {
  return (req, res, next) => {

    if (!req.user.role || req.user.role.toLowerCase() !== role.toLowerCase()) {
      console.log(`Access Denied: User role '${req.user.role}' does not match required '${role}'`);
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
    
  };

};

