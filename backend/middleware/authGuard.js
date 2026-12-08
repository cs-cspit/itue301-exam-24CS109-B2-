const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  try {
    const match = /^Bearer (\S+)$/.exec(req.headers.authorization || '');
    if (!match) throw new Error();
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!payload.id || !payload.role) throw new Error();
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch { res.status(401).json({ success: false, message: 'Missing, invalid or expired token' }); }
};
