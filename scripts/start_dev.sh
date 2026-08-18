#!/usr/bin/env bash

echo "=================================================="
echo "🛡️  Starting Tamper-Proof Forensic Detection Suite"
echo "=================================================="

# Check if model exists; if not, train a demo model
if [ ! -f "ml/models/demo_model/model.pth" ]; then
    echo "⚡ Initializing mock dataset and demo model..."
    ./venv/bin/python scripts/generate_mock_dataset.py --samples 30
    ./venv/bin/python scripts/train_demo_model.py --epochs 3
fi

# Function to kill all child processes on exit
cleanup() {
    echo "Stopping services..."
    kill $(jobs -p) 2>/dev/null || true
    exit
}
trap cleanup SIGINT SIGTERM

echo "🚀 Starting FastAPI Backend on http://localhost:8000 ..."
./venv/bin/uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

echo "✨ Starting Next.js Frontend on http://localhost:3000 ..."
cd frontend && npm run dev &
FRONTEND_PID=$!

wait $BACKEND_PID $FRONTEND_PID
