const jwt = require("jsonwebtoken");

// Middleware kiểm tra đăng nhập (giống hàm verifyToken trong slide "Stateless Authentication").
// Middleware = hàm chạy TRƯỚC hàm xử lý của route. Gọi next() thì request mới đi tiếp.
// Client gửi token trong header:  Authorization: Bearer <token>
function verifyToken(request, response, next) {
  const header = request.headers["authorization"];
  if (!header) {
    return response.status(401).send("Unauthorized: please log in");
  }

  const token = header.split(" ")[1]; // "Bearer abc.def" -> "abc.def"
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return response.status(401).send("Unauthorized: invalid token");
    }
    request.userId = decoded.userId; // id người đang đăng nhập, các route phía sau dùng
    next();
  });
}

module.exports = verifyToken;
