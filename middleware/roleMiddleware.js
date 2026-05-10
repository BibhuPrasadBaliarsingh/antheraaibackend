const { errorResponse } = require('../utils/response');

const roleMiddleware = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return errorResponse(res, 403, 'Forbidden: insufficient permissions');
  }
  next();
};

module.exports = roleMiddleware;
