// Unknown /api addresses get a JSON answer instead of an HTML page
export function apiNotFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

// Any crash inside a route ends up here instead of hanging the request
export function errorHandler(err, req, res, next) {
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: 'Bad request' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}
