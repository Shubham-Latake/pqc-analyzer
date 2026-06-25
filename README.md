# PQC TLS Checker

A production-grade web application to detect Post-Quantum Cryptography (PQC) and Hybrid PQC support in TLS 1.3 connections.

## Features

- **PQC Detection**: Identifies Kyber (ML-KEM), X25519Kyber768, and other OQS groups.
- **TLS 1.3 Analysis**: Extracts cipher suites, key exchange groups, and certificate details.
- **PQ Readiness Score**: Automated scoring system to assess quantum vulnerability.
- **Modern UI**: Dark futuristic theme with glassmorphism and smooth animations.
- **API Access**: Structured JSON responses for integration.
- **Docker Ready**: Easy deployment with built-in OpenSSL support.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, TailwindCSS, shadcn/ui, Framer Motion.
- **Backend**: Node.js, `child_process.spawn()` with OpenSSL.
- **Deployment**: Docker, Ubuntu VPS compatible.

## Prerequisites

- Node.js 20+
- OpenSSL (v3.2+ recommended for native PQC support)
- Docker (optional)

## Getting Started

### Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Using Docker

1. Build and run:
   ```bash
   docker-compose up --build
   ```

## Project Structure

- `src/app/api/scan/route.ts`: Backend logic for spawning OpenSSL and parsing results.
- `src/lib/scanner/`: Core logic for handshake negotiation and PQC detection.
- `src/components/`: Modular UI components built with shadcn/ui.
- `src/types/scan.ts`: TypeScript definitions for the scanner engine.

## Security

- No `exec()` usage; uses `spawn()` for process safety.
- Strict domain validation and sanitization.
- Request timeout handling.
- Root-less execution in Docker.

## License

MIT

---

## 🚀 Private GitHub Container Registry (GHCR) Deployment

This project is pre-configured to build and publish its Docker image to **GitHub Container Registry** (`ghcr.io`) automatically on every push to the `main` branch.

### 🛡️ How to Authenticate and Pull the Private Image

Because your GHCR package is private, your servers must authenticate before pulling the image.

#### Step 1: Create a Personal Access Token (PAT)
1. Go to your GitHub profile ➡️ **Settings** ➡️ **Developer Settings** ➡️ **Personal Access Tokens** ➡️ **Tokens (classic)**.
2. Generate a new token with the following scope:
   * **`read:packages`** (Allows pulling container images)

#### Step 2: Log in to GHCR on your Server
Run the following command in your server terminal, replacing `<your-github-username>` with your GitHub handle:

```bash
echo "YOUR_PERSONAL_ACCESS_TOKEN" | docker login ghcr.io -u <your-github-username> --password-stdin
```

#### Step 3: Pull and Run the Private PQC Container
Once authenticated, pull the latest PQC-enabled build and run it on port `3000`:

```bash
# Pull the private image
docker pull ghcr.io/shyamlatake/pqctls:latest

# Run the container
docker run -d \
  --name pqctls-scanner \
  -p 3000:3000 \
  --restart unless-stopped \
  ghcr.io/shyamlatake/pqctls:latest
```