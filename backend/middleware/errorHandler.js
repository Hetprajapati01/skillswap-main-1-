export function notFound(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, next) {
  console.error(err);

  const status =
    err.status ||
    (err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);

  res.status(status).json({
    message: status === 500 ? 'Something went wrong' : err.message,
    ...(err.errors && {
      errors: Object.values(err.errors).map((e) => e.message),
    }),
  });
}