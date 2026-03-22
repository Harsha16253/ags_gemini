# Frontend Integration Guide

Complete guide for integrating the AI Grading System backend with your Next.js frontend.

## Backend Setup

### 1. Install and Start Backend

**Linux/macOS:**
```bash
cd backend
chmod +x start.sh
./start.sh
```

**Windows:**
```bash
cd backend
start.bat
```

**Manual:**
```bash
cd backend
pip install -r requirements.txt
python main.py
```

Backend will be available at: `http://localhost:8000`

### 2. Verify Backend is Running

```bash
curl http://localhost:8000/api/health
# Response: {"status": "healthy", "timestamp": "..."}
```

## Frontend Setup

### 1. Update Frontend API Base URL

In your Next.js app, configure the backend URL:

**Environment variable** `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Or in your API client** (e.g., `lib/api.ts`):
```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const apiClient = {
  uploadMaterials: async (sessionId: string, files: FormData) => {
    const response = await fetch(`${API_BASE_URL}/api/upload-materials`, {
      method: 'POST',
      body: files,
    });
    return response.json();
  },

  evaluateAnswer: async (sessionId: string, formData: FormData) => {
    const response = await fetch(`${API_BASE_URL}/api/evaluate`, {
      method: 'POST',
      body: formData,
    });
    return response.json();
  },

  exportResults: async (sessionId: string, evaluations: any[], format: string) => {
    const response = await fetch(`${API_BASE_URL}/api/export`, {
      method: 'POST',
      body: new FormData(/* ... */),
    });
    return response.blob();
  },
};
```

### 2. Install API Client Library (Optional)

Use axios, fetch, or swr for API calls:

```bash
npm install axios
# or
npm install swr
```

## API Usage Examples

### Example 1: Upload Materials

```typescript
// pages/admin/upload-materials.tsx
import { useState } from 'react';

