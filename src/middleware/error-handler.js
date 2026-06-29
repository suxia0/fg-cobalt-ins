/**
 * Global error handler middleware
 */
export default function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  // Default error response
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'An unexpected error occurred';

  // Handle specific error types
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      status: 'error',
      code: 'INVALID_JSON',
      message: 'Invalid JSON in request body'
    });
  }

  res.status(status).json({
    status: 'error',
    code,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}
