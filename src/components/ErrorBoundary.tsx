import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { FirestoreErrorInfo } from '@/firebase';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  firestoreError: FirestoreErrorInfo | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      firestoreError: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let parsed: FirestoreErrorInfo | null = null;
    try {
      const candidate = JSON.parse(error.message);
      if (candidate && typeof candidate === 'object' && 'operationType' in candidate) {
        parsed = candidate as FirestoreErrorInfo;
      }
    } catch {
      // Standard non-JSON runtime error
    }

    return {
      hasError: true,
      errorMessage: parsed?.error || error.message || 'An unexpected application error occurred.',
      firestoreError: parsed,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      errorMessage: '',
      firestoreError: null,
    });
  };

  render() {
    if (this.state.hasError) {
      const isPermissionError = this.state.errorMessage.toLowerCase().includes('permission');

      return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-secondary/30 border border-border/60 rounded-2xl p-8 text-center space-y-5">
            <div className="mx-auto h-12 w-12 rounded-full bg-destructive/15 border border-destructive/30 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-display font-bold">
                {isPermissionError ? 'Access Restricted' : 'Something went wrong'}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isPermissionError
                  ? 'You do not have permission to perform this database operation. Please sign in with an authorized account.'
                  : 'An unexpected error interrupted this view. You can reset and continue browsing.'}
              </p>
              {this.state.firestoreError?.path && (
                <p className="text-xs font-mono text-muted-foreground/80 pt-1">
                  {this.state.firestoreError.operationType.toUpperCase()} · {this.state.firestoreError.path}
                </p>
              )}
            </div>
            <Button onClick={this.handleReset} className="rounded-xl gap-2">
              <RotateCcw className="h-4 w-4" />
              Try Again
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
