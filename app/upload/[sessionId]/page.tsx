'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Upload, FileText, CheckCircle, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface UploadedFiles {
  questionPaper: File | null;
  sourceMaterials: File[];
}

export default function UploadMaterials() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.sessionId as string;
  
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFiles>({
    questionPaper: null,
    sourceMaterials: [],
  });
  const [aiGeneratedAnswersEnabled, setAiGeneratedAnswersEnabled] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const allowedFormats = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'txt', 'jpg', 'jpeg', 'png', 'gif'];

  const handleQuestionPaperUpload = (file: File) => {
    setUploadedFiles(prev => ({
      ...prev,
      questionPaper: file,
    }));
  };

  const handleAddSourceMaterial = (file: File) => {
    setUploadedFiles(prev => ({
      ...prev,
      sourceMaterials: [...prev.sourceMaterials, file],
    }));
  };

  const handleRemoveSourceMaterial = (index: number) => {
    setUploadedFiles(prev => ({
      ...prev,
      sourceMaterials: prev.sourceMaterials.filter((_, i) => i !== index),
    }));
  };

  const handleProceed = async () => {
    if (!uploadedFiles.questionPaper || uploadedFiles.sourceMaterials.length === 0) {
      alert('Please upload question paper and at least one source material');
      return;
    }

    setIsUploading(true);
    try {
      // Simulate file processing delay (mock AI backend)
      await new Promise(resolve => setTimeout(resolve, 1500));

      const sessionData = {
        sessionId,
        questionPaper: uploadedFiles.questionPaper.name,
        questionPaperSize: uploadedFiles.questionPaper.size,
        sourceMaterials: uploadedFiles.sourceMaterials.map(f => ({ name: f.name, size: f.size })),
        aiGeneratedAnswersEnabled,
        uploadedAt: new Date().toISOString(),
      };
      localStorage.setItem(`session-${sessionId}`, JSON.stringify(sessionData));
      
      // Proceed to session type selection
      router.push(`/session-types/${sessionId}`);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error processing materials');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = (type: string, file: File) => {
    if (type === 'examPaper') {
      setUploadedFiles(prev => ({
        ...prev,
        examPaper: file,
      }));
    } else if (type === 'answerKey') {
      setUploadedFiles(prev => ({
        ...prev,
        answerKey: file,
      }));
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Link href={`/session`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Upload Materials</h1>
            <p className="text-sm text-muted-foreground">Session: {sessionId}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Steps */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">1</div>
              <span className="text-foreground">Upload Materials</span>
            </div>
            <div className="flex-1 h-px bg-border"></div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-xs font-bold">2</div>
              <span className="text-muted-foreground">Scan Answers</span>
            </div>
            <div className="flex-1 h-px bg-border"></div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-xs font-bold">3</div>
              <span className="text-muted-foreground">Grade</span>
            </div>
          </div>

          {/* Question Paper Upload - MANDATORY */}
          <Card className="bg-card border-2 border-primary p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground">Question Paper</h3>
                    <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded">REQUIRED</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Upload the exam question paper</p>
                </div>
              </div>

              {uploadedFiles.questionPaper ? (
                <div className="bg-primary/10 border border-primary rounded-lg p-4 flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{uploadedFiles.questionPaper.name}</p>
                    <p className="text-xs text-muted-foreground">{(uploadedFiles.questionPaper.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button
                    onClick={() => setUploadedFiles(prev => ({ ...prev, questionPaper: null }))}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-primary rounded-lg p-8 text-center hover:border-accent transition-colors cursor-pointer"
                  onClick={() => document.getElementById('questionPaperInput')?.click()}>
                  <Upload className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium text-foreground mb-1">Click to upload</p>
                  <p className="text-xs text-muted-foreground">PDF, DOC, DOCX, PPT, PPTX, TXT, Images - Up to 50MB</p>
                  <input
                    id="questionPaperInput"
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,image/*"
                    onChange={(e) => e.target.files?.[0] && handleQuestionPaperUpload(e.target.files[0])}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </Card>

          {/* Source Materials Upload - MULTIPLE */}
          <Card className="bg-card border border-border p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground">Source Answer Materials</h3>
                    <span className="bg-accent text-accent-foreground text-xs font-bold px-2 py-0.5 rounded">REQUIRED</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Upload rubrics, answer keys, marking schemes (Add multiple)</p>
                </div>
              </div>

              {uploadedFiles.sourceMaterials.length > 0 ? (
                <div className="space-y-2">
                  {uploadedFiles.sourceMaterials.map((file, index) => (
                    <div key={index} className="bg-secondary/10 border border-secondary rounded-lg p-3 flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-accent flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                      <button
                        onClick={() => handleRemoveSourceMaterial(index)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-accent/50 transition-colors cursor-pointer"
                onClick={() => document.getElementById('sourceMaterialInput')?.click()}>
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground mb-1">Click to add material</p>
                <p className="text-xs text-muted-foreground">PDF, DOC, DOCX, PPT, PPTX, TXT, Images</p>
                <input
                  id="sourceMaterialInput"
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,image/*"
                  onChange={(e) => {
                    Array.from(e.target.files || []).forEach(file => {
                      handleAddSourceMaterial(file);
                    });
                  }}
                  className="hidden"
                />
              </div>
            </div>
          </Card>

          {/* AI Generated Answers Toggle */}
          {uploadedFiles.questionPaper && uploadedFiles.sourceMaterials.length > 0 && (
            <Card className="bg-accent/10 border border-accent p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5 text-accent" />
                  <div>
                    <h3 className="font-semibold text-foreground">AI-Generated Answers</h3>
                    <p className="text-sm text-muted-foreground">Allow AI to suggest answers for reference</p>
                  </div>
                </div>
                <button
                  onClick={() => setAiGeneratedAnswersEnabled(!aiGeneratedAnswersEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    aiGeneratedAnswersEnabled ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      aiGeneratedAnswersEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </Card>
          )}

          {/* Answer Key Upload */}
          <Card className="bg-card border border-border p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1">Answer Key / Rubric</h3>
                  <p className="text-sm text-muted-foreground">Upload answer key with marking scheme</p>
                </div>
              </div>

              {uploadedFiles.answerKey ? (
                <div className="bg-secondary/20 border border-secondary rounded-lg p-4 flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{uploadedFiles.answerKey.name}</p>
                    <p className="text-xs text-muted-foreground">{(uploadedFiles.answerKey.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => document.getElementById('answerKeyInput')?.click()}>
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm font-medium text-foreground mb-1">Click to upload</p>
                  <p className="text-xs text-muted-foreground">PDF, PNG, JPG, DOC up to 10MB</p>
                  <input
                    id="answerKeyInput"
                    type="file"
                    accept="image/*,.pdf,.doc,.docx,.txt"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload('answerKey', e.target.files[0])}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                Cancel
              </Button>
            </Link>
              <button
                  onClick={handleProceed}
                  disabled={!uploadedFiles.questionPaper || uploadedFiles.sourceMaterials.length === 0 || isUploading}
                  className="flex-1 bg-primary hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-medium py-2 px-4 rounded-md transition-colors"
                >
                  {isUploading ? 'Processing Materials...' : 'Create Sessions'}
                </button>
          </div>
        </div>
      </main>
    </div>
  );
}
