'use client';

import Link from 'next/link';
import { Brain, BookOpen, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Welcome() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4 sm:py-6">
        <div className="max-w-6xl mx-auto flex items-center gap-2">
          <Brain className="w-8 h-8 text-primary" />
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">AI Grading System</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="max-w-2xl w-full space-y-8 text-center">
          <div className="space-y-4">
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground text-balance">
              Automate Your Grading
            </h2>
            <p className="text-lg text-muted-foreground text-balance">
              Intelligent assessment system that evaluates answer sheets automatically using advanced AI technology
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-8">
            <div className="bg-card border border-border rounded-lg p-6 space-y-3">
              <BookOpen className="w-8 h-8 text-accent mx-auto" />
              <h3 className="font-semibold text-foreground">Upload Materials</h3>
              <p className="text-sm text-muted-foreground">Set up exam papers and answer keys</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6 space-y-3">
              <Zap className="w-8 h-8 text-accent mx-auto" />
              <h3 className="font-semibold text-foreground">Scan Answers</h3>
              <p className="text-sm text-muted-foreground">Capture student response sheets</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6 space-y-3">
              <Brain className="w-8 h-8 text-accent mx-auto" />
              <h3 className="font-semibold text-foreground">AI Evaluation</h3>
              <p className="text-sm text-muted-foreground">Automatic intelligent grading</p>
            </div>
          </div>

          {/* CTA Button */}
          <Link href="/session" className="block">
            <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-accent text-primary-foreground text-lg px-8 py-6">
              Start New Session
            </Button>
          </Link>

          {/* Secondary Actions */}
          <div className="pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground mb-4">Continue with existing:</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link href="/sessions" className="block">
                <Button variant="outline" size="sm">View Sessions</Button>
              </Link>
              <Link href="/history" className="block">
                <Button variant="outline" size="sm">View History</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border px-4 py-6 mt-auto">
        <div className="max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          <p>AI Grading System v1.0 • Powered by Advanced Machine Learning</p>
        </div>
      </footer>
    </div>
  );
}
