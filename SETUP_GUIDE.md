# 🏋️ Xylofit — Complete Setup, Installation, Running & Testing Guide

> Step-by-step instructions to get both the **backend (FastAPI)** and **frontend (React Native Expo)** running on your machine from scratch.

---

## Table of Contents

1. [Prerequisites — What You Need Installed](#1-prerequisites--what-you-need-installed)
2. [Backend Setup](#2-backend-setup)
   - [2.1 Clone the Repository](#21-clone-the-repository)
   - [2.2 Environment Configuration](#22-environment-configuration)
   - [2.3 Option A: Run with Docker (Recommended)](#23-option-a-run-with-docker-recommended)
   - [2.4 Option B: Run without Docker (Manual)](#24-option-b-run-without-docker-manual)
   - [2.5 Run Database Migrations](#25-run-database-migrations)
   - [2.6 Seed the Database](#26-seed-the-database)
   - [2.7 Verify Backend is Running](#27-verify-backend-is-running)
3. [Frontend Setup](#3-frontend-setup)
   - [3.1 Clone the Mobile Repository](#31-clone-the-mobile-repository)
   - [3.2 Install Dependencies](#32-install-dependencies)
   - [3.3 Configure Environment](#33-configure-environment)
   - [3.4 Run the App](#34-run-the-app)
4. [Testing Guide](#4-testing-guide)
   - [4.1 Backend Tests](#41-backend-tests)
   - [4.2 Frontend Tests](#42-frontend-tests)
   - [4.3 Manual API Testing with Swagger](#43-manual-api-testing-with-swagger)
   - [4.4 Manual API Testing with cURL](#44-manual-api-testing-with-curl)
5. [Elasticsearch Setup & Verification](#5-elasticsearch-setup--verification)
6. [Stripe Setup (Payments)](#6-stripe-setup-payments)
7. [AWS Cognito Setup (Authentication)](#7-aws-cognito-setup-authentication)
8. [Firebase Setup (Push Notifications)](#8-firebase-setup-push-notifications)
9. [OpenAI Setup (AI Recommendations)](#9-openai-setup-ai-recommendations)
10. [Troubleshooting](#10-troubleshooting)
11. [Useful Commands Reference](#11-useful-commands-reference)

---

## 1. Prerequisites — What You Need Installed

Install these tools **before** starting. Click each link for official install instructions.

### Required for Backend

| Tool | Version | How to Install | Verify Installation |
|------|---------|---------------|-------------------|
| **Git** | 2.30+ | [git-scm.com](https://git-scm.com/downloads) | `git --version` |
| **Docker Desktop** | 4.0+ | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/) | `docker --version` |
| **Docker Compose** | 2.0+ | Included with Docker Desktop | `docker compose version` |
| **Python** | 3.11+ | [python.org/downloads](https://www.python.org/downloads/) | `python3 --version` |
| **pip** | 23.0+ | Comes with Python | `pip3 --version` |

### Required for Frontend

| Tool | Version | How to Install | Verify Installation |
|------|---------|---------------|-------------------|
| **Node.js** | 18+ (LTS) | [nodejs.org](https://nodejs.org/) | `node --version` |
| **npm** | 9+ | Comes with Node.js | `npm --version` |
| **Expo CLI** | Latest | `npm install -g expo-cli` | `expo --version` |
| **Expo Go App** | Latest | Install from App Store / Play Store on your phone | Open the app |

### Optional but Recommended

| Tool | Purpose | Install |
|------|---------|---------|
| **VS Code** | Code editor | [code.visualstudio.com](https://code.visualstudio.com/) |
| **Postman** | API testing GUI | [postman.com/downloads](https://www.postman.com/downloads/) |
| **pgAdmin** | Database browser | Included in Docker Compose (see below) |
| **Android Studio** | Android emulator | [developer.android.com/studio](https://developer.android.com/studio) |
| **Xcode** | iOS simulator (Mac only) | App Store → Xcode |

### System Requirements

- **RAM**: Minimum 8GB (Docker + Elasticsearch + PostgreSQL need ~4GB)
- **Disk**: At least 10GB free space
- **OS**: macOS, Windows 10/11, or Linux

---

## 2. Backend Setup

### 2.1 Clone the Repository

Open your terminal and run:

```bash
# Navigate to where you want the project
cd ~/Projects    # or any folder you prefer

# Clone the backend
git clone https://github.com/Hezekiahpilli/xylofit.git

# Enter the project directory
cd xylofit
```

Verify you see the project files:

```bash
ls -la
# You should see: README.md, docker-compose.yml, pyproject.toml, services/, shared/, etc.
```

---

### 2.2 Environment Configuration

```bash
# Create your local environment file from the template
cp .env.example .env
```

Now open `.env` in your editor and update the values:

```bash
# Open in VS Code
code .env

# Or use nano/vim
nano .env
```

**For local development, the defaults work out of the box with Docker.** The key values that are already set correctly:

```env
# These work with Docker Compose — no changes needed
DATABASE_URL=postgresql+asyncpg://xylofit:xylofit_secret@localhost:5432/xylofit_db
REDIS_URL=redis://localhost:6379/0
ELASTICSEARCH_URL=http://localhost:9200
APP_ENV=development
APP_DEBUG=true
```

**Values you should update later (optional for initial setup):**

```env
# Stripe — get test keys from https://dashboard.stripe.com/test/apikeys
STRIPE_SECRET_KEY=your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE

# AWS Cognito — see Section 7 below
COGNITO_USER_POOL_ID=us-east-1_XXXXXXXXX
COGNITO_APP_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx

# OpenAI — get from https://platform.openai.com/api-keys
OPENAI_API_KEY=your_openai_api_key_here
```

---

### 2.3 Option A: Run with Docker (Recommended)

This is the easiest way — one command starts everything.

**Step 1: Make sure Docker Desktop is running**

Open Docker Desktop. Wait until the status icon shows "Docker Desktop is running" (green).

**Step 2: Start all services**

```bash
# From inside the xylofit/ directory
docker compose up -d
```

This command:
- Downloads PostgreSQL 16, Redis 7, Elasticsearch 8 images (first run only, ~2GB)
- Creates the database `xylofit_db`
- Starts all services in the background

**Step 3: Watch the logs to see when it's ready**

```bash
docker compose logs -f api
```

Wait until you see:

```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

Press `Ctrl+C` to stop watching logs (services keep running).

**Step 4: Verify all containers are running**

```bash
docker compose ps
```

You should see all services with status `Up`:

```
NAME              STATUS          PORTS
xf-postgres       Up (healthy)    0.0.0.0:5432->5432/tcp
xf-redis          Up (healthy)    0.0.0.0:6379->6379/tcp
xf-elasticsearch  Up (healthy)    0.0.0.0:9200->9200/tcp
xf-api            Up              0.0.0.0:8000->8000/tcp
```

**Step 5: (Optional) Start pgAdmin for database browsing**

```bash
docker compose --profile tools up -d
```

Then open http://localhost:5050 in your browser:
- **Email**: `admin@xylofit.local`
- **Password**: `admin`
- Add server: Host=`postgres`, Port=`5432`, User=`xylofit`, Password=`xylofit_secret`

---

### 2.4 Option B: Run without Docker (Manual)

Use this if you prefer to run services natively.

**Step 1: Install PostgreSQL**

```bash
# macOS (Homebrew)
brew install postgresql@16
brew services start postgresql@16

# Ubuntu/Debian
sudo apt-get update
sudo apt-get install postgresql-16
sudo systemctl start postgresql

# Windows — download from https://www.postgresql.org/download/windows/
```

Create the database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Run these SQL commands
CREATE USER xylofit WITH PASSWORD 'xylofit_secret';
CREATE DATABASE xylofit_db OWNER xylofit;
GRANT ALL PRIVILEGES ON DATABASE xylofit_db TO xylofit;
\c xylofit_db
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
\q
```

**Step 2: Install Redis**

```bash
# macOS
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis

# Windows — use WSL2 or download from https://github.com/microsoftarchive/redis/releases
```

Verify: `redis-cli ping` should return `PONG`

**Step 3: Install Elasticsearch**

```bash
# macOS
brew tap elastic/tap
brew install elastic/tap/elasticsearch-full
brew services start elasticsearch-full

# Ubuntu/Debian — see https://www.elastic.co/guide/en/elasticsearch/reference/current/deb.html

# Or use Docker just for ES:
docker run -d --name es -p 9200:9200 -e discovery.type=single-node -e xpack.security.enabled=false docker.elastic.co/elasticsearch/elasticsearch:8.14.0
```

Verify: `curl http://localhost:9200` should return a JSON response with version info.

**Step 4: Set up Python virtual environment**

```bash
# Create virtual environment
python3 -m venv venv

# Activate it
# macOS/Linux:
source venv/bin/activate
# Windows:
.\venv\Scripts\activate

# Your prompt should now show (venv)
```

**Step 5: Install Python dependencies**

```bash
pip install -e ".[dev]"
```

This installs all production + development dependencies.

**Step 6: Start the API server**

```bash
uvicorn services.gateway.main:app --host 0.0.0.0 --port 8000 --reload
```

The `--reload` flag enables hot reload — any code change auto-restarts the server.

---

### 2.5 Run Database Migrations

This creates all database tables (users, products, orders, etc.):

```bash
# If using Docker:
docker compose exec api alembic upgrade head

# If running locally (with venv activated):
alembic upgrade head
```

You should see:

```
INFO  [alembic.runtime.migration] Running upgrade  -> 001_initial, Initial schema
INFO  [alembic.runtime.migration] Running upgrade 001_initial -> 002_notifications, Add notification tables
```

**Verify tables were created:**

```bash
# If using Docker:
docker compose exec postgres psql -U xylofit -d xylofit_db -c "\dt"

# If running locally:
psql -U xylofit -d xylofit_db -c "\dt"
```

You should see 12 tables: `users`, `addresses`, `categories`, `products`, `product_variants`, `product_images`, `cart_items`, `orders`, `order_items`, `device_tokens`, `notifications`, and `alembic_version`.

---

### 2.6 Seed the Database

This populates the database with 12 sample products, 6 categories, and 216 product variants:

```bash
# If using Docker:
docker compose exec api python scripts/seed.py

# If running locally (with venv activated):
python scripts/seed.py
```

Expected output:

```
⏳ Seeding database...
  ✓ 6 categories
  ✓ 12 products, 216 variants
  ✓ Elasticsearch: 12 products indexed
✅ Seed complete!
```

If Elasticsearch indexing is skipped, don't worry — you can index manually:

```bash
# If using Docker:
docker compose exec api python scripts/manage_index.py recreate

# If running locally:
python scripts/manage_index.py recreate
```

---

### 2.7 Verify Backend is Running

**Health check:**

```bash
curl http://localhost:8000/health
```

Expected response:

```json
{
  "status": "healthy",
  "services": {
    "database": "up",
    "redis": "up",
    "elasticsearch": "up"
  },
  "version": "1.0.0",
  "environment": "development"
}
```

**Swagger API docs:**

Open in your browser: **http://localhost:8000/docs**

You should see the full interactive API documentation with all endpoints.

**Test product listing:**

```bash
curl http://localhost:8000/api/v1/products | python3 -m json.tool
```

You should see a paginated list of 12 products.

**Test search:**

```bash
curl "http://localhost:8000/api/v1/products/search?q=hoodie" | python3 -m json.tool
```

---

## 3. Frontend Setup

### 3.1 Clone the Mobile Repository

```bash
# Navigate to your projects folder
cd ~/Projects

# Clone the frontend
git clone https://github.com/Hezekiahpilli/xylofit-mobile.git

# Enter the project directory
cd xylofit-mobile
```

---

### 3.2 Install Dependencies

```bash
npm install
```

This installs all packages listed in `package.json` (~100MB). Wait for it to complete.

If you see peer dependency warnings, that's normal with Expo — they're safe to ignore.

---

### 3.3 Configure Environment

```bash
# Create environment file
cp .env.example .env
```

Edit `.env`:

```bash
nano .env
```

Set the API URL based on your setup:

```env
# If backend is running on your computer and testing on:
# — iOS Simulator (Mac): use localhost
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1

# — Android Emulator: use 10.0.2.2 (Android's alias for host machine)
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000/api/v1

# — Physical device on same WiFi: use your computer's local IP
# Find your IP: ifconfig | grep "inet " (Mac/Linux) or ipconfig (Windows)
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.XXX:8000/api/v1
```

---

### 3.4 Run the App

**Option A: Expo Go (Fastest — no build needed)**

```bash
npx expo start
```

This starts the Expo development server. You'll see a QR code in your terminal.

- **On your phone**: Open the Expo Go app → Scan the QR code
- **iOS Simulator** (Mac only): Press `i` in the terminal
- **Android Emulator**: Press `a` in the terminal (requires Android Studio setup)
- **Web browser**: Press `w` in the terminal

**Option B: Development Build (Required for Stripe, native modules)**

```bash
# Install EAS CLI
npm install -g eas-cli

# Create a development build
# For iOS:
npx expo run:ios

# For Android:
npx expo run:android
```

**You should now see the Xylofit app running with:**
- Home screen with product grid
- Bottom tab navigation (Home, Search, Bag, Orders, Account)
- Products loaded from your local backend

---

## 4. Testing Guide

### 4.1 Backend Tests

**Run all tests:**

```bash
# If using Docker:
docker compose exec api pytest -v

# If running locally (with venv activated):
pytest -v
```

Expected output:

```
tests/unit/test_health.py::test_health_endpoint PASSED
tests/unit/test_health.py::test_docs_available_in_dev PASSED
tests/unit/test_health.py::test_404_for_unknown_route PASSED
tests/unit/test_search.py::test_search_endpoint_returns_structure PASSED
tests/unit/test_search.py::test_search_with_filters PASSED
tests/unit/test_search.py::test_autocomplete_requires_query PASSED
tests/unit/test_search.py::test_autocomplete_endpoint PASSED
tests/unit/test_search.py::test_trending_endpoint PASSED
tests/unit/test_search.py::test_similar_endpoint PASSED
tests/unit/test_search.py::test_search_sort_options PASSED
tests/unit/test_search.py::test_search_pagination PASSED

============= 11 passed =============
```

**Run tests with coverage report:**

```bash
# If using Docker:
docker compose exec api pytest --cov=shared --cov=services --cov-report=html -v

# If running locally:
pytest --cov=shared --cov=services --cov-report=html -v
```

Then open `htmlcov/index.html` in your browser to view the coverage report.

**Run a specific test file:**

```bash
pytest tests/unit/test_health.py -v
pytest tests/unit/test_search.py -v
```

**Run tests matching a keyword:**

```bash
pytest -k "search" -v        # All tests with "search" in the name
pytest -k "health" -v        # All tests with "health" in the name
```

**Code linting:**

```bash
# If using Docker:
docker compose exec api ruff check .

# If running locally:
pip install ruff
ruff check .
ruff format --check .
```

---

### 4.2 Frontend Tests

**Type checking:**

```bash
cd xylofit-mobile
npx tsc --noEmit
```

This checks all TypeScript files for type errors without building.

**Lint check:**

```bash
npx eslint . --ext .ts,.tsx
```

---

### 4.3 Manual API Testing with Swagger

The interactive Swagger UI lets you test every endpoint directly in your browser.

**Step 1:** Open http://localhost:8000/docs

**Step 2:** Test public endpoints (no auth needed):

1. Expand **`GET /api/v1/products`** → Click **"Try it out"** → Click **"Execute"**
   - You should see 12 products in the response

2. Expand **`GET /api/v1/products/search`** → Set `q` = `hoodie` → Execute
   - You should see search results with relevance scores

3. Expand **`GET /api/v1/products/autocomplete`** → Set `q` = `sea` → Execute
   - You should see suggestions like "Vital Seamless T-Shirt"

4. Expand **`GET /api/v1/products/trending`** → Execute
   - Returns products sorted by popularity

5. Expand **`GET /api/v1/categories`** → Execute
   - Returns 6 categories

**Step 3:** Test protected endpoints (need JWT):

For local development without Cognito, you can temporarily bypass auth. See Section 7 for full Cognito setup.

---

### 4.4 Manual API Testing with cURL

Copy and paste these commands into your terminal:

**List all products:**

```bash
curl -s http://localhost:8000/api/v1/products | python3 -m json.tool
```

**Get a single product (replace ID with one from the list above):**

```bash
curl -s http://localhost:8000/api/v1/products | python3 -c "
import sys, json
data = json.load(sys.stdin)
if data['items']:
    pid = data['items'][0]['id']
    print(f'First product ID: {pid}')
"
```

Then:

```bash
curl -s http://localhost:8000/api/v1/products/PASTE_ID_HERE | python3 -m json.tool
```

**Search products:**

```bash
# Full-text search
curl -s "http://localhost:8000/api/v1/products/search?q=seamless" | python3 -m json.tool

# Filter by category
curl -s "http://localhost:8000/api/v1/products/search?category_slug=mens-tops" | python3 -m json.tool

# Filter by price range
curl -s "http://localhost:8000/api/v1/products/search?min_price=30&max_price=50" | python3 -m json.tool

# Filter by size and sort by price
curl -s "http://localhost:8000/api/v1/products/search?sizes=M&sort_by=price_asc" | python3 -m json.tool

# On-sale items only
curl -s "http://localhost:8000/api/v1/products/search?on_sale=true" | python3 -m json.tool

# Combined filters
curl -s "http://localhost:8000/api/v1/products/search?q=top&category_slug=womens-tops&in_stock=true&sort_by=rating" | python3 -m json.tool
```

**Autocomplete:**

```bash
curl -s "http://localhost:8000/api/v1/products/autocomplete?q=vit" | python3 -m json.tool
curl -s "http://localhost:8000/api/v1/products/autocomplete?q=jog" | python3 -m json.tool
```

**Trending products:**

```bash
curl -s "http://localhost:8000/api/v1/products/trending?limit=5" | python3 -m json.tool
```

**Similar products:**

```bash
# Get a product ID first, then:
curl -s "http://localhost:8000/api/v1/products/similar/PASTE_PRODUCT_ID_HERE" | python3 -m json.tool
```

**Health check:**

```bash
curl -s http://localhost:8000/health | python3 -m json.tool
```

**Elasticsearch index stats:**

```bash
curl -s http://localhost:9200/xylofit_products/_count | python3 -m json.tool
# Should show: {"count": 12, ...}
```

---

## 5. Elasticsearch Setup & Verification

Elasticsearch runs automatically via Docker Compose. Here's how to verify and manage it:

**Check ES is running:**

```bash
curl http://localhost:9200
```

Expected: JSON response with `"tagline" : "You Know, for Search"`

**Check the product index exists:**

```bash
curl http://localhost:9200/xylofit_products/_count
```

Expected: `{"count":12,...}` (12 indexed products)

**Manually create/rebuild the index:**

```bash
# Create index with mapping
docker compose exec api python scripts/manage_index.py create

# Full reindex from PostgreSQL → Elasticsearch
docker compose exec api python scripts/manage_index.py reindex

# View index statistics
docker compose exec api python scripts/manage_index.py stats

# Drop and rebuild from scratch
docker compose exec api python scripts/manage_index.py recreate
```

**View index mapping:**

```bash
curl -s http://localhost:9200/xylofit_products/_mapping | python3 -m json.tool
```

---

## 6. Stripe Setup (Payments)

**Step 1:** Create a free Stripe account at [dashboard.stripe.com](https://dashboard.stripe.com/)

**Step 2:** Get your test keys from [dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys)

**Step 3:** Update your `.env`:

```env
STRIPE_SECRET_KEY=your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
```

**Step 4:** Set up webhook (for order status updates):

```bash
# Install Stripe CLI — https://stripe.com/docs/stripe-cli
# macOS:
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to your local server
stripe listen --forward-to localhost:8000/api/v1/orders/webhook/stripe
```

Copy the webhook signing secret it gives you and add to `.env`:

```env
STRIPE_WEBHOOK_SECRET=your_webhook_signing_secret_here
```

**Step 5:** Restart the API:

```bash
docker compose restart api
```

**Test payment** — use these Stripe test card numbers:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Requires auth**: `4000 0025 0000 3155`
- Use any future expiry date and any 3-digit CVC.

---

## 7. AWS Cognito Setup (Authentication)

**Step 1:** Go to AWS Console → Cognito → Create User Pool

**Step 2:** Configuration:
- Sign-in: Email
- Password policy: Minimum 8 characters
- MFA: Optional
- Create an app client (note the Client ID)

**Step 3:** Update `.env`:

```env
COGNITO_REGION=us-east-1
COGNITO_USER_POOL_ID=us-east-1_XXXXXXXXX
COGNITO_APP_CLIENT_ID=your_app_client_id
COGNITO_JWKS_URL=https://cognito-idp.us-east-1.amazonaws.com/us-east-1_XXXXXXXXX/.well-known/jwks.json
```

**Step 4:** Restart the API:

```bash
docker compose restart api
```

**For local development without Cognito**, you can temporarily modify the auth middleware to bypass JWT validation. See `shared/middleware/auth.py`.

---

## 8. Firebase Setup (Push Notifications)

**Step 1:** Go to [Firebase Console](https://console.firebase.google.com/) → Create project → Name it "Xylofit"

**Step 2:** Enable Cloud Messaging:
- Project Settings → Cloud Messaging → Enable

**Step 3:** Generate service account key:
- Project Settings → Service Accounts → Generate New Private Key
- Save the JSON file as `firebase-service-account.json` in the `xylofit/` root directory

**Step 4:** For the mobile app:
- **Android**: Download `google-services.json` from Firebase → place in `xylofit-mobile/`
- **iOS**: Download `GoogleService-Info.plist` → place in `xylofit-mobile/ios/`

**Step 5:** Update `.env`:

```env
FIREBASE_CREDENTIALS_PATH=./firebase-service-account.json
```

**Step 6:** Restart:

```bash
docker compose restart api
```

---

## 9. OpenAI Setup (AI Recommendations)

**Step 1:** Get an API key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

**Step 2:** Update `.env`:

```env
OPENAI_API_KEY=your_openai_api_key_here
EMBEDDING_MODEL=text-embedding-3-small
```

**Step 3:** Restart and build the FAISS index:

```bash
docker compose restart api

# Build the recommendation index (requires authenticated admin request)
# Or use Swagger: POST /api/v1/ai/admin/build-index
```

**Optional: Install FAISS for faster search:**

```bash
# If running locally (not Docker):
pip install faiss-cpu
```

Without FAISS, the system falls back to brute-force cosine similarity (still works, just slower for large catalogs).

---

## 10. Troubleshooting

### Docker Issues

**Problem: `docker compose up` fails with port conflicts**

```bash
# Check what's using the ports
lsof -i :5432    # PostgreSQL
lsof -i :6379    # Redis
lsof -i :9200    # Elasticsearch
lsof -i :8000    # API

# Stop conflicting services
brew services stop postgresql   # macOS
sudo systemctl stop postgresql  # Linux
```

**Problem: Elasticsearch container keeps restarting**

Elasticsearch needs at least 4GB RAM. Increase Docker Desktop memory:
Docker Desktop → Settings → Resources → Memory → Set to 6GB+

Also, on Linux:

```bash
sudo sysctl -w vm.max_map_count=262144
```

**Problem: `docker compose exec api ...` says "no such service"**

```bash
# Make sure containers are running
docker compose ps

# If not, start them
docker compose up -d
```

### Python Issues

**Problem: `ModuleNotFoundError` when running locally**

```bash
# Make sure your virtual environment is activated
source venv/bin/activate   # macOS/Linux
.\venv\Scripts\activate    # Windows

# Make sure you installed the package
pip install -e ".[dev]"

# Make sure PYTHONPATH includes the project root
export PYTHONPATH=$(pwd):$PYTHONPATH
```

**Problem: `asyncpg` can't connect to database**

```bash
# Check PostgreSQL is running
docker compose ps postgres
# or
pg_isready -U xylofit -d xylofit_db

# Check the DATABASE_URL in your .env matches your setup
```

### Frontend Issues

**Problem: `npx expo start` shows "Metro bundler" error**

```bash
# Clear cache and restart
npx expo start --clear
```

**Problem: App can't connect to backend API**

```bash
# 1. Check backend is running
curl http://localhost:8000/health

# 2. Check your .env has the correct API URL
cat .env | grep API_BASE_URL

# 3. If using a physical device, make sure it's on the same WiFi
# and use your computer's local IP (not localhost)
```

**Problem: `npm install` fails**

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and retry
rm -rf node_modules package-lock.json
npm install
```

### Database Issues

**Problem: Migrations fail with "relation already exists"**

```bash
# Check current migration state
alembic current

# If stuck, stamp the current head and retry
alembic stamp head
alembic upgrade head
```

**Problem: Seed script says "already seeded"**

```bash
# The seed is idempotent — it skips if data exists
# To re-seed, clear the tables first:
docker compose exec postgres psql -U xylofit -d xylofit_db -c "
  TRUNCATE categories, products, product_variants, product_images CASCADE;
"

# Then re-run seed
docker compose exec api python scripts/seed.py
```

---

## 11. Useful Commands Reference

### Docker

```bash
docker compose up -d                    # Start all services (background)
docker compose down                     # Stop all services
docker compose restart api              # Restart just the API
docker compose logs -f api              # Watch API logs
docker compose logs -f postgres         # Watch database logs
docker compose ps                       # Show running containers
docker compose exec api bash            # Shell into API container
docker compose --profile tools up -d    # Start with pgAdmin
```

### Database

```bash
alembic upgrade head                    # Run all migrations
alembic downgrade -1                    # Rollback last migration
alembic history                         # Show migration history
alembic current                         # Show current migration version
python scripts/seed.py                  # Seed sample data
```

### Elasticsearch

```bash
python scripts/manage_index.py create   # Create index
python scripts/manage_index.py reindex  # Full reindex from DB
python scripts/manage_index.py stats    # Index statistics
python scripts/manage_index.py recreate # Drop + create + reindex
python scripts/manage_index.py delete   # Delete index
```

### Testing

```bash
pytest -v                               # Run all tests
pytest --cov=shared --cov=services -v   # Tests with coverage
pytest -k "search" -v                   # Run tests matching keyword
pytest tests/unit/test_health.py -v     # Run specific file
ruff check .                            # Lint check
ruff format .                           # Auto-format code
```

### Frontend

```bash
npx expo start                          # Start dev server
npx expo start --clear                  # Start with cache cleared
npx expo start --ios                    # Open in iOS simulator
npx expo start --android                # Open in Android emulator
npx expo start --web                    # Open in web browser
npx tsc --noEmit                        # TypeScript type check
npx eslint . --ext .ts,.tsx             # Lint check
```

### Quick Start Cheatsheet

```bash
# Terminal 1: Start backend
cd xylofit && docker compose up -d

# Terminal 2: Start frontend
cd xylofit-mobile && npm install && npx expo start

# Open in browser: http://localhost:8000/docs (API docs)
# Scan QR code with Expo Go app (mobile app)
```

---

**You're all set!** If you run into any issues not covered here, check the [GitHub Issues](https://github.com/Hezekiahpilli/xylofit/issues) page or open a new one.
