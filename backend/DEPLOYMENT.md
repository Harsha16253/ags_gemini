# Deployment Guide - AI Grading System

Complete production deployment instructions for the backend.

## Table of Contents

1. [Local Setup](#local-setup)
2. [Testing](#testing)
3. [Production Deployment](#production-deployment)
4. [Docker Deployment](#docker-deployment)
5. [Cloud Deployment](#cloud-deployment)
6. [Monitoring](#monitoring)
7. [Troubleshooting](#troubleshooting)

## Local Setup

### Step 1: Install Python 3.8+

```bash
python --version  # Should be 3.8+
```

### Step 2: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 3: Install Tesseract OCR (Required for image/PDF OCR)

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install tesseract-ocr
```

**macOS:**
```bash
brew install tesseract
```

**Windows:**
- Download installer from: https://github.com/UB-Mannheim/tesseract/wiki
- Add to PATH environment variable

**Verify Installation:**
```bash
tesseract --version
```

### Step 4: Verify .env File

```bash
cat backend/.env
```

Should contain:
```
GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U
```

### Step 5: Run Backend

```bash
cd backend
python main.py
```

Expected output:
```
INFO:root:Starting AI Grading System Backend
INFO:root:Gemini API configured: True
INFO:uvicorn.server:Uvicorn running on http://0.0.0.0:8000
```

## Testing

### Test 1: Health Check

```bash
curl http://localhost:8000/
# Response: {"status": "running", "service": "AI Grading System", ...}

curl http://localhost:8000/api/health
# Response: {"status": "healthy", "timestamp": "..."}
```

### Test 2: API Documentation

Open in browser:
```
http://localhost:8000/docs
```

This shows interactive Swagger UI with all endpoints.

### Test 3: Upload & Evaluate

**Create test files:**
```bash
# Simple question
echo "Q1: What is 2+2?" > question.txt

# Simple answer key
echo "The answer is 4" > answer_key.txt

# Simple student answer
echo "2+2 = 4" > student_answer.txt
```

**Upload materials:**
```bash
curl -X POST http://localhost:8000/api/upload-materials \
  -F "session_id=test-session-1" \
  -F "question_paper=@question.txt" \
  -F "source_materials=@answer_key.txt"

# Response: {"status": "success", "session_id": "test-session-1", ...}
```

**Evaluate answer:**
```bash
curl -X POST http://localhost:8000/api/evaluate \
  -F "session_id=test-session-1" \
  -F "student_name=John Doe" \
  -F "roll_number=A001" \
  -F "answer_sheet=@student_answer.txt" \
  -F "session_type=dynamic"

# Response: {
#   "student_name": "John Doe",
#   "roll_number": "A001",
#   "marks_obtained": 9.5,
#   "total_marks": 10,
#   "percentage": 95.0,
#   ...
# }
```

## Production Deployment

### Option 1: Using Gunicorn

**Install Gunicorn:**
```bash
pip install gunicorn
```

**Run Backend:**
```bash
cd backend
gunicorn -w 4 -b 0.0.0.0:8000 --timeout 300 --access-logfile - main:app
```

**Run as Service (systemd):**

Create `/etc/systemd/system/ai-grading.service`:
```ini
[Unit]
Description=AI Grading System Backend
After=network.target

[Service]
Type=notify
User=www-data
WorkingDirectory=/var/www/ai-grading/backend
Environment="PATH=/var/www/ai-grading/venv/bin"
ExecStart=/var/www/ai-grading/venv/bin/gunicorn -w 4 -b 0.0.0.0:8000 --timeout 300 main:app
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

**Enable and Start:**
```bash
sudo systemctl enable ai-grading
sudo systemctl start ai-grading
sudo systemctl status ai-grading
```

### Option 2: Using Uvicorn with Supervisor

**Install Supervisor:**
```bash
sudo apt-get install supervisor
```

**Create config** `/etc/supervisor/conf.d/ai-grading.conf`:
```ini
[program:ai-grading]
directory=/var/www/ai-grading/backend
command=/var/www/ai-grading/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
autostart=true
autorestart=true
stderr_logfile=/var/log/ai-grading.err.log
stdout_logfile=/var/log/ai-grading.out.log
```

**Start Service:**
```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start ai-grading
```

## Docker Deployment

### Build Docker Image

**Dockerfile:**
```dockerfile
FROM python:3.10-slim

# Install Tesseract
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    libtesseract-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app
COPY . .

# Expose port
EXPOSE 8000

# Run app
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Build:**
```bash
docker build -t ai-grading-backend:1.0 .
```

**Run:**
```bash
docker run -d \
  --name ai-grading \
  -p 8000:8000 \
  -e GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U \
  -v /exports:/app/exports \
  ai-grading-backend:1.0
```

**Docker Compose:**

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    container_name: ai-grading-backend
    ports:
      - "8000:8000"
    environment:
      - GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U
    volumes:
      - ./exports:/app/exports
    restart: unless-stopped
```

**Run with Docker Compose:**
```bash
docker-compose up -d
docker-compose logs -f
```

## Cloud Deployment

### Heroku

**Create Procfile:**
```
web: uvicorn main:app --host=0.0.0.0 --port=$PORT
```

**Add buildpack for Tesseract:**
```bash
heroku buildpacks:add https://github.com/heroku-buildpack-tesseract-lang/heroku-buildpack-tesseract-lang --index 1
heroku buildpacks:add heroku/python
```

**Deploy:**
```bash
git push heroku main
```

### Google Cloud Run

**Deploy:**
```bash
gcloud run deploy ai-grading-backend \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U
```

### AWS Lambda with API Gateway

**Using Zappa:**
```bash
pip install zappa
zappa init
zappa deploy production
```

### Azure App Service

**Deploy via Azure CLI:**
```bash
az webapp create --resource-group myResourceGroup \
  --plan myAppServicePlan \
  --name ai-grading-backend \
  --runtime "python|3.10"

az webapp config appsettings set --resource-group myResourceGroup \
  --name ai-grading-backend \
  --settings GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U
```

## Monitoring

### Application Logs

**Local:**
```bash
python main.py
```

**Production (Gunicorn):**
```bash
tail -f /var/log/ai-grading.log
```

**Docker:**
```bash
docker logs -f ai-grading
```

### Health Monitoring

**Create monitoring script** `monitor.sh`:
```bash
#!/bin/bash
while true; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/api/health)
  if [ "$STATUS" != "200" ]; then
    echo "Backend down! Status: $STATUS"
    # Send alert
  fi
  sleep 30
done
```

### Performance Metrics

Monitor:
- API response time
- Memory usage
- CPU usage
- File upload size
- Evaluation time per student

**Example with Prometheus:**
```python
# Add to main.py
from prometheus_client import Counter, Histogram, generate_latest

evaluation_counter = Counter('evaluations_total', 'Total evaluations')
evaluation_time = Histogram('evaluation_duration_seconds', 'Evaluation duration')

@app.post("/api/evaluate")
async def evaluate_answer(...):
    with evaluation_time.time():
        # evaluation code
        evaluation_counter.inc()
```

## Troubleshooting

### Backend won't start

**Check Python version:**
```bash
python --version
```

**Check dependencies:**
```bash
pip list | grep fastapi
pip list | grep google-generativeai
```

**Reinstall dependencies:**
```bash
pip install --force-reinstall -r requirements.txt
```

### API returns 500 error

**Check logs:**
```bash
python main.py
```

**Common issues:**
- GEMINI_API_KEY not set
- Internet connection down
- API quota exceeded
- Tesseract not installed

### Slow evaluation

**Optimization tips:**
- Reduce document size
- Use faster document formats (PDF > Image)
- Run multiple worker processes
- Increase server resources

### Memory issues

**Monitor memory:**
```bash
# Linux
free -h
ps aux | grep main.py

# Docker
docker stats ai-grading
```

**Reduce memory:**
- Use smaller models (Gemini uses less RAM than local models)
- Batch process students
- Clear /exports periodically

### File upload fails

**Check permissions:**
```bash
ls -la exports/
chmod 755 exports/
```

**Check disk space:**
```bash
df -h
```

## Backup & Recovery

**Backup evaluation results:**
```bash
tar -czf exports-backup-$(date +%Y%m%d).tar.gz exports/
```

**Restore:**
```bash
tar -xzf exports-backup-20240321.tar.gz
```

## Security Checklist

- [ ] API key not exposed in code (use .env)
- [ ] CORS configured correctly (restrict to frontend URL)
- [ ] File upload validated (check file types)
- [ ] Input sanitized (prevent injection)
- [ ] HTTPS enforced in production
- [ ] Rate limiting enabled
- [ ] Logs monitored
- [ ] Backups automated

## Performance Optimization

1. **Enable caching** - Cache question/reference materials per session
2. **Batch processing** - Process multiple students in parallel
3. **Database** - Move session storage to database for scalability
4. **CDN** - Serve exports via CDN
5. **Load balancing** - Run multiple backend instances

## Next Steps

1. Deploy locally and test thoroughly
2. Set up monitoring and logging
3. Configure backups
4. Deploy to production
5. Monitor and optimize based on metrics
