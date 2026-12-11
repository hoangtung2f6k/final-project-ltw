import React, { useEffect, useState } from "react";
import {
  Chip,
  Divider,
  List,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList() {
  const [users, setUsers] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    fetchModel("/user/list")
      .then((data) => setUsers(data))
      .catch(() => setUsers([]));
  }, []);

  return (
    <div>
      <List component="nav">
        {users.map((item) => {
          const isSelected =
            location.pathname === `/users/${item._id}` ||
            location.pathname.startsWith(`/photos/${item._id}`) ||
            location.pathname === `/comments/${item._id}`;
          return (
            <React.Fragment key={item._id}>
              <ListItemButton
                component={Link}
                to={`/users/${item._id}`}
                selected={isSelected}
              >
                <ListItemText primary={`${item.first_name} ${item.last_name}`} />
                <Chip
                  label={item.photo_count}
                  size="small"
                  sx={{ bgcolor: "green", color: "white", mr: 1 }}
                />
                <Chip
                  label={item.comment_count}
                  size="small"
                  sx={{ bgcolor: "red", color: "white" }}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(`/comments/${item._id}`);
                  }}
                />
              </ListItemButton>
              <Divider />
            </React.Fragment>
          );
        })}
      </List>
    </div>
  );
}

export default UserList;
