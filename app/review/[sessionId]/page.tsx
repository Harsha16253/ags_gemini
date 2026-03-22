'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Edit2, Save, X } from 'lucide-react';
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

export default function ReviewAndModify() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.sessionId as string;
  
  const [results, setResults] = useState<EvaluationResult[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMarks, setEditMarks] = useState('');
  const [editFeedback, setEditFeedback] = useState('');

  useEffect(() => {
    const resultsData = localStorage.getItem(`results-${sessionId}`);
    if (resultsData) {
      setResults(JSON.parse(resultsData));
    }
  }, [sessionId]);

  const handleEdit = (result: EvaluationResult) => {
    setEditingId(result.sheetId);
    setEditMarks(result.marksObtained.toString());
    setEditFeedback(result.feedback);
  };

  const handleSaveEdit = (sheetId: string) => {
    const updatedResults = results.map(r => {
      if (r.sheetId === sheetId) {
        const marks = parseInt(editMarks);
        return {
          ...r,
          marksObtained: marks,
          percentage: Math.round((marks / r.totalMarks) * 100),
          feedback: editFeedback,
        };
      }
      return r;
    });
    setResults(updatedResults);
    localStorage.setItem(`results-${sessionId}`, JSON.stringify(updatedResults));
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const handleExport = () => {
    router.push(`/export/${sessionId}`);
  };

  const totalClass = results.length > 0
    ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
    : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Link href={`/evaluate/${sessionId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Review & Modify Grades</h1>
            <p className="text-sm text-muted-foreground">Session: {sessionId}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Card className="bg-card border border-border p-4">
              <p className="text-xs text-muted-foreground">Total Students</p>
              <p className="text-2xl font-bold text-primary">{results.length}</p>
            </Card>
            <Card className="bg-card border border-border p-4">
              <p className="text-xs text-muted-foreground">Class Average</p>
              <p className="text-2xl font-bold text-primary">{totalClass}%</p>
            </Card>
            <Card className="bg-card border border-border p-4">
              <p className="text-xs text-muted-foreground">Total Marks</p>
              <p className="text-2xl font-bold text-primary">{results.length > 0 ? results[0].totalMarks : 0}</p>
            </Card>
          </div>

          {/* Results Table */}
          <Card className="bg-card border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/50 border-b border-border">
                  <tr>
                    <th className="text-left p-4 font-semibold text-foreground">Student</th>
                    <th className="text-center p-4 font-semibold text-foreground">Roll</th>
                    <th className="text-center p-4 font-semibold text-foreground">Marks</th>
                    <th className="text-center p-4 font-semibold text-foreground">%</th>
                    <th className="text-center p-4 font-semibold text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {results.map((result) => (
                    <tr key={result.sheetId} className="hover:bg-secondary/20">
                      <td className="p-4 text-foreground">{result.studentName}</td>
                      <td className="p-4 text-center text-muted-foreground">{result.rollNumber}</td>
                      <td className="p-4 text-center text-foreground font-semibold">{result.marksObtained}/{result.totalMarks}</td>
                      <td className="p-4 text-center">
                        <span className="bg-primary/20 text-primary px-2 py-1 rounded text-xs font-medium">
                          {result.percentage}%
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleEdit(result)}
                          className="text-primary hover:text-accent transition-colors"
                        >
                          <Edit2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Edit Modal */}
          {editingId && (
            <Card className="bg-card border border-border p-6 sm:p-8 fixed inset-0 z-50 m-4 flex flex-col justify-center max-w-2xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-foreground">Edit Evaluation</h3>
                <button onClick={handleCancel} className="text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Marks Obtained</label>
                  <input
                    type="number"
                    value={editMarks}
                    onChange={(e) => setEditMarks(e.target.value)}
                    className="w-full bg-input border border-border text-foreground rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Feedback</label>
                  <textarea
                    value={editFeedback}
                    onChange={(e) => setEditFeedback(e.target.value)}
                    rows={4}
                    className="w-full bg-input border border-border text-foreground rounded-md px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  className="flex-1 bg-secondary hover:bg-secondary/80 text-foreground font-medium py-2 px-4 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSaveEdit(editingId)}
                  className="flex-1 bg-primary hover:bg-accent text-primary-foreground font-medium py-2 px-4 rounded-md flex items-center justify-center gap-2 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Link href={`/evaluate/${sessionId}`} className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                Back
              </Button>
            </Link>
            <button
              onClick={handleExport}
              className="flex-1 bg-primary hover:bg-accent text-primary-foreground font-medium py-2 px-4 rounded-md transition-colors"
            >
              Export Marks
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
