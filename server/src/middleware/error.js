import multer from 'multer';
import { PRIVATE_DIR, PUBLIC_DIR, removeFile } from '../utils/paths.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // If a request failed after files were uploaded, clean them up.
  if (req.files) {
    for (const list of Object.values(req.files)) {
      for (const file of list) removeFile(file.destination === PRIVATE_DIR ? PRIVATE_DIR : PUBLIC_DIR, file.filename);
    }
  }

  let status = err.status || 500;
  let message = err.message || 'Something went wrong';

  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large' : err.message;
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message = `This ${field} is already in use`;
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ message });
}
