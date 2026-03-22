'use client';

import Link from 'next/link';
import { ArrowLeft, Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function History() {
  const exports = [
    { id: 1, session: 'Mathematics Final Exam', students: 42, format: 'Excel', date: '2025-01-15', time: '14:30' },
    { id: 2, session: 'Physics Midterm Assessment', students: 38, format: 'Document', date: '2025-01-14', time: '11:15' },
    { id: 3, session: 'Chemistry Quiz', students: 35, format: 'Excel', date: '2025-01-13', time: '09:45' },
    { id: 4, session: 'English Assessment', students: 40, format: 'Document', date: '2025-01-12', time: '16:20' },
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
          <div>
            <h1 className="text-2xl font-bold text-foreground">Export History</h1>
            <p className="text-sm text-muted-foreground">{exports.length} exports completed</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-3">
            {exports.map((item) => (
              <Card key={item.id} className="bg-card border border-border p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-2">{item.session}</h3>
                    <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-6 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {item.students} students
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(`${item.date}T${item.time}`).toLocaleDateString()} {item.time}
                      </span>
                      <span className="inline-block bg-primary/20 text-primary px-2 py-0.5 rounded text-xs">
                        {item.format}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Download
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {exports.length === 0 && (
            <Card className="bg-card border border-border p-12 text-center">
              <p className="text-muted-foreground">No exports yet. Create a session and export results to see them here.</p>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
