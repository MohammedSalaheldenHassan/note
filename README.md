**Project**
- **Name**: Note
- **Description**: Simple note/profile backend using Express, Prisma, and Cloudinary for profile image uploads.

**Getting Started**
- **Prereqs**: Node.js (16+), PostgreSQL (or a hosted provider), and a Cloudinary account.
- **Install**: `npm install`
- **Run (dev)**: `npm run dev`

**Environment**
- **Required**: `DATABASE_URL`, `NODE_ENV`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Example `.env` entries:
  - `DATABASE_URL=postgresql://user:pass@host:port/dbname`
  - `CLOUDINARY_CLOUD_NAME=yourcloudname`
  - `CLOUDINARY_API_KEY=yourkey`
  - `CLOUDINARY_API_SECRET=yoursecret`

**Database / Prisma**
- **Generate client** (after installing deps): `npx prisma generate`
- **Run migrations (dev)**: `npx prisma migrate dev --name init` or `npx prisma migrate deploy` for production

**API Overview**
- All profile routes require authentication (JWT in `Authorization: Bearer <TOKEN>` header).
- **Create profile**: `POST /profile` (multipart/form-data)
  - Fields: `userName` (string), `Bio` (string), `profileImage` (file)
  - The server uploads `profileImage` to Cloudinary and stores the resulting URL in the `Profile.profileImage` field.
- **Get profile**: `GET /profile`
- **Update profile**: `PATCH /profile` (multipart/form-data or JSON)

**Quick curl Example (create profile with image)**
```
curl -X POST http://localhost:PORT/profile \
  -H "Authorization: Bearer TOKEN" \
  -F "userName=YourName" \
  -F "Bio=Short bio" \
  -F "profileImage=@/path/to/image.jpg"
```

**Cloudinary Test Script**
- A small test script is included at `scripts/test-cloudinary.js` that uploads a 1x1 PNG using the configured Cloudinary credentials and prints the uploaded URL.
- Run it with the project `.env` loaded: `node -r dotenv/config scripts/test-cloudinary.js`

**Testing**
- There are no automated unit tests included yet. Use the Cloudinary test script above and API curl examples to verify functionality.

**Notes & Next Steps**
- The `Profile` model already has a `profileImage` string field; uploaded Cloudinary URLs are stored there.
- Consider adding automated tests, CI, and environment validation on startup for missing Cloudinary vars.

**Contributing**
- Fork, create a feature branch, add tests, and open a PR.

**License**
- ISC
