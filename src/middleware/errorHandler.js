// Centralised error handler – catches anything passed to next(err)
function errorHandler(err, req, res, _next) {
  console.error(`[ERROR] ${req.method} ${req.path} –`, err.message);
  res.status(err.status || 500).json({
    success: false,
    error:   err.message || 'Internal Server Error',
  });
}

// 404 handler for unmatched routes
function notFound(req, res) {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found` });
}

module.exports = { errorHandler, notFound };
