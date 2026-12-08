module.exports = (err, req, res, next) => {
  let status = 500, message = 'Internal server error', errors;
  if (err.name === 'ValidationError') { status = 400; message = 'Validation failed'; errors = Object.values(err.errors).map(e => e.message); }
  else if (err.code === 11000) { status = 409; message = 'A record with this unique value already exists'; }
  else if (err.name === 'CastError') { status = 400; message = 'Invalid identifier or field value'; }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Invalid JSON body'; }
  if (status === 500) console.error('[ERROR]', err.message);
  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};
