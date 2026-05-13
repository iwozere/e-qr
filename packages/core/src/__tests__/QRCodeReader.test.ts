import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { QRCodeReader } from '../index';
import { QRCodeType } from '../types';

// Mock browser APIs
class MockImageData {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  colorSpace: string;

  constructor(width: number, height: number) {
    this.data = new Uint8ClampedArray(width * height * 4);
    this.width = width;
    this.height = height;
    this.colorSpace = 'srgb';
  }
}

// @ts-ignore - Mock ImageData
global.ImageData = MockImageData;

// Mock Image
class MockImage {
  width: number = 0;
  height: number = 0;
  src: string = '';
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor() {
    setTimeout(() => {
      if (this.onerror) {
        this.onerror();
      }
    }, 0);
  }
}

// @ts-ignore - Mock Image
global.Image = MockImage;

describe('QRCodeReader', () => {
  describe('decodeFromImageData', () => {
    it('should return null for invalid image data', () => {
      const imageData = new ImageData(1, 1);
      const result = QRCodeReader.decodeFromImageData(imageData);
      expect(result).toBeNull();
    });

    // Note: Testing with actual QR code image data would require creating
    // a mock ImageData object with valid QR code data, which is complex.
    // In a real application, you would want to test with actual QR code images.
  });

  describe('decodeFromCanvas', () => {
    it('should throw error when canvas context is not available', () => {
      const canvas = document.createElement('canvas');
      // Mock getContext to return null
      jest.spyOn(canvas, 'getContext').mockReturnValue(null);
      
      expect(() => {
        QRCodeReader.decodeFromCanvas(canvas);
      }).toThrow('Could not get canvas context');
    });
  });

  describe('decodeFromFile', () => {
    beforeEach(() => {
      Object.defineProperty(URL, 'createObjectURL', {
        value: jest.fn().mockReturnValue('mock-url'),
        configurable: true,
      });
      Object.defineProperty(URL, 'revokeObjectURL', {
        value: jest.fn(),
        configurable: true,
      });
    });

    it('should reject when file is not an image', async () => {
      const file = new File([''], 'test.txt', { type: 'text/plain' });
      await expect(QRCodeReader.decodeFromFile(file)).rejects.toThrow('Failed to load image');
    }, 10000); // Increase timeout to 10 seconds

    // Note: Testing with actual image files would require creating mock File objects
    // with valid image data, which is complex. In a real application, you would
    // want to test with actual QR code images.
  });
}); 