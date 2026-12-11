const jwt = require("jsonwebtoken");
const User = require("../db/userModel");

function readToken(request) {
  const header = request.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

async function authenticateToken(request, response, next) {
  const token = readToken(request);
  if (!token) return response.status(401).json({ message: "Please log in." });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (_error) {
    return response.status(401).json({ message: "Login expired. Please log in again." });
  }

  try {
    const user = await User.findById(payload.userId).select("_id first_name last_name login_name");
    if (!user) return response.status(401).json({ message: "This account no longer exists." });
    request.currentUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { authenticateToken, readToken };
