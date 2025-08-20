#!/bin/bash

echo "🚀 Starting VoiceCall Application..."
echo "📱 Voice calling web app with WebRTC"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🌐 Starting server on http://localhost:3000"
echo "📖 Open the URL in your browser to use the app"
echo "🛑 Press Ctrl+C to stop the server"
echo ""

# Start the server
npm start
