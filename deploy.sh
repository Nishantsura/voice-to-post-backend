#!/bin/bash

# Voice-to-Post Deployment Script
# This script helps you deploy your app to production

echo "🚀 Voice-to-Post Deployment Script"
echo "=================================="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the voice-to-post root directory"
    exit 1
fi

echo "📋 Deployment Checklist:"
echo "1. ✅ Supabase project created and schema applied"
echo "2. ✅ GitHub repositories created for frontend and backend"
echo "3. ✅ Railway account set up"
echo "4. ✅ Vercel account set up"
echo ""

read -p "Have you completed the checklist above? (y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Please complete the checklist first. See DEPLOYMENT.md for details."
    exit 1
fi

echo ""
echo "🔧 Preparing for deployment..."

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit for deployment"
fi

echo ""
echo "📁 Current directory structure:"
ls -la

echo ""
echo "🎯 Next steps:"
echo "1. Push frontend to GitHub:"
echo "   git remote add origin https://github.com/yourusername/voice-to-post-frontend.git"
echo "   git push -u origin main"
echo ""
echo "2. Push backend to GitHub:"
echo "   cd backend"
echo "   git init"
echo "   git add ."
echo "   git commit -m 'Initial backend commit'"
echo "   git remote add origin https://github.com/yourusername/voice-to-post-backend.git"
echo "   git push -u origin main"
echo ""
echo "3. Deploy to Vercel and Railway following DEPLOYMENT.md"
echo ""
echo "📖 See DEPLOYMENT.md for detailed instructions"
echo ""
echo "🎉 Good luck with your deployment!"
