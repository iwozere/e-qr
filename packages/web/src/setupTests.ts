import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

declare global {
  interface Window {
    URL: {
      createObjectURL: (obj: Blob | MediaSource) => string;
      revokeObjectURL: (url: string) => void;
    };
  }
}

// Mock window.URL methods
const mockCreateObjectURL = vi.fn<(obj: Blob | MediaSource) => string>().mockImplementation(() => 'mock-url');
const mockRevokeObjectURL = vi.fn<(url: string) => void>().mockImplementation(() => undefined);

window.URL.createObjectURL = mockCreateObjectURL as unknown as ((obj: Blob | MediaSource) => string);
window.URL.revokeObjectURL = mockRevokeObjectURL as unknown as ((url: string) => void);

// Add any global test setup here 