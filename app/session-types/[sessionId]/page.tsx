'use client';

import React from "react"

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Award, BookOpen, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface SessionType {
  id: string;
  name: string;
  description: string;
  totalMarks: number;
  icon: React.ReactNode;
  color: string;
}

export default function SessionTypes() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.sessionId as string;
  const [dynamicMarks, setDynamicMarks] = useState('10');
  const [showDynamicInput, setShowDynamicInput] = useState(false);

  const sessionTypes: SessionType[] = [
    {
      id: '1_mark',
      name: '1 Mark Session',
      description: 'For single-mark objective questions',
      totalMarks: 1,
      icon: <Award className="w-6 h-6" />,
      color: 'text-blue-500',
    },
    {
      id: '7_mark',
      name: '7 Mark Session',
      description: 'For detailed subjective questions',
      totalMarks: 7,
      icon: <BookOpen className="w-6 h-6" />,
      color: 'text-purple-500',
    },
  ];

  const handleSelectSession = (sessionTypeId: string) => {
    const sessionData = {
      sessionId,
      selectedSessionType: sessionTypeId,
      selectedAt: new Date().toISOString(),
    };
    localStorage.setItem(`session-type-${sessionId}`, JSON.stringify(sessionData));
    router.push(`/scan/[sessionId]?type=${sessionTypeId}`.replace('[sessionId]', sessionId));
  };

  const handleDynamicSession = () => {
    const marks = parseInt(dynamicMarks) || 10;
    if (marks <= 0) {
      alert('Marks must be greater than 0');
      return;
    }

    const sessionData = {
      sessionId,
      selectedSessionType: 'dynamic',
      dynamicMarks: marks,
      selectedAt: new Date().toISOString(),
    };
    localStorage.setItem(`session-type-${sessionId}`, JSON.stringify(sessionData));
    router.push(`/scan/[sessionId]?type=dynamic&marks=${marks}`.replace('[sessionId]', sessionId));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Link href={`/upload/${sessionId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Create Grading Sessions</h1>
            <p className="text-sm text-muted-foreground">Select session types for your grading</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Info Card */}
          <Card className="bg-accent/10 border border-accent p-4">
            <p className="text-sm text-foreground">
              You can create multiple grading sessions with different marking schemes. Students can submit answer sheets for any session.
            </p>
          </Card>

          {/* Pre-defined Sessions */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Pre-defined Sessions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sessionTypes.map((session) => (
                <Card
                  key={session.id}
                  className="bg-card border border-border p-6 hover:border-primary/50 transition-all cursor-pointer"
                  onClick={() => handleSelectSession(session.id)}
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`${session.color} p-3 rounded-lg bg-primary/10`}>
                      {session.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-1">{session.name}</h3>
                      <p className="text-sm text-muted-foreground">{session.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Marks</p>
                      <p className="text-lg font-bold text-primary">{session.totalMarks}</p>
                    </div>
                    <Button className="bg-primary hover:bg-accent text-primary-foreground">
                      Create
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Dynamic Session */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Custom Session</h2>
            <Card className="bg-card border border-border p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="text-accent p-3 rounded-lg bg-accent/10">
                  <Settings className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1">Dynamic Marking Session</h3>
                  <p className="text-sm text-muted-foreground">Create a custom session with your own total marks</p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-border">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Total Marks
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      max="1000"
                      value={dynamicMarks}
                      onChange={(e) => setDynamicMarks(e.target.value)}
                      className="flex-1 bg-input border border-border rounded-md px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Enter total marks"
                    />
                    <Button
                      onClick={handleDynamicSession}
                      className="bg-primary hover:bg-accent text-primary-foreground"
                    >
                      Create
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Enter a value between 1 and 1000
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Info Section */}
          <Card className="bg-secondary/10 border border-secondary p-4">
            <h3 className="font-semibold text-foreground mb-2">About Sessions</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Each session is independent with its own grading rubric</li>
              <li>• Students can upload answer sheets to any available session</li>
              <li>• Marks are stored separately for each session</li>
              <li>• You can modify AI-generated marks after evaluation</li>
            </ul>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                Cancel
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
