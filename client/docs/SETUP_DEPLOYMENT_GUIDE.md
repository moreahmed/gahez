# 🚀 Setup & Deployment Guide

This guide will help you set up the development environment and deploy the application.

## 📋 Table of Contents
- [Prerequisites](#-prerequisites)
- [Development Setup](#-development-setup)
- [Environment Configuration](#-environment-configuration)
- [Available Scripts](#-available-scripts)
- [Development Workflow](#-development-workflow)
- [Build Process](#-build-process)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)

## ✅ Prerequisites

Before starting, make sure you have the following installed:

### Required Software
- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Git** - [Download here](https://git-scm.com/)
- **VS Code** (recommended) - [Download here](https://code.visualstudio.com/)

### Recommended VS Code Extensions
```json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense",
    "ms-vscode.vscode-json"
  ]
}
```

## 🛠 Development Setup

### 1. Clone the Repository
```bash
# Clone the project
git clone https://github.com/devAhmedMustafa/Gahez-Web.git

# Navigate to project directory
cd Gahez-Web/gahez

# Check Node.js version
node --version  # Should be v18+
npm --version   # Should be v9+
```

### 2. Install Dependencies
```bash
# Install all dependencies
npm install

# Or if you prefer yarn
yarn install
```

**What gets installed:**
```json
{
  "dependencies": {
    "react": "^18.2.0",           // React framework
    "react-dom": "^18.2.0",       // React DOM rendering
    "react-router-dom": "^6.x",   // Client-side routing
    "@iconify/react": "^4.x",     // Icon components
    "axios": "^1.x",              // HTTP client
    "typescript": "^5.x"          // TypeScript support
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.x", // Vite React plugin
    "tailwindcss": "^3.x",           // CSS framework
    "autoprefixer": "^10.x",        // CSS post-processor
    "postcss": "^8.x",              // CSS tool
    "vite": "^4.x"                  // Build tool
  }
}
```

### 3. Verify Installation
```bash
# Check if everything is installed correctly
npm list --depth=0

# Should show all main dependencies without errors
```

## ⚙️ Environment Configuration

### 1. Environment Files

Create environment files for different environments:

#### `.env.development`
```env
# Development environment
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Gahez Development
VITE_GOOGLE_CLIENT_ID=your-google-client-id
VITE_ENVIRONMENT=development
```

#### `.env.production`
```env
# Production environment  
VITE_API_URL=https://api.gahez.com/api
VITE_APP_NAME=Gahez
VITE_GOOGLE_CLIENT_ID=your-production-google-client-id
VITE_ENVIRONMENT=production
```

#### `.env.local` (optional)
```env
# Local overrides (ignored by git)
VITE_API_URL=http://localhost:3001/api
```

### 2. Environment Variables Usage

```typescript
// In your code, access environment variables like this:
const apiUrl = import.meta.env.VITE_API_URL;
const appName = import.meta.env.VITE_APP_NAME;
const isDevelopment = import.meta.env.DEV;
const isProduction = import.meta.env.PROD;

// Type safety for environment variables
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_GOOGLE_CLIENT_ID: string;
  readonly VITE_ENVIRONMENT: 'development' | 'production';
}
```

### 3. Proxy Configuration

For development, configure Vite to proxy API calls:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
```

## 📜 Available Scripts

### Development Scripts
```bash
# Start development server
npm run dev
# Runs on http://localhost:3000
# Hot reload enabled
# Source maps enabled

# Start with specific port
npm run dev -- --port 3001

# Start with host binding (for network access)
npm run dev -- --host
```

### Build Scripts
```bash
# Build for production
npm run build
# Creates optimized build in /dist folder
# Minifies code and assets
# Generates source maps

# Preview production build locally
npm run preview
# Serves the built files from /dist
# Good for testing production build locally
```

### Code Quality Scripts
```bash
# Run TypeScript type checking
npm run type-check
# or
npx tsc --noEmit

# Format code with Prettier
npm run format
# or
npx prettier --write src/

# Lint code with ESLint
npm run lint
# or  
npx eslint src/ --ext .ts,.tsx
```

## 🔄 Development Workflow

### 1. Daily Development Routine

```bash
# 1. Pull latest changes
git pull origin main

# 2. Install any new dependencies
npm install

# 3. Start development server
npm run dev

# 4. Make your changes...

# 5. Type check before committing
npm run type-check

# 6. Commit your changes
git add .
git commit -m "feat: add new feature"
git push origin feature-branch
```

### 2. Feature Development Process

```mermaid
graph TD
    A[Create Feature Branch] --> B[npm run dev]
    B --> C[Make Changes]
    C --> D[Test in Browser]
    D --> E{Working?}
    E -->|No| C
    E -->|Yes| F[npm run type-check]
    F --> G[npm run build]
    G --> H{Build Success?}
    H -->|No| C
    H -->|Yes| I[Commit & Push]
    I --> J[Create Pull Request]
```

### 3. File Watching and Hot Reload

Vite provides fast hot reload for development:

```typescript
// When you save a file, Vite automatically:
// 1. Detects the change
// 2. Rebuilds only the changed modules
// 3. Updates the browser without full page reload
// 4. Preserves component state when possible

// Types of updates:
// - CSS changes: Instant update
// - Component changes: Fast refresh
// - Hook changes: Component remount
// - Context changes: Full reload
```

## 🏗 Build Process

### 1. Build Command Breakdown

```bash
npm run build
```

This command does the following:

1. **Type Checking**: Validates TypeScript
2. **Tree Shaking**: Removes unused code
3. **Minification**: Compresses JavaScript/CSS
4. **Asset Optimization**: Optimizes images and fonts
5. **Bundle Splitting**: Creates optimized chunks
6. **Source Maps**: Generates maps for debugging

### 2. Build Output Structure

```
dist/
├── index.html              # Main HTML file
├── assets/
│   ├── index-[hash].js     # Main JavaScript bundle
│   ├── index-[hash].css    # Main CSS bundle
│   ├── vendor-[hash].js    # Third-party libraries
│   └── [component]-[hash].js # Lazy-loaded components
└── static/
    ├── logo.png
    └── favicon.ico
```

### 3. Build Analysis

```bash
# Analyze bundle size
npm run build
npx vite-bundle-analyzer dist/

# Or use online analyzer
# Upload dist/assets/*.js files to https://bundlephobia.com/
```

### 4. Optimizing Build Size

```typescript
// Lazy load components to reduce initial bundle size
const BranchDetail = lazy(() => import('./routes/BranchDetail'));
const OrderHistory = lazy(() => import('./routes/OrderHistory'));

// Use Suspense for loading states
<Suspense fallback={<div>Loading...</div>}>
  <BranchDetail />
</Suspense>
```

## 🌐 Deployment

### 1. Static Site Deployment (Recommended)

The app is a Single Page Application (SPA) that can be deployed to any static hosting service.

#### Netlify Deployment

```bash
# Build the app
npm run build

# Install Netlify CLI
npm install -g netlify-cli

# Deploy to Netlify
netlify deploy --prod --dir=dist
```

**netlify.toml** configuration:
```toml
[build]
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  VITE_API_URL = "https://api.gahez.com/api"
```

#### Vercel Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

**vercel.json** configuration:
```json
{
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "buildCommand": "npm run build",
        "outputDirectory": "dist"
      }
    }
  ],
  "routes": [
    { "handle": "filesystem" },
    { "src": "/.*", "dest": "/index.html" }
  ]
}
```

### 2. Docker Deployment

#### Dockerfile
```dockerfile
# Multi-stage build
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf
```nginx
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        # Handle client-side routing
        location / {
            try_files $uri $uri/ /index.html;
        }

        # API proxy (if needed)
        location /api/ {
            proxy_pass http://backend:5000/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }
    }
}
```

#### Build and run with Docker
```bash
# Build Docker image
docker build -t gahez-frontend .

# Run container
docker run -p 3000:80 gahez-frontend
```

### 3. CI/CD Pipeline

#### GitHub Actions Workflow

**.github/workflows/deploy.yml**:
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Type check
      run: npm run type-check
    
    - name: Build
      run: npm run build
      env:
        VITE_API_URL: ${{ secrets.VITE_API_URL }}
        VITE_GOOGLE_CLIENT_ID: ${{ secrets.VITE_GOOGLE_CLIENT_ID }}
    
    - name: Deploy to Netlify
      uses: nwtgck/actions-netlify@v2.0
      with:
        publish-dir: './dist'
        production-branch: main
      env:
        NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
        NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## 🔧 Troubleshooting

### Common Development Issues

#### 1. Port Already in Use
```bash
# Error: Port 3000 is already in use
# Solution: Use different port
npm run dev -- --port 3001

# Or kill process using the port
lsof -ti:3000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :3000   # Windows
```

#### 2. Module Not Found Errors
```bash
# Error: Cannot resolve module './Component'
# Solution: Check file path and extension
# ✅ Correct
import Component from './Component.tsx'
import Component from './Component'  # .tsx extension optional

# ❌ Incorrect
import Component from './component'   # Wrong case
import Component from './Component.ts' # Wrong extension
```

#### 3. TypeScript Errors
```bash
# Error: Property 'x' does not exist on type 'y'
# Solution: Check interface definitions
interface Props {
  x: string;  # Make sure property is defined
}

# Error: Cannot find module or its type declarations
# Solution: Install type definitions
npm install --save-dev @types/package-name
```

#### 4. API Connection Issues
```bash
# Error: Network Error / CORS issues
# Check:
# 1. Backend server is running
# 2. API URL is correct in .env
# 3. Proxy configuration in vite.config.ts
# 4. Backend CORS settings allow frontend origin
```

#### 5. Build Failures
```bash
# Error: Build fails with memory issues
# Solution: Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=8192"
npm run build

# Error: Build fails with TypeScript errors
# Solution: Fix all TypeScript errors first
npm run type-check
# Fix errors, then build again
npm run build
```

### Performance Issues

#### 1. Slow Development Server
```bash
# Solutions:
# 1. Exclude node_modules from antivirus scanning
# 2. Use SSD instead of HDD
# 3. Close unnecessary applications
# 4. Update to latest Node.js LTS version
```

#### 2. Large Bundle Size
```typescript
// Solutions:
// 1. Use dynamic imports for code splitting
const LazyComponent = lazy(() => import('./LazyComponent'));

// 2. Analyze bundle to find large dependencies
npm run build
npx vite-bundle-analyzer dist/

// 3. Replace large libraries with smaller alternatives
// moment.js → date-fns
// lodash → individual functions
```

### Environment Issues

#### 1. Environment Variables Not Working
```bash
# Check:
# 1. Variables start with VITE_
# 2. .env file is in project root
# 3. Server is restarted after changes
# 4. No spaces around = in .env file

# ✅ Correct
VITE_API_URL=http://localhost:5000

# ❌ Incorrect
API_URL=http://localhost:5000        # Missing VITE_ prefix
VITE_API_URL = http://localhost:5000 # Spaces around =
```

#### 2. Different Behavior in Production
```bash
# Common causes:
# 1. Different environment variables
# 2. Missing environment file
# 3. API URL differences
# 4. HTTPS vs HTTP issues

# Debug:
# 1. Check browser console for errors
# 2. Compare .env files
# 3. Test production build locally with npm run preview
```

This setup and deployment guide provides everything a junior developer needs to get the project running locally and understand the deployment process. The troubleshooting section covers the most common issues they're likely to encounter.
