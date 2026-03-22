'use client';

import Link from 'next/link';
import { BarChart3, Users, AlertCircle, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function Dashboard() {
  const stats = {
    totalSessions: 12,
    totalStudents: 450,
    avgAccuracy: 89,
    lastSession: 'Mathematics Final - Jan 15, 2025',
  };

  const recentSessions = [
    { id: 'SESSION-1705327800000', name: 'Mathematics Final', students: 42, avgPercentage: 78, status: 'completed' },
    { id: 'SESSION-1705241400000', name: 'Physics Midterm', students: 38, avgPercentage: 82, status: 'completed' },
    { id: 'SESSION-1705155000000', name: 'Chemistry Quiz', students: 35, avgPercentage: 75, status: 'completed' },
    { id: 'SESSION-1705068600000', name: 'English Assessment', students: 40, avgPercentage: 81, status: 'completed' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <Link href="/">
              <Button className="bg-primary hover:bg-accent text-primary-foreground">
                New Session
              </Button>
            </Link>
          </div>
          <p className="text-muted-foreground">Welcome back! Here's your grading overview.</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Total Sessions</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stats.totalSessions}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-primary opacity-50" />
              </div>
            </Card>

            <Card className="bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Total Students Graded</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stats.totalStudents}</p>
                </div>
                <Users className="w-8 h-8 text-primary opacity-50" />
              </div>
            </Card>

            <Card className="bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">AI Accuracy Rate</p>
                  <p className="text-3xl font-bold text-primary mt-1">{stats.avgAccuracy}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-primary opacity-50" />
              </div>
            </Card>

            <Card className="bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Last Session</p>
                  <p className="text-sm font-medium text-foreground mt-2 line-clamp-2">{stats.lastSession}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-accent opacity-50" />
              </div>
            </Card>
          </div>

          {/* Recent Sessions */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-foreground">Recent Sessions</h2>
            <div className="space-y-3">
              {recentSessions.map((session) => (
                <Card key={session.id} className="bg-card border border-border p-4 sm:p-6 hover:border-primary/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-2">{session.name}</h3>
                      <div className="flex gap-6 text-sm text-muted-foreground">
                        <span>{session.students} students</span>
                        <span>Average: {session.avgPercentage}%</span>
                        <span className="inline-block bg-primary/20 text-primary px-2 py-0.5 rounded text-xs">
                          {session.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 sm:flex-col">
                      <Link href={`/review/${session.id}`} className="flex-1 sm:flex-none">
                        <Button variant="outline" size="sm" className="w-full bg-transparent">
                          View Results
                        </Button>
                      </Link>
                      <Link href={`/export/${session.id}`} className="flex-1 sm:flex-none">
                        <Button size="sm" className="w-full bg-primary hover:bg-accent text-primary-foreground">
                          Export
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <Card className="bg-secondary/10 border border-secondary p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link href="/">
                <button className="w-full bg-primary hover:bg-accent text-primary-foreground font-medium py-3 px-4 rounded-md transition-colors">
                  Start New Session
                </button>
              </Link>
              <Link href="/sessions">
                <button className="w-full bg-secondary hover:bg-secondary/80 text-foreground font-medium py-3 px-4 rounded-md transition-colors">
                  View All Sessions
                </button>
              </Link>
              <button className="w-full bg-secondary hover:bg-secondary/80 text-foreground font-medium py-3 px-4 rounded-md transition-colors">
                Generate Report
              </button>
            </div>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border px-4 py-6 mt-auto">
        <div className="max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          <p>AI Grading System • All evaluations are subject to review and modification</p>
        </div>
      </footer>
    </div>
  );
}
