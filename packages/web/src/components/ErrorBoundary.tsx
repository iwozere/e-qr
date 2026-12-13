import { Component, ErrorInfo, ReactNode } from 'react';
import { Alert, Box, Typography } from '@mui/material';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <Box sx={{ p: 4 }}>
          <Alert severity="error">
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }} gutterBottom>
              Something went wrong
            </Typography>
            <Typography variant="body2">{this.state.error.message}</Typography>
          </Alert>
        </Box>
      );
    }
    return this.props.children;
  }
}
