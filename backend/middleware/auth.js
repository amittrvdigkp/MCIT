const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getPermissionsForRole, PERMISSIONS } = require('../config/permissions');

exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    // Resolve effective permissions (custom permissions take precedence over role defaults)
    const rolePermissions = getPermissionsForRole(req.user.role);
    const customPermissions = req.user.permissions || [];
    req.user.effectivePermissions = [...new Set([...rolePermissions, ...customPermissions])];

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

exports.requirePermission = (...permissions) => {
  return (req, res, next) => {
    const effectivePermissions = req.user.effectivePermissions || [];
    const hasPermission = permissions.every((permission) => effectivePermissions.includes(permission));

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: `User is not authorized to perform this action`
      });
    }
    next();
  };
};
