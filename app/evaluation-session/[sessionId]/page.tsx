'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowLeft, Edit2, CheckCircle, X, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Loading from './loading'; // Import the Loading component

interface StudentEvaluation {
  id: string;
  studentName: string;
  rollNumber: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  feedback: string;
  questionWiseScores: Array<{
    questionNumber: number;
    marksObtained: number;
    marksTotal: number;
    feedback: string;
    aiConfidence: number;
  }>;
  modified: boolean;
  modifiedAt?: string;
}

interface StudentSheet {
  id: string;
  studentName: string;
  rollNumber: string;
  fileName: string;
}

const EvaluationSession = () => {
  const router = useRouter();
  const params = useParams();
  const sessionType = useSearchParams().get('type') || '1_mark';

  const [sheets, setSheets] = useState<StudentSheet[]>([]);
  const [evaluations, setEvaluations] = useState<StudentEvaluation[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [editingMarks, setEditingMarks] = useState<number | null>(null);
  const [editingFeedback, setEditingFeedback] = useState<string>('');

  const getTotalMarks = () => {
    const type = sessionType;
    if (type === '1_mark') return 1;
    if (type === '7_mark') return 7;
    if (type === 'dynamic') return parseInt(sessionType.get('marks') || '10');
    return 10;
  };

  // Load sheets from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(`eval-sheets-${params.sessionId}-${sessionType}`);
    if (stored) {
      const storedSheets = JSON.parse(stored);
      setSheets(storedSheets);
      // Initialize evaluations array
      setEvaluations(new Array(storedSheets.length).fill(null));
    }
  }, [params.sessionId, sessionType]);

  // Auto-evaluate current sheet
  useEffect(() => {
    if (sheets.length > 0 && currentIndex < sheets.length && !evaluations[currentIndex]) {
      performEvaluation();
    }
  }, [currentIndex, sheets]);

  const performEvaluation = async () => {
    setIsLoading(true);
    try {
      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 1200));

      const totalMarks = getTotalMarks();
      const numQuestions = sessionType === '1_mark' ? 1 : sessionType === '7_mark' ? 7 : 3;
      const questionWiseScores = [];
      let totalObtained = 0;

      // Mock AI evaluation - generates realistic scores
      for (let i = 0; i < numQuestions; i++) {
        const marksPerQuestion = totalMarks / numQuestions;
        const scoreMultiplier = Math.random() > 0.3 ? (Math.random() > 0.5 ? 1 : 0.5) : 0;
        const marks = marksPerQuestion * scoreMultiplier;

        questionWiseScores.push({
          questionNumber: i + 1,
          marksObtained: Math.round(marks * 100) / 100,
          marksTotal: Math.round(marksPerQuestion * 100) / 100,
          feedback: scoreMultiplier === 1 ? 'Good Answer' : scoreMultiplier === 0.5 ? 'Partially Correct' : 'Needs Review',
          aiConfidence: Math.round(Math.random() * 30 + 70),
        });

        totalObtained += marks;
      }

      // Generate mock AI feedback based on performance
      const percentage = Math.round((totalObtained / totalMarks) * 100);
      let feedbackText = '';
      if (percentage >= 80) {
        feedbackText = `Excellent performance! ${percentage}% - Strong grasp of concepts.`;
      } else if (percentage >= 60) {
        feedbackText = `Good work! ${percentage}% - Most concepts understood. Review weak areas.`;
      } else if (percentage >= 40) {
        feedbackText = `Fair attempt - ${percentage}%. Study the fundamentals and try again.`;
      } else {
        feedbackText = `Needs improvement - ${percentage}%. Comprehensive review recommended.`;
      }

      const evaluation: StudentEvaluation = {
        id: `EVAL-${Date.now()}`,
        studentName: sheets[currentIndex].studentName,
        rollNumber: sheets[currentIndex].rollNumber,
        marksObtained: Math.round(totalObtained * 100) / 100,
        totalMarks,
        percentage,
        feedback: feedbackText,
        questionWiseScores,
        modified: false,
      };

      const newEvaluations = [...evaluations];
      newEvaluations[currentIndex] = evaluation;
      setEvaluations(newEvaluations);

      setEditingMarks(evaluation.marksObtained);
      setEditingFeedback(evaluation.feedback);
    } catch (error) {
      console.error('Evaluation error:', error);
      alert('Error evaluating sheet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveModifications = () => {
    if (editingMarks === null) return;

    const newEvaluations = [...evaluations];
    if (newEvaluations[currentIndex]) {
      newEvaluations[currentIndex].marksObtained = editingMarks;
      newEvaluations[currentIndex].feedback = editingFeedback;
      newEvaluations[currentIndex].percentage = Math.round((editingMarks / getTotalMarks()) * 100);
      newEvaluations[currentIndex].modified = true;
      newEvaluations[currentIndex].modifiedAt = new Date().toISOString();
      setEvaluations(newEvaluations);
    }

    alert('Changes saved!');
  };

  const handleScanNextStudent = () => {
    if (currentIndex < sheets.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      alert('All sheets evaluated!');
      handleFinishEvaluation();
    }
  };

  const handleBreakLoop = () => {
    if (confirm('Are you sure? You can complete remaining evaluations later.')) {
      handleFinishEvaluation();
    }
  };

  const handleFinishEvaluation = () => {
    // Save evaluations to localStorage
    localStorage.setItem(`evaluations-${params.sessionId}-${sessionType}`, JSON.stringify(evaluations));
    router.push(`/export/${params.sessionId}?type=${sessionType}`);
  };

  const currentEvaluation = evaluations[currentIndex];
  const currentSheet = sheets[currentIndex];

  if (sheets.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="bg-card border border-border p-8 max-w-md text-center">
          <p className="text-foreground mb-4">No answer sheets to evaluate</p>
          <Link href={`/session-types/${params.sessionId}`}>
            <Button className="bg-primary hover:bg-accent text-primary-foreground">
              Go Back
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Link href={`/scan/${params.sessionId}?type=${sessionType}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">AI Evaluation</h1>
            <p className="text-sm text-muted-foreground">
              Student {currentIndex + 1} of {sheets.length}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Student Info Card */}
          <Card className="bg-primary/10 border border-primary p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Student Name</p>
                <p className="text-lg font-semibold text-foreground">{currentSheet?.studentName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Roll Number</p>
                <p className="text-lg font-semibold text-foreground">{currentSheet?.rollNumber}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">File</p>
                <p className="text-sm font-medium text-foreground truncate">{currentSheet?.fileName}</p>
              </div>
            </div>
          </Card>

          {isLoading ? (
            <Loading /> // Use the Loading component here
          ) : currentEvaluation ? (
            <>
              {/* Evaluation Results */}
              <Card className="bg-card border border-border p-6 sm:p-8">
                <h3 className="text-lg font-semibold text-foreground mb-6">AI Generated Evaluation</h3>

                {/* Marks Display */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-secondary/10 rounded-lg p-4 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Marks Obtained</p>
                    <p className="text-3xl font-bold text-primary">{currentEvaluation.marksObtained}</p>
                  </div>
                  <div className="bg-secondary/10 rounded-lg p-4 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Total Marks</p>
                    <p className="text-3xl font-bold text-accent">{currentEvaluation.totalMarks}</p>
                  </div>
                  <div className="bg-secondary/10 rounded-lg p-4 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Percentage</p>
                    <p className="text-3xl font-bold text-green-500">{currentEvaluation.percentage}%</p>
                  </div>
                </div>

                {/* Feedback */}
                <div className="mb-6">
                  <p className="text-sm font-medium text-foreground mb-2">AI Feedback</p>
                  <p className="text-foreground bg-secondary/10 rounded p-3 text-sm">
                    {currentEvaluation.feedback}
                  </p>
                </div>

                {/* Question Wise Scores */}
                <div>
                  <p className="text-sm font-medium text-foreground mb-4">Question-wise Breakdown</p>
                  <div className="space-y-2">
                    {currentEvaluation.questionWiseScores.map((score) => (
                      <div key={score.questionNumber} className="bg-secondary/10 rounded-lg p-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-foreground">Question {score.questionNumber}</p>
                          <p className="text-xs text-muted-foreground">{score.feedback}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-primary">
                            {score.marksObtained}/{score.marksTotal}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Modification Form */}
              <Card className="bg-accent/10 border border-accent p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-6">
                  <Edit2 className="w-5 h-5 text-accent" />
                  <h3 className="text-lg font-semibold text-foreground">Modify Evaluation</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Marks Obtained (Max: {getTotalMarks()})
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={getTotalMarks()}
                      step="0.5"
                      value={editingMarks}
                      onChange={(e) => setEditingMarks(parseFloat(e.target.value) || 0)}
                      className="w-full bg-input border border-border rounded-md px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Feedback
                    </label>
                    <textarea
                      value={editingFeedback}
                      onChange={(e) => setEditingFeedback(e.target.value)}
                      rows={3}
                      className="w-full bg-input border border-border rounded-md px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                      placeholder="Enter your feedback"
                    />
                  </div>

                  <Button
                    onClick={handleSaveModifications}
                    className="w-full bg-accent hover:bg-primary text-accent-foreground"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Modifications
                  </Button>

                  {currentEvaluation.modified && (
                    <div className="flex items-center gap-2 text-sm text-green-500">
                      <CheckCircle className="w-4 h-4" />
                      <span>Marked as modified</span>
                    </div>
                  )}
                </div>
              </Card>

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleBreakLoop}
                  variant="outline"
                  className="flex-1 bg-transparent"
                >
                  <X className="w-4 h-4 mr-2" />
                  Exit Evaluation
                </Button>
                <button
                  onClick={handleScanNextStudent}
                  className="flex-1 bg-primary hover:bg-accent text-primary-foreground font-medium py-2 px-4 rounded-md transition-colors"
                >
                  {currentIndex < sheets.length - 1 ? 'Scan Next Student' : 'Complete & Export'}
                </button>
              </div>
            </>
          ) : null}
        </div>
      </main>
    </div>
  );
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <EvaluationSession />
    </Suspense>
  );
}
