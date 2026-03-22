'use client';

import React from "react"

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface SessionData {
  id: string;
  name: string;
  subject: string;
  totalMarks: number;
}

export default function CreateSession() {
  const router = useRouter();
  const [formData, setFormData] = useState<SessionData>({
    id: `SESSION-${Date.now()}`,
    name: '',
    subject: '',
    totalMarks: 100,
  });
  const [errors, setErrors] = useState<Partial<SessionData>>({});

  const validateForm = () => {
    const newErrors: Partial<SessionData> = {};
    if (!formData.name.trim()) newErrors.name = 'Session name is required';
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (formData.totalMarks <= 0) newErrors.totalMarks = 'Total marks must be greater than 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      localStorage.setItem(`session-${formData.id}`, JSON.stringify(formData));
      router.push(`/upload/${formData.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Create New Session</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <Card className="bg-card border border-border p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Session Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Session Name
                </label>
                <Input
                  type="text"
                  placeholder="e.g., Mathematics Final Exam 2024"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-input border border-border text-foreground placeholder-muted-foreground"
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
              </div>

              {/* Subject */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Subject
                </label>
                <Input
                  type="text"
                  placeholder="e.g., Mathematics, Physics, Chemistry"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="bg-input border border-border text-foreground placeholder-muted-foreground"
                />
                {errors.subject && <p className="text-sm text-destructive">{errors.subject}</p>}
              </div>

              {/* Total Marks */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Total Marks
                </label>
                <Input
                  type="number"
                  min="1"
                  value={formData.totalMarks}
                  onChange={(e) => setFormData({ ...formData, totalMarks: parseInt(e.target.value) })}
                  className="bg-input border border-border text-foreground"
                />
                {errors.totalMarks && <p className="text-sm text-destructive">{errors.totalMarks}</p>}
              </div>

              {/* Session ID Display */}
              <div className="bg-secondary/20 border border-secondary rounded-lg p-4">
                <p className="text-xs text-muted-foreground">Session ID</p>
                <p className="text-sm font-mono text-foreground">{formData.id}</p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Link href="/" className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent">
                    Cancel
                  </Button>
                </Link>
                <button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-accent text-primary-foreground font-medium py-2 px-4 rounded-md flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Create Session
                </button>
              </div>
            </form>
          </Card>

          {/* Info */}
          <div className="mt-6 bg-secondary/10 border border-secondary rounded-lg p-4 sm:p-6">
            <h3 className="font-semibold text-foreground mb-2">Session Information</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Each session tracks one exam or assessment</li>
              <li>• Session ID is unique and cannot be changed</li>
              <li>• Total marks define the maximum score for this session</li>
              <li>• You can modify settings after creation</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