export default function UploadMaterials() {
  const [sessionId, setSessionId] = useState('session-1');
  const [loading, setLoading] = useState(false);

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    formData.append('session_id', sessionId);

    try {
      const response = await fetch('http://localhost:8000/api/upload-materials', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.status === 'success') {
        alert(`Materials uploaded for session: ${data.session_id}`);
        alert(`Question: ${data.question_paper_chars} characters`);
        alert(`References: ${data.source_materials_count} files`);
      } else {
        alert(`Error: ${data.detail}`);
      }
    } catch (error) {
      alert(`Upload failed: ${error}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Upload Materials</h1>
      <form onSubmit={handleUpload}>
        <input
          type="text"
          placeholder="Session ID"
          value={sessionId}
          onChange={(e) => setSessionId(e.target.value)}
          required
        />

        <input
          type="file"
          name="question_paper"
          accept=".pdf,.docx,.txt,.jpg,.png"
          required
        />

        <input
          type="file"
          name="source_materials"
          multiple
          accept=".pdf,.docx,.txt,.jpg,.png"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Upload Materials'}
        </button>
      </form>
    </div>
  );
}
```

### Example 2: Evaluate Answer

```typescript
// pages/evaluation/evaluate-student.tsx
import { useState } from 'react';

interface EvaluationResult {
  student_name: string;
  roll_number: string;
  marks_obtained: number;
  total_marks: number;
  percentage: number;
  feedback: string;
  criteria_scores: {
    relevance: number;
    knowledge: number;
    presentation: number;
    completeness: number;
  };
  grade: string;
  timestamp: string;
}

export default function EvaluateStudent() {
  const [sessionId, setSessionId] = useState('session-1');
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [sessionType, setSessionType] = useState('dynamic');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleEvaluate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    formData.append('session_id', sessionId);
    formData.append('student_name', studentName);
    formData.append('roll_number', rollNumber);
    formData.append('session_type', sessionType);

    try {
      const response = await fetch('http://localhost:8000/api/evaluate', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
      } else {
        alert(`Error: ${data.detail}`);
      }
    } catch (error) {
      alert(`Evaluation failed: ${error}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Evaluate Answer</h1>

      <form onSubmit={handleEvaluate}>
        <input
          type="text"
          placeholder="Session ID"
          value={sessionId}
          onChange={(e) => setSessionId(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Student Name"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Roll Number"
          value={rollNumber}
          onChange={(e) => setRollNumber(e.target.value)}
          required
        />

        <select value={sessionType} onChange={(e) => setSessionType(e.target.value)}>
          <option value="1_mark">1 Mark</option>
          <option value="7_mark">7 Mark</option>
          <option value="dynamic">Dynamic (10 Mark)</option>
        </select>

        <input
          type="file"
          name="answer_sheet"
          accept=".pdf,.docx,.txt,.jpg,.png"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Evaluating...' : 'Evaluate'}
        </button>
      </form>

      {result && (
        <div className="result">
          <h2>Results for {result.student_name}</h2>
          <p>Roll Number: {result.roll_number}</p>
          <p>Marks: {result.marks_obtained}/{result.total_marks}</p>
          <p>Percentage: {result.percentage}%</p>
          <p>Grade: {result.grade}</p>
          <p>Feedback: {result.feedback}</p>

          <h3>Criteria Scores:</h3>
          <ul>
            <li>Relevance: {result.criteria_scores.relevance}/3</li>
            <li>Knowledge: {result.criteria_scores.knowledge}/4</li>
            <li>Presentation: {result.criteria_scores.presentation}/2</li>
            <li>Completeness: {result.criteria_scores.completeness}/1</li>
          </ul>
        </div>
      )}
    </div>
  );
}
```

### Example 3: Export Results

```typescript
// pages/results/export.tsx
import { useState } from 'react';

export default function ExportResults() {
  const [sessionId, setSessionId] = useState('session-1');
  const [format, setFormat] = useState<'excel' | 'pdf' | 'docx'>('excel');
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);

    const formData = new FormData();
    formData.append('session_id', sessionId);
    formData.append('evaluations', JSON.stringify(evaluations));
    formData.append('export_format', format);

    try {
      const response = await fetch('http://localhost:8000/api/export', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `evaluations_${sessionId}.${format === 'docx' ? 'docx' : format}`;
        a.click();
      } else {
        alert('Export failed');
      }
    } catch (error) {
      alert(`Export failed: ${error}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Export Results</h1>

      <input
        type="text"
        placeholder="Session ID"
        value={sessionId}
        onChange={(e) => setSessionId(e.target.value)}
      />

      <select value={format} onChange={(e) => setFormat(e.target.value as any)}>
        <option value="excel">Excel</option>
        <option value="pdf">PDF</option>
        <option value="docx">Word</option>
      </select>

      <button onClick={handleExport} disabled={loading}>
        {loading ? 'Exporting...' : 'Export Results'}
      </button>
    </div>
  );
}
```

## Using SWR (Recommended)

For better data fetching and caching:

```typescript
// lib/api.ts
import useSWR from 'swr';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useBackendHealth() {
  const { data, error } = useSWR(`${API_URL}/api/health`, fetcher);
  return {
    health: data,
    isLoading: !error && !data,
    isError: error,
  };
}

export async function uploadMaterials(
  sessionId: string,
  questionPaper: File,
  sourceMaterials: File[]
) {
  const formData = new FormData();
  formData.append('session_id', sessionId);
  formData.append('question_paper', questionPaper);
  sourceMaterials.forEach(file => {
    formData.append('source_materials', file);
  });

  const response = await fetch(`${API_URL}/api/upload-materials`, {
    method: 'POST',
    body: formData,
  });

  return response.json();
}

export async function evaluateAnswer(
  sessionId: string,
  studentName: string,
  rollNumber: string,
  answerSheet: File,
  sessionType: string
) {
  const formData = new FormData();
  formData.append('session_id', sessionId);
  formData.append('student_name', studentName);
  formData.append('roll_number', rollNumber);
  formData.append('answer_sheet', answerSheet);
  formData.append('session_type', sessionType);

  const response = await fetch(`${API_URL}/api/evaluate`, {
    method: 'POST',
    body: formData,
  });

  return response.json();
}
```

## CORS Configuration

The backend already has CORS enabled for:
- `http://localhost:3000` (Next.js default)
- `http://localhost:8000` (API itself)
- All origins (`*`) for development

For production, update `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],  # Your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Error Handling

```typescript
interface ErrorResponse {
  detail: string;
}

async function apiCall(url: string, options: RequestInit) {
  const response = await fetch(url, options);

  if (!response.ok) {
    const error = await response.json() as ErrorResponse;
    throw new Error(error.detail || 'API error');
  }

  return response.json();
}

// Usage
try {
  const result = await evaluateAnswer(...);
  setResult(result);
} catch (error) {
  if (error instanceof Error) {
    setError(error.message);
  }
}
```

## Local Development Workflow

### Terminal 1: Run Backend
```bash
cd backend
python main.py
# Backend runs on http://localhost:8000
```

### Terminal 2: Run Frontend
```bash
npm run dev
# Frontend runs on http://localhost:3000
```

### Testing Flow

1. Go to `http://localhost:3000`
2. Upload question paper and source materials
3. Upload student answer sheets
4. View real-time evaluation results
5. Export results to Excel/PDF

## Debugging

### Check Backend Connection

```typescript
// In your component
useEffect(() => {
  fetch('http://localhost:8000/api/health')
    .then(r => r.json())
    .then(data => console.log('Backend connected:', data))
    .catch(err => console.error('Backend error:', err));
}, []);
```

### Check Browser Console

Open DevTools (F12) and check:
1. Network tab for API requests
2. Console for any fetch errors
3. Response body for error messages

### Check Backend Logs

Terminal running backend should show:
```
INFO:root:Evaluating answer for John Doe in session session-1
INFO:root:Evaluation complete: John Doe - 8.5/10
```

## Performance Tips

1. **File Size**: Keep documents under 10MB
2. **Batch Processing**: Evaluate one student at a time
3. **Caching**: Store materials per session
4. **Compression**: Compress documents before upload
5. **CDN**: Serve frontend from CDN

## Production Deployment

When deploying to production:

1. Update API URL environment variable
   ```bash
   NEXT_PUBLIC_API_URL=https://api.yourdomain.com
   ```

2. Update CORS in backend
   ```python
   allow_origins=["https://yourdomain.com"]
   ```

3. Use HTTPS for all API calls

4. Add authentication if needed
   ```typescript
   headers: {
     'Authorization': `Bearer ${token}`
   }
   ```

5. Monitor API usage and add rate limiting

## Support

For integration issues:
1. Check backend is running: `curl http://localhost:8000/`
2. Check network in DevTools
3. Check backend logs for errors
4. Verify CORS settings
5. Test with curl before using frontend
