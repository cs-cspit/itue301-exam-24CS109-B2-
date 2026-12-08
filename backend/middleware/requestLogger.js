module.exports = (req, res, next) => {
  const start = performance.now();
  res.on('finish', () => console.log(`[${req.method}] [${req.path}] [${res.statusCode}] [${(performance.now() - start).toFixed(2)} ms]`));
  next();
};
