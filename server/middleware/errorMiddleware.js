export default function errorMiddleware(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = err.status || 500;
  let message = err.message || 'Unexpected server error';
  let details;
  if (err.name === 'ValidationError') {
    status = 400;
    details = Object.values(err.errors).map(item => item.message);
    message = 'Please check the submitted fields';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid incident ID';
  } else if (err.code === 11000) {
    status = 409;
    message = 'A record with these values already exists';
  }
  if (status >= 500) message = 'A server error occurred';
  res.status(status).json({ success: false, message, ...(details ? { details } : {}) });
}
