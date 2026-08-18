#!/usr/bin/env bash
set -e

echo "=================================================="
echo "🧪 Running Forensic AI & Blockchain Test Suite"
echo "=================================================="

# Activate virtual environment
source venv/bin/activate

# 1. Run pytest suite
echo "1. Executing Pytest backend test suite..."
python -m pytest backend/tests -v --tb=short

# 2. Test dataset generator
echo "2. Validating Mock Dataset Generator..."
python scripts/generate_mock_dataset.py --samples 10 --output-dir data/mock_test_temp

# 3. Test demo model training
echo "3. Validating Model Training Pipeline..."
python scripts/train_demo_model.py --data-dir data/mock_test_temp --output-dir ml/models/demo_model --epochs 1

# Cleanup temp data
rm -rf data/mock_test_temp

echo "=================================================="
echo "✅ All Backend, ML & Blockchain Tests Passed Successfully!"
echo "=================================================="
