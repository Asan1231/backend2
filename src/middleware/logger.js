function logger(req, res, next) {
  const startedAt = new Date();

  res.on('finish', () => {
    const duration = Date.now() - startedAt.getTime();
    const shortId = req.id.slice(0, 8);
    console.log(
      `[${startedAt.toISOString()}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
    );
  });

  next();
}

module.exports = logger;
