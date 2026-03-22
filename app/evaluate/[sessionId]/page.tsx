'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Loader, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface EvaluationResult {
  sheetId: string;
  studentName: string;
  rollNumber: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  feedback: string;
}

export default function EvaluateAnswers() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.sessionId as string;
  
  const [isEvaluating, setIsEvaluating] = useState(true);
  const [results, setResults] = useState<EvaluationResult[]>([]);

  useEffect(() => {
    // Simulate AI evaluation
    const timer = setTimeout(() => {
      const sheetsData = localStorage.getItem(`sheets-${sessionId}`);
      if (sheetsData) {
        const sheets = JSON.parse(sheetsData);
        const evaluated = sheets.map((sheet: any, index: number) => ({
          sheetId: sheet.id,
          studentName: sheet.studentName,
          rollNumber: sheet.rollNumber,
          marksObtained: Math.floor(Math.random() * 80) + 20,
          totalMarks: 100,
          percentage: Math.floor(Math.random() * 80) + 20,
          feedback: ['Good understanding of concepts. Minor calculation errors.', 'Excellent work. Clear explanations throughout.', 'Needs improvement in step-by-step solutions.', 'Well-organized answers with proper examples.'][index % 4],
        }));
        setResults(evaluated);
        localStorage.setItem(`results-${sessionId}`, JSON.stringify(evaluated));
        setIsEvaluating(false);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [sessionId]);

  const handleProceed = () => {
    router.push(`/review/${sessionId}`);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Link href={`/scan/${sessionId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">AI Evaluation in Progress</h1>
            <p className="text-sm text-muted-foreground">Session: {sessionId}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Steps */}
          <div className="flex items-center gap-4 text-sm mb-8">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">✓</div>
              <span className="text-foreground">Upload Materials</span>
            </div>
            <div className="flex-1 h-px bg-border"></div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">✓</div>
              <span className="text-foreground">Scan Answers</span>
            </div>
            <div className="flex-1 h-px bg-border"></div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">3</div>
              <span className="text-foreground">Grade</span>
            </div>
          </div>

          {isEvaluating ? (
            <Card className="bg-card border border-border p-8 sm:p-12 text-center space-y-6">
              <div className="flex justify-center">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 rounded-full border-4 border-border"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin"></div>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-foreground">Evaluating Answer Sheets</h3>
                <p className="text-muted-foreground">Our AI system is analyzing responses and assigning marks...</p>
              </div>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Results Summary */}
              <Card className="bg-card border border-border p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <CheckCircle className="w-6 h-6 text-primary" />
                  <h3 className="text-lg font-semibold text-foreground">Evaluation Complete</h3>
                </div>
                <p className="text-muted-foreground mb-6">All {results.length} answer sheets have been evaluated by the AI system.</p>
              </Card>

              {/* Results List */}
              <div className="space-y-4">
                {results.map((result) => (
                  <Card key={result.sheetId} className="bg-card border border-border p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Student</p>
                        <p className="font-semibold text-foreground">{result.studentName}</p>
                        <p className="text-sm text-muted-foreground">Roll: {result.rollNumber}</p>
                      </div>
                      <div className="sm:text-right">
                        <p className="text-sm text-muted-foreground">Marks</p>
                        <p className="text-2xl font-bold text-primary">{result.marksObtained}/{result.totalMarks}</p>
                        <p className="text-sm text-accent">{result.percentage}%</p>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="text-xs text-muted-foreground">AI Feedback</p>
                      <p className="text-sm text-foreground mt-1">{result.feedback}</p>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Link href={`/scan/${sessionId}`} className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent">
                    Back
                  </Button>
                </Link>
                <button
                  onClick={handleProceed}
                  className="flex-1 bg-primary hover:bg-accent text-primary-foreground font-medium py-2 px-4 rounded-md transition-colors"
                >
                  Review & Modify
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
