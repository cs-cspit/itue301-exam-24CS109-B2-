module.exports = (req, res, next) => {
  const start = performance.now();
  const path = req.originalUrl.split('?')[0];
  res.on('finish', () => console.log(`[${req.method}] [${path}] [${res.statusCode}] [${(performance.now() - start).toFixed(2)} ms]`));
  next();
};
