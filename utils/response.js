const successResponse = (res, status, message, data = {}) =>
  res.status(status).json({ success: true, message, data });

const errorResponse = (res, status, message) =>
  res.status(status).json({ success: false, message, data: {} });

module.exports = { successResponse, errorResponse };
