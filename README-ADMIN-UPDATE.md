# COSMOS Admin Dashboard update

## Added
- Sidebar navigation for Overview, Manuscript Management, Create Journal Issue, Create Reviewer Account, and Previous Volumes & Issues.
- Admin-only historical archive PDF upload (one combined PDF; year range must end by 2024; maximum file size 100 MB).
- Public Archives page displays uploaded historical PDFs with view/download links.
- Admin can view and delete uploaded historical archives.

## Run locally
1. In `server`, install dependencies with `npm install`, configure the server `.env`, then run `npm start` (or `npm run dev`).
2. In `client`, run `npm install`, set `VITE_API_URL` in the client environment to the API base URL (for example `http://localhost:5000/api`), then run `npm run dev` or `npm run build`.

## Important deployment note
The API currently stores manuscript and historical archive files in the server's local `uploads` directory. On hosting platforms with ephemeral filesystems (including standard Render web-service storage), uploaded PDFs can be lost when the service is redeployed or restarted. Before production use, mount persistent storage at the server `uploads` directory or change the upload implementation to durable object storage. Do not treat the temporary filesystem as permanent archive storage.

The project ZIP intentionally excludes `node_modules`, generated `client/dist`, and local `.env` files. Reinstall dependencies and rebuild the client in your environment.
