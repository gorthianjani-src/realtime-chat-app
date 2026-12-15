const jwt = require("jsonwebtoken");

// Runs before protected routes. Checks the token sent in the request header.
module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || ""; // looks like: "Bearer <token>"
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "No token, access denied" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};