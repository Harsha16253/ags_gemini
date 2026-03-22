'use client';

import Link from 'next/link';
import { ArrowLeft, Plus, Eye, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function SessionsList() {
  const mockSessions = [
    {
      id: 'SESSION-1705327800000',
      name: 'Mathematics Final Exam',
      subject: 'Mathematics',
      date: '2025-01-15',
      students: 42,
      status: 'completed',
    },
    {
      id: 'SESSION-1705241400000',
      name: 'Physics Midterm Assessment',
      subject: 'Physics',
      date: '2025-01-14',
      students: 38,
      status: 'completed',
    },
    {
      id: 'SESSION-1705155000000',
      name: 'Chemistry Quiz',
      subject: 'Chemistry',
      date: '2025-01-13',
      students: 35,
      status: 'completed',
    },
  ];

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
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">All Sessions</h1>
            <p className="text-sm text-muted-foreground">{mockSessions.length} sessions found</p>
          </div>
          <Link href="/session">
            <Button className="bg-primary hover:bg-accent text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              New Session
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 gap-4">
            {mockSessions.map((session) => (
              <Card key={session.id} className="bg-card border border-border p-6 hover:border-primary/50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-2">{session.name}</h3>
                    <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-6 text-sm text-muted-foreground">
                      <span>Subject: {session.subject}</span>
                      <span>Students: {session.students}</span>
                      <span>Date: {new Date(session.date).toLocaleDateString()}</span>
                      <span className="inline-block bg-primary/20 text-primary px-2 py-1 rounded text-xs">
                        {session.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/review/${session.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </Link>
                    <Link href={`/export/${session.id}`}>
                      <Button size="sm" className="bg-primary hover:bg-accent text-primary-foreground">
                        Export
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {mockSessions.length === 0 && (
            <Card className="bg-card border border-border p-12 text-center">
              <p className="text-muted-foreground mb-4">No sessions found</p>
              <Link href="/session">
                <Button className="bg-primary hover:bg-accent text-primary-foreground">
                  Create First Session
                </Button>
              </Link>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
