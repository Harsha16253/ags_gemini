'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Download, FileJson, File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface StudentEvaluation {
  id: string;
  studentName: string;
  rollNumber: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  feedback: string;
  questionWiseScores?: Array<{
    questionNumber: number;
    marksObtained: number;
    marksTotal: number;
    feedback: string;
  }>;
  modified: boolean;
  modifiedAt?: string;
}

interface ExportStats {
  totalStudents: number;
  highestMarks: number;
  lowestMarks: number;
  averagePercentage: number;
}

export default function ExportMarks() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionId = params.sessionId as string;
  const sessionType = searchParams.get('type') || '1_mark';

  const [evaluations, setEvaluations] = useState<StudentEvaluation[]>([]);
  const [stats, setStats] = useState<ExportStats | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');

  useEffect(() => {
    // Load evaluations from localStorage
    const stored = localStorage.getItem(`evaluations-${sessionId}-${sessionType}`);
    if (stored) {
      const evals = JSON.parse(stored).filter((e: any) => e !== null);
      setEvaluations(evals);

      // Calculate statistics
      if (evals.length > 0) {
        const marks = evals.map((e: any) => e.marksObtained);
        const percentages = evals.map((e: any) => e.percentage);

        setStats({
          totalStudents: evals.length,
          highestMarks: Math.max(...marks),
          lowestMarks: Math.min(...marks),
          averagePercentage: Math.round(
            percentages.reduce((a: number, b: number) => a + b, 0) / evals.length
          ),
        });
      }
    }
  }, [sessionId, sessionType]);

  const getSessionLabel = () => {
    if (sessionType === '1_mark') return '1 Mark Session';
    if (sessionType === '7_mark') return '7 Mark Session';
    if (sessionType === 'dynamic') return 'Dynamic Session';
    return sessionType;
  };

  const generateCSV = () => {
    let csv = 'Student Name,Roll Number,Marks Obtained,Total Marks,Percentage,Feedback,Modified\n';

    evaluations.forEach((evaluation) => {
      const feedback = evaluation.feedback.replace(/"/g, '""'); // Escape quotes
      csv += `"${evaluation.studentName}","${evaluation.rollNumber}",${evaluation.marksObtained},${evaluation.totalMarks},${evaluation.percentage}%,"${feedback}","${evaluation.modified ? 'Yes' : 'No'}"\n`;
    });

    return csv;
  };

  const generateDocContent = () => {
    let doc = '';
    doc += 'AI GRADING SYSTEM - EVALUATION REPORT\n';
    doc += '='.repeat(50) + '\n\n';

    doc += `Session Type: ${getSessionLabel()}\n`;
    doc += `Session ID: ${sessionId}\n`;
    doc += `Generated: ${new Date().toLocaleString()}\n\n`;

    doc += 'SUMMARY STATISTICS\n';
    doc += '-'.repeat(50) + '\n';
    doc += `Total Students Evaluated: ${stats?.totalStudents || 0}\n`;
    doc += `Highest Marks: ${stats?.highestMarks || 0}\n`;
    doc += `Lowest Marks: ${stats?.lowestMarks || 0}\n`;
    doc += `Average Percentage: ${stats?.averagePercentage || 0}%\n\n`;

    doc += 'DETAILED RESULTS\n';
    doc += '-'.repeat(50) + '\n';

    evaluations.forEach((evaluation, index) => {
      doc += `\n${index + 1}. ${evaluation.studentName} (Roll: ${evaluation.rollNumber})\n`;
      doc += `   Marks: ${evaluation.marksObtained}/${evaluation.totalMarks} (${evaluation.percentage}%)\n`;
      doc += `   Feedback: ${evaluation.feedback}\n`;
      if (evaluation.modified) {
        doc += `   [Modified at ${evaluation.modifiedAt}]\n`;
      }
      if (evaluation.questionWiseScores) {
        doc += `   Question-wise Breakdown:\n`;
        evaluation.questionWiseScores.forEach((score) => {
          doc += `      Q${score.questionNumber}: ${score.marksObtained}/${score.marksTotal} - ${score.feedback}\n`;
        });
      }
    });

    return doc;
  };

  const handleDownloadCSV = () => {
    setIsExporting(true);
    try {
      const csv = generateCSV();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `grading_results_${sessionId}_${new Date().getTime()}.csv`);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setExportMessage('CSV exported successfully!');
      setTimeout(() => setExportMessage(''), 3000);
    } catch (error) {
      console.error('CSV export error:', error);
      setExportMessage('Error exporting CSV');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadDocTxt = () => {
    setIsExporting(true);
    try {
      const content = generateDocContent();
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `grading_report_${sessionId}_${new Date().getTime()}.txt`);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setExportMessage('Text report exported successfully!');
      setTimeout(() => setExportMessage(''), 3000);
    } catch (error) {
      console.error('Document export error:', error);
      setExportMessage('Error exporting report');
    } finally {
      setIsExporting(false);
    }
  };

  if (evaluations.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="bg-card border border-border p-8 max-w-md text-center">
          <p className="text-foreground mb-4">No evaluations to export</p>
          <Link href={`/session-types/${sessionId}`}>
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
          <Link href={`/evaluation-session/${sessionId}?type=${sessionType}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Export Results</h1>
            <p className="text-sm text-muted-foreground">{getSessionLabel()}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Success Message */}
          {exportMessage && (
            <Card className="bg-green-500/20 border border-green-500 p-4">
              <p className="text-green-500 text-sm font-medium">{exportMessage}</p>
            </Card>
          )}

          {/* Statistics */}
          {stats && (
            <Card className="bg-card border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Summary Statistics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-primary/10 rounded-lg p-4 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Total Students</p>
                  <p className="text-2xl font-bold text-primary">{stats.totalStudents}</p>
                </div>
                <div className="bg-accent/10 rounded-lg p-4 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Highest</p>
                  <p className="text-2xl font-bold text-accent">{stats.highestMarks}</p>
                </div>
                <div className="bg-destructive/10 rounded-lg p-4 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Lowest</p>
                  <p className="text-2xl font-bold text-destructive">{stats.lowestMarks}</p>
                </div>
                <div className="bg-secondary/10 rounded-lg p-4 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Average %</p>
                  <p className="text-2xl font-bold text-secondary">{stats.averagePercentage}%</p>
                </div>
              </div>
            </Card>
          )}

          {/* Export Options */}
          <Card className="bg-card border border-border p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-foreground mb-6">Export Format</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* CSV Export */}
              <button
                onClick={handleDownloadCSV}
                disabled={isExporting}
                className="bg-primary hover:bg-accent disabled:opacity-50 text-primary-foreground font-medium py-3 px-4 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <FileJson className="w-5 h-5" />
                Download as Excel (CSV)
              </button>

              {/* TXT Export */}
              <button
                onClick={handleDownloadDocTxt}
                disabled={isExporting}
                className="bg-accent hover:bg-primary disabled:opacity-50 text-accent-foreground font-medium py-3 px-4 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <File className="w-5 h-5" />
                Download as Report (TXT)
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              CSV files can be opened in Excel, Google Sheets, or any spreadsheet application.
              TXT files provide a formatted report view.
            </p>
          </Card>

          {/* Results Table */}
          <Card className="bg-card border border-border p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-foreground mb-4">Evaluation Results</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border">
                  <tr>
                    <th className="text-left py-3 px-2 font-medium text-foreground">#</th>
                    <th className="text-left py-3 px-2 font-medium text-foreground">Student</th>
                    <th className="text-left py-3 px-2 font-medium text-foreground">Roll</th>
                    <th className="text-center py-3 px-2 font-medium text-foreground">Marks</th>
                    <th className="text-center py-3 px-2 font-medium text-foreground">%</th>
                    <th className="text-center py-3 px-2 font-medium text-foreground">Modified</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluations.map((evaluation, index) => (
                    <tr key={evaluation.id} className="border-b border-border hover:bg-secondary/5 transition-colors">
                      <td className="py-3 px-2 text-foreground">{index + 1}</td>
                      <td className="py-3 px-2 text-foreground truncate">{evaluation.studentName}</td>
                      <td className="py-3 px-2 text-foreground">{evaluation.rollNumber}</td>
                      <td className="py-3 px-2 text-center text-primary font-semibold">
                        {evaluation.marksObtained}/{evaluation.totalMarks}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <span className={`font-semibold ${evaluation.percentage >= 60 ? 'text-green-500' : evaluation.percentage >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>
                          {evaluation.percentage}%
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center">
                        {evaluation.modified ? (
                          <span className="text-accent font-medium">Yes</span>
                        ) : (
                          <span className="text-muted-foreground">No</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                Home
              </Button>
            </Link>
            <Link href={`/dashboard`} className="flex-1">
              <Button className="w-full bg-primary hover:bg-accent text-primary-foreground">
                View Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
