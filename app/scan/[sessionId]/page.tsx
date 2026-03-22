'use client';

import React from "react"
import { Suspense } from 'react';
import Loading from './loading'; // Import the Loading component

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Upload, Plus, X, Camera, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface StudentSheet {
  id: string;
  studentName: string;
  rollNumber: string;
  sessionType: string;
  fileName: string;
  uploadedAt: string;
}

export default function ScanAnswerSheets() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionId = params.sessionId as string;
  const sessionType = searchParams.get('type') || '1_mark';
  const dynamicMarks = searchParams.get('marks') || '10';
  
  const [studentSheets, setStudentSheets] = useState<StudentSheet[]>([]);
  const [formData, setFormData] = useState({
    studentName: '',
    rollNumber: '',
    answerSheetFile: null as File | null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showScanForm, setShowScanForm] = useState(true);

  // Load existing sheets from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(`student-sheets-${sessionId}-${sessionType}`);
    if (stored) {
      setStudentSheets(JSON.parse(stored));
    }
  }, [sessionId, sessionType]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, answerSheetFile: file }));
    }
  };

  const handleAddSheet = async () => {
    if (!formData.studentName.trim() || !formData.rollNumber.trim() || !formData.answerSheetFile) {
      alert('Please fill all fields and select an answer sheet');
      return;
    }

    setIsLoading(true);
    try {
      // Create new student sheet entry
      const newSheet: StudentSheet = {
        id: `SHEET-${Date.now()}`,
        studentName: formData.studentName,
        rollNumber: formData.rollNumber,
        sessionType,
        fileName: formData.answerSheetFile.name,
        uploadedAt: new Date().toISOString(),
      };

      // Add to list
      const updatedSheets = [...studentSheets, newSheet];
      setStudentSheets(updatedSheets);
      
      // Save to localStorage
      localStorage.setItem(`student-sheets-${sessionId}-${sessionType}`, JSON.stringify(updatedSheets));

      // Reset form
      setFormData({
        studentName: '',
        rollNumber: '',
        answerSheetFile: null,
      });
      
      // Reset file input
      const fileInput = document.getElementById('answerSheetInput') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      alert('Answer sheet added successfully!');
    } catch (error) {
      console.error('Error adding sheet:', error);
      alert('Error adding answer sheet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveSheet = (id: string) => {
    const updatedSheets = studentSheets.filter(sheet => sheet.id !== id);
    setStudentSheets(updatedSheets);
    localStorage.setItem(`student-sheets-${sessionId}-${sessionType}`, JSON.stringify(updatedSheets));
  };

  const handleStartEvaluation = () => {
    if (studentSheets.length === 0) {
      alert('Please add at least one student answer sheet');
      return;
    }

    // Save sheets and navigate to evaluation
    localStorage.setItem(`eval-sheets-${sessionId}-${sessionType}`, JSON.stringify(studentSheets));
    router.push(`/evaluation-session/[sessionId]?type=${sessionType}`.replace('[sessionId]', sessionId));
  };

  const handleChangeSession = () => {
    router.push(`/session-types/${sessionId}`);
  };

  const getSessionLabel = () => {
    if (sessionType === '1_mark') return '1 Mark Session';
    if (sessionType === '7_mark') return '7 Mark Session';
    if (sessionType === 'dynamic') return `Dynamic Session (${dynamicMarks} marks)`;
    return 'Session';
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Link href={`/session-types/${sessionId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">Scan Answer Sheets</h1>
            <p className="text-sm text-muted-foreground">{getSessionLabel()}</p>
          </div>
          <Button
            variant="outline"
            onClick={handleChangeSession}
            className="bg-transparent"
          >
            Change Session
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm overflow-x-auto pb-2">
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">✓</div>
              <span className="text-foreground whitespace-nowrap">Materials</span>
            </div>
            <div className="flex-1 h-px bg-border min-w-4"></div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">✓</div>
              <span className="text-foreground whitespace-nowrap">Sessions</span>
            </div>
            <div className="flex-1 h-px bg-border min-w-4"></div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">3</div>
              <span className="text-foreground whitespace-nowrap">Scan</span>
            </div>
            <div className="flex-1 h-px bg-border min-w-4"></div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-6 h-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-xs font-bold">4</div>
              <span className="text-muted-foreground whitespace-nowrap">Evaluate</span>
            </div>
          </div>

          {/* Add Sheet Form */}
          {showScanForm && (
            <Card className="bg-card border border-border p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-foreground mb-4">Add Student Answer Sheet</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">Student Name *</label>
                    <input
                      type="text"
                      placeholder="e.g., John Doe"
                      value={formData.studentName}
                      onChange={(e) => setFormData(prev => ({ ...prev, studentName: e.target.value }))}
                      className="w-full bg-input border border-border rounded-md px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">Roll Number *</label>
                    <input
                      type="text"
                      placeholder="e.g., 001"
                      value={formData.rollNumber}
                      onChange={(e) => setFormData(prev => ({ ...prev, rollNumber: e.target.value }))}
                      className="w-full bg-input border border-border rounded-md px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">Answer Sheet Image/PDF *</label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => document.getElementById('answerSheetInput')?.click()}>
                    <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground mb-1">
                      {formData.answerSheetFile ? formData.answerSheetFile.name : 'Click to upload'}
                    </p>
                    <p className="text-xs text-muted-foreground">PDF, PNG, JPG, GIF - Up to 50MB</p>
                    <input
                      id="answerSheetInput"
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleAddSheet}
                    disabled={isLoading}
                    className="flex-1 bg-primary hover:bg-accent text-primary-foreground"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {isLoading ? 'Adding...' : 'Add Sheet'}
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Added Sheets List */}
          {studentSheets.length > 0 && (
            <Card className="bg-card border border-border p-6 sm:p-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Added Answer Sheets ({studentSheets.length})</h3>
                <Button
                  variant="outline"
                  onClick={() => setShowScanForm(!showScanForm)}
                  className="bg-transparent"
                >
                  {showScanForm ? 'Hide Form' : 'Add More'}
                </Button>
              </div>

              <div className="space-y-2">
                {studentSheets.map((sheet) => (
                  <div key={sheet.id} className="bg-secondary/10 border border-secondary rounded-lg p-4 flex items-center gap-4">
                    <Check className="w-5 h-5 text-primary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{sheet.studentName}</p>
                      <p className="text-xs text-muted-foreground">Roll: {sheet.rollNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">File: {sheet.fileName}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveSheet(sheet.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Empty State */}
          {studentSheets.length === 0 && !showScanForm && (
            <Card className="bg-secondary/10 border border-secondary p-8 text-center">
              <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-foreground font-medium mb-2">No answer sheets added yet</p>
              <p className="text-sm text-muted-foreground mb-4">Add student answer sheets to start evaluation</p>
              <Button
                onClick={() => setShowScanForm(true)}
                className="bg-primary hover:bg-accent text-primary-foreground"
              >
                Add First Sheet
              </Button>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Link href={`/session-types/${sessionId}`} className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                Back
              </Button>
            </Link>
            <button
              onClick={handleStartEvaluation}
              disabled={studentSheets.length === 0}
              className="flex-1 bg-primary hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-medium py-2 px-4 rounded-md transition-colors"
            >
              Start Evaluation
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

// Export the Loading component wrapped in Suspense
export const unstable_getServerSession = () => {
  return (
    <Suspense fallback={null}>
      <ScanAnswerSheets />
    </Suspense>
  );
};
