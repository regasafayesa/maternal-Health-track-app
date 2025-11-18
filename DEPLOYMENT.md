# Deployment Guide

This guide covers multiple ways to deploy your Ethiopian EDD & GA Calculator.

## Option 1: Netlify (Easiest - Recommended)

### Method A: Drag & Drop (Quickest)
1. Build your app:
   ```bash
   npm run build
   ```
2. Go to [netlify.com](https://www.netlify.com) and sign up/login
3. Drag and drop the `build` folder onto Netlify's dashboard
4. Your app will be live in seconds!

### Method B: GitHub Integration (Automatic Deployments)
1. Push your code to GitHub (already done ✅)
2. Go to [netlify.com](https://www.netlify.com) and sign up/login
3. Click "Add new site" → "Import an existing project"
4. Connect your GitHub account
5. Select your repository: `ethiopian-edd-ga`
6. Build settings:
   - Build command: `npm run build`
   - Publish directory: `build`
7. Click "Deploy site"
8. Netlify will automatically deploy on every push to master!

## Option 2: Vercel (Also Very Easy)

1. Go to [vercel.com](https://vercel.com) and sign up/login
2. Click "Add New Project"
3. Import your GitHub repository: `ethiopian-edd-ga`
4. Vercel auto-detects React apps, so just click "Deploy"
5. Your app will be live in minutes!
6. Automatic deployments on every push

## Option 3: GitHub Pages

1. Install gh-pages package:
   ```bash
   npm install --save-dev gh-pages
   ```

2. Add to `package.json`:
   ```json
   "homepage": "https://regasafayesa.github.io/ethiopian-edd-ga",
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d build"
   }
   ```

3. Deploy:
   ```bash
   npm run deploy
   ```

4. Enable GitHub Pages in repository settings:
   - Go to Settings → Pages
   - Source: `gh-pages` branch
   - Your site will be at: `https://regasafayesa.github.io/ethiopian-edd-ga`

## Option 4: Firebase Hosting

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login:
   ```bash
   firebase login
   ```

3. Initialize:
   ```bash
   firebase init hosting
   ```
   - Select your project
   - Public directory: `build`
   - Single-page app: Yes
   - Don't overwrite index.html: No

4. Build and deploy:
   ```bash
   npm run build
   firebase deploy
   ```

## Recommended: Netlify or Vercel

Both are free, easy to use, and provide:
- ✅ Free SSL certificates
- ✅ Custom domains
- ✅ Automatic deployments from GitHub
- ✅ Fast CDN
- ✅ Great performance

Choose Netlify if you want the drag-and-drop option.
Choose Vercel if you want the simplest GitHub integration.

