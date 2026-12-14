import React, { useEffect, useState } from "react";
import { Chip, Divider, List, ListItemButton, ListItemText } from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList() {
  const [users, setUsers] = useState([]);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // pathname trong danh sách phụ thuộc: tải lại khi đổi trang -> số ảnh/comment luôn mới
  useEffect(() => {
    fetchModel("/user/list")
      .then(setUsers)
      .catch(() => setUsers([]));
  }, [pathname]);

  return (
    <List component="nav">
      {users.map((user) => (
        <React.Fragment key={user._id}>
          <ListItemButton
            component={Link}
            to={`/users/${user._id}`}
            selected={pathname.includes(user._id)}
          >
            <ListItemText primary={`${user.first_name} ${user.last_name}`} />
            <Chip
              size="small"
              label={user.photo_count}
              sx={{ bgcolor: "green", color: "white", mr: 1 }}
            />
            <Chip
              size="small"
              label={user.comment_count}
              sx={{ bgcolor: "red", color: "white" }}
              onClick={(event) => {
                event.preventDefault(); // không cho thẻ Link bên ngoài chuyển sang /users/:id
                navigate(`/comments/${user._id}`);
              }}
            />
          </ListItemButton>
          <Divider />
        </React.Fragment>
      ))}
    </List>
  );
}

export default UserList;
