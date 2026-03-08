#!/bin/bash

# Real-time Polling Discovery Challenge Setup
# Activity 10: Master real-time data updates and polling strategies

echo "🎯 Setting up Real-time Polling Discovery Challenge..."
echo ""

if [ ! -f "index.html" ]; then
    echo "❌ Error: Please run this script from the activity-10-polling directory"
    exit 1
fi

echo "📚 Discovery Challenge Overview:"
echo "   🎯 Build real-time applications with intelligent polling"
echo "   ⏱️ Focus: Polling strategies, real-time updates, performance"
echo "   🔬 Method: Real-time architecture exploration"
echo ""

echo "🎓 DISCOVERY LEARNING OBJECTIVES:"
echo "   1. Research different polling vs push strategies"
echo "   2. Explore interval management and optimization"
echo "   3. Investigate real-time UI update patterns"
echo "   4. Master background task coordination"
echo "   5. Build responsive real-time interfaces"
echo ""

if command -v python3 &> /dev/null; then
    echo "🚀 Starting server at: http://localhost:8000"
    python3 -m http.server 8000
else
    echo "❌ Python not found. Use VS Code Live Server or similar."
fi

echo "✨ Build real-time experiences! 🎯"