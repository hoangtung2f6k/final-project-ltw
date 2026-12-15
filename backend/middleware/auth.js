const jwt = require("jsonwebtoken");

function verifyToken(request, response, next) {
  const header = request.headers["authorization"];
  if (!header) {
    return response.status(401).send("Unauthorized: please log in");
  }

  const token = header.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return response.status(401).send("Unauthorized: invalid token");
    }
    request.userId = decoded.userId;
    next();
  });
}

module.exports = verifyToken;
