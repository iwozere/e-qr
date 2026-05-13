import jsQR from 'jsqr';
import { QRCodeParser } from './parsers';
import { QRCodeResult, QRCodeLocation } from './types';
import { QRCodeGenerator } from './generator';

export * from './types';
export { QRCodeGenerator };

export class QRCodeReader {
  /**
   * Decodes QR code from an ImageData object
   * @param imageData The image data to decode
   * @returns QRCodeResult or null if no QR code is found
   */
  static decodeFromImageData(imageData: ImageData): QRCodeResult | null {
    const code = jsQR(imageData.data, imageData.width, imageData.height);
    
    if (!code) {
      return null;
    }

    const location: QRCodeLocation = {
      topLeftCorner: code.location.topLeftCorner,
      topRightCorner: code.location.topRightCorner,
      bottomLeftCorner: code.location.bottomLeftCorner,
      bottomRightCorner: code.location.bottomRightCorner,
    };

    return QRCodeParser.parse(code.data, location);
  }

  /**
   * Decodes QR code from a canvas element
   * @param canvas The canvas element containing the image
   * @returns QRCodeResult or null if no QR code is found
   */
  static decodeFromCanvas(canvas: HTMLCanvasElement): QRCodeResult | null {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not get canvas context');
    }

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    return this.decodeFromImageData(imageData);
  }

  /**
   * Decodes QR code from an image file
   * @param file The image file to decode
   * @returns Promise<QRCodeResult | null>
   */
  static async decodeFromFile(file: File): Promise<QRCodeResult | null> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(img.src);
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        context.drawImage(img, 0, 0);
        resolve(this.decodeFromCanvas(canvas));
      };
      img.onerror = () => {
        URL.revokeObjectURL(img.src);
        reject(new Error('Failed to load image'));
      };
      img.src = URL.createObjectURL(file);
    });
  }
} 