# Santa’s Enchanted Christmas World 🎅✨

**One magical world. Many personal Christmas stories. Every mailbox private.**

An interactive, continuous **3D Christmas movie experience** paired with a **real multi-user Java 17+ / Spring Boot / Spring Security (JWT + BCrypt) / MySQL** backend so every user can create their own account, save their personal wishes to Santa, share their unique public link (`/christmas/{slug}`) with friends, and read letters inside their own **strictly private mailbox** across any laptop or phone.

---

## Key Features & Fixes

- **Stable Z-Fighting-Free 3D World** ([EnchantedWorldCanvas.jsx](src/movie/EnchantedWorldCanvas.jsx)):
  - Unified continuous procedural vertex-colored **snow-covered mountain range** (zero overlapping cones or flickering caps!).
  - Non-overlapping raised cottage roof snow caps, raised frozen lake bank, tuned camera clipping planes (`near: 0.5, far: 160`), separated aurora layers, and local-space raycast ornament placement on the giant 3D tree.
- **Magical Village Gift-Delivery Adventure** ([storyScript.js](src/movie/storyScript.js)):
  - Lively animated village inhabitants (*Rabbit Family, Little Fox with Red Scarf, Penguin Friends, Bear Family, Bakery Mouse, Forest Deer Family*).
  - Santa visits each cottage delivering enchanted treasures (*Wishing Star, Moonbeam Pendant, Snowflake Crystal, Eternal Flower, Fairy Dust Bottle, Pocket Galaxy Orb*) before returning to deliver your own special gift!
- **Multi-User Accounts & Private Mailboxes** ([AccountMailboxSheet.jsx](src/wonderland/AccountMailboxSheet.jsx), [AuthController.java](backend/src/main/java/com/algomas/controller/AuthController.java), [PrivateMailboxController.java](backend/src/main/java/com/algomas/controller/PrivateMailboxController.java)):
  - BCrypt password hashing (never plain text).
  - Duplicate email protection (`409 Conflict`).
  - Stateless **JWT auth** via `HttpOnly` cookie + `Bearer` token header for seamless cross-device sessions.
  - Strict backend recipient ownership check on every read, mark-read, favourite, and delete operation.
  - Write-only unique public sharing links (`/christmas/{slug}`) with QR code, Copy Link, and Native Web Share.
  - Spam honeypot + per-IP rate limiting (5/min) on public letter submissions.
  - Personal wishes saved strictly to each logged-in user's account (`POST /api/users/me/wishes`).

---

## Local Development Setup

### 1. Frontend
```bash
npm install
npm run dev
```
Open **`http://127.0.0.1:5173/`**. (Vite automatically proxies `/api/*` → `http://127.0.0.1:8080`.)

### 2. Backend (Spring Boot + MySQL)
```bash
# 1. Create MySQL schema
mysql -u root -p < backend/src/main/resources/schema.sql

# 2. Set environment variables
export DB_URL="jdbc:mysql://localhost:3306/christmas_world?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
export JWT_SECRET="replace-with-at-least-32-random-secret-bytes"
export CORS_ORIGINS="http://localhost:5173,http://127.0.0.1:5173"

# 3. Run API server on port 8080
cd backend
mvn spring-boot:run
```

---

## Production Deployment Guide (Works When Your Laptop Is Off!)

1. **Managed MySQL Database** (e.g., Railway MySQL, PlanetScale, Aiven, or RDS):
   - Create a database named `christmas_world` and run `backend/src/main/resources/schema.sql`.
2. **Deploy Spring Boot Backend** (e.g., Railway, Render, or Fly.io with Java 17+):
   - Build command: `mvn -f backend/pom.xml -DskipTests package`
   - Start command: `java -jar backend/target/algomas-backend-2.0.0.jar`
   - Set env vars:
     - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DRIVER=com.mysql.cj.jdbc.Driver`
     - `JWT_SECRET` (strong random 32+ character string)
     - `COOKIE_SECURE=true` (required for HTTPS cookies!)
     - `CORS_ORIGINS=https://your-frontend-domain.vercel.app`
     - `GEMINI_API_KEY` (optional, server-side only)
3. **Deploy React/Vite Frontend** (e.g., Vercel or Netlify):
   - Build command: `npm run build` / Output dir: `dist`
   - Add SPA rewrite rule so `/christmas/:slug` resolves to `index.html`.
   - Set env var: `VITE_API_BASE_URL=https://your-backend-domain.up.railway.app`
   - See [`.env.example`](.env.example).

> **Note:** No production hosting credentials are configured in this workspace, so the app is verified and built locally here. Deploy using the steps above to keep it online 24/7 over HTTPS across phones and computers.
