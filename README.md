# Photo Sharing Final Project

React photo-sharing app with an Express/Mongoose API. The app implements login/logout, registration with hashed passwords, photo comments, photo uploads, and the Lab 1/2 views.

## Run in GitHub Codespaces

1. Put `DB_URL` and `JWT_SECRET` in the repository's **Codespaces Secrets** before creating the Codespace. `DB_URL` is the MongoDB Atlas connection string. `JWT_SECRET` is a long random string. Never commit either value.
2. Open this repository in a Codespace. The dev container installs the npm workspaces and forwards ports 3000 and 8081.
3. In the Codespace terminal, run `npm run dev`.
4. Open the forwarded **Photo Sharing app** port (3000). The React development server proxies API and image requests to the backend on port 8081.

For local development, copy `backend/.env.example` to `backend/.env`, fill in real values, run `npm install` at the repository root, then run `npm run dev`.

## Sample data

On a new development database only, run `npm run load-data` once to insert the sample users, photos and comments. The loader clears the selected database before inserting data. It gives the sample accounts a generated login name (`first.last`) and the shared demo password `photo123`. Do not run it on a database containing data you need to keep.

You can also register a new account in the app. Passwords are hashed with bcrypt before they are stored.

## Main API routes

| Method and path | Purpose | Login needed |
|---|---|---|
| `POST /admin/login` | Check credentials and return a JWT plus the public user fields | No |
| `POST /admin/logout` | Tell the client to discard its JWT | A valid token; returns 400 otherwise |
| `GET /admin/me` | Validate a saved JWT after a page refresh | Yes |
| `POST /user` | Register a user | No |
| `GET /user/list` | Return sidebar users and counts | Yes |
| `GET /user/:id` | Return one user's public profile | Yes |
| `GET /photosOfUser/:id` | Return photos and populated comment authors | Yes |
| `GET /commentsOfUser/:id` | Return comments written by one user | Yes |
| `POST /commentsOfPhoto/:photo_id` | Add a non-empty comment as the logged-in user | Yes |
| `POST /photos/new` | Upload one image as the logged-in user | Yes |

Protected API calls use `Authorization: Bearer <token>`. Image files are served from `/images` so the browser's `<img>` element can display them.

## Project map

- `frontend/src/App.js`: URL routes and page layout.
- `frontend/src/context/AuthContext.jsx`: current logged-in user and login/logout actions.
- `frontend/src/lib/api.js`: shared HTTP helper; adds the JWT to requests.
- `frontend/src/components/LoginRegister.jsx`: login and registration forms.
- `frontend/src/components/UserPhotos/index.jsx`: photo display and comment form.
- `frontend/src/components/UploadPhoto.jsx`: file selection and upload request.
- `backend/index.js`: Express setup, API mounting and MongoDB startup.
- `backend/middleware/auth.js`: JWT check before protected routes.
- `backend/routes/`: validation and handlers for each API feature.
- `backend/db/`: Mongoose schemas, database connection and sample loader.

See `STUDY_GUIDE.md` for a beginner-friendly feature walkthrough and oral-exam practice.
