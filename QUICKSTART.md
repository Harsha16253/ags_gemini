# AI Grading System - Quick Start Guide

## Running the Application (No Backend Required!)

```bash
# In the root directory
npm install
npm run dev
```
- Visit: http://localhost:3000

That's it! Mock AI evaluation is built-in. No FastAPI setup needed.

## Application Flow

### Welcome Page
- Click **"Start New Session"** to begin

### Session Creation
- Enter session name and click proceed

### Upload Materials
1. **Upload Question Paper** (REQUIRED)
   - Click on the blue dashed area
   - Select PDF, DOC, DOCX, PPT, PPTX, TXT, or image file
   - Max 50MB

2. **Add Source Materials** (REQUIRED - can add multiple)
   - Click "Add Material" button
   - Select answer keys, rubrics, or marking schemes
   - Add as many as needed

3. **Enable AI Generated Answers** (Optional)
   - Toggle the switch if you want AI suggestions

4. Click **"Create Sessions"**

### Create Grading Sessions
Choose from three options:
- **1 Mark Session** - For MCQs or single-mark questions
- **7 Mark Session** - For detailed subjective questions
- **Dynamic Session** - Enter custom total marks (e.g., 10, 15, 20)

You can create all three or just one. Students can upload sheets to any session.

### Scan Answer Sheets
For each session:
1. Enter student name and roll number
2. Upload the answer sheet (PDF or image)
3. Click **"Add Sheet"**
4. Repeat for all students or click **"Start Evaluation"** to proceed

### AI Evaluation & Modifications
For each student:
1. **Review AI Evaluation**
   - Marks obtained and percentage
   - Question-wise breakdown
   - AI feedback

2. **Modify if needed** (Optional)
   - Change marks
   - Update feedback
   - Click "Save Modifications"

3. **Navigate**
   - Click **"Scan Next Student"** to evaluate the next sheet
   - Click **"Exit Evaluation"** to stop and export

### Export Results
Choose export format:
- **Excel (CSV)** - Open in Excel, Google Sheets, etc.
- **Text Report** - Formatted text with all details

Download and use the files as needed.

## Key Features

✅ **Mandatory Question Paper** - Must upload before proceeding
✅ **Multiple Source Materials** - Upload unlimited rubrics/answer keys
✅ **Three Session Types** - 1-mark, 7-mark, and custom marking
✅ **Multi-Sheet Loop** - Process multiple students efficiently
✅ **Loop Control** - "Scan Next Student" or "Exit" buttons
✅ **AI Generation** - Optional AI-generated answers
✅ **Manual Modifications** - Override AI marks if needed
✅ **Export Options** - CSV and text format downloads
✅ **Statistics** - View summary stats before exporting

## Troubleshooting

### Page Not Loading
- Clear browser cache: `Ctrl+Shift+Delete` (Windows) or `Cmd+Shift+Delete` (Mac)
- Hard refresh: `Ctrl+Shift+R` or `Cmd+Shift+R`
- Delete localStorage: Open DevTools (F12) → Console → `localStorage.clear()`

### File Not Uploading
- Check file size (max 50MB)
- Verify file format is supported (PDF, DOCX, PPT, PPTX, TXT, Images)
- Ensure browser has sufficient storage

### Evaluation Not Starting
- Confirm question paper is uploaded (required)
- Verify at least one source material is added (required)
- Check that answer sheets are added to the session

### Export Not Working
- Ensure all evaluations are complete
- Check that marks have been assigned
- Verify file format selection (Excel or Text)

## Tips & Best Practices

1. **Prepare Materials First**
   - Have question paper ready
   - Have answer keys/rubrics prepared
   - Scanned answer sheets in one folder

2. **Testing**
   - Start with 1-2 students to test workflow
   - Verify marks before exporting

3. **Data Backup**
   - Export results regularly
   - Keep copies of exported files

4. **For Production Deployment**
   - Deploy Next.js to Vercel
   - Deploy FastAPI backend to Heroku/Railway/Render
   - Switch to database storage (PostgreSQL/MongoDB)
   - Add authentication and authorization
   - Enable HTTPS

## File Formats Supported

**Question Papers & Materials:**
- PDF files
- Microsoft Office: DOC, DOCX, PPT, PPTX
- Text files: TXT, MD
- Images: PNG, JPG, JPEG, GIF

**Answer Sheets:**
- PDF scans
- Images: PNG, JPG, JPEG, GIF

**Export Formats:**
- CSV (opens in Excel/Sheets)
- TXT (plain text report)

## Mock AI Evaluation Features

The built-in mock AI:
- Generates realistic random scores per question
- Provides question-specific feedback (Good, Partial, Needs Review)
- Includes AI confidence scores (70-100%)
- Adapts overall feedback based on percentage
- Processes evaluation in ~1-2 seconds
- No configuration needed - just works!

## Integration with Your Backend

When ready to use your own FastAPI backend:

1. Build your FastAPI server with AI evaluation logic
2. Update `/lib/backend-client.ts` with your API endpoints
3. Replace mock calls in `/app/evaluation-session/[sessionId]/page.tsx`
4. Set `NEXT_PUBLIC_API_URL` environment variable

See `/SETUP_GUIDE.md` section "Integrating Your Own Backend" for detailed steps.

## Next Steps

- Read full documentation in `/SETUP_GUIDE.md`
- Review `/PROJECT_SUMMARY.md` for architecture overview
- Check code comments in key page files
- Ready to integrate your backend? Follow integration guide in SETUP_GUIDE.md

Happy Grading!
