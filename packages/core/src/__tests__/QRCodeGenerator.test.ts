import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { QRCodeGenerator } from '../generator';
import type { QRCodeToDataURLOptions } from 'qrcode';

// Mock QRCode library
jest.mock('qrcode', () => ({
  toDataURL: jest.fn()
}));

interface QRCodeMock {
  toDataURL: jest.Mock<(...args: any[]) => Promise<string>>;
}

let qrcode: QRCodeMock;

describe('QRCodeGenerator', () => {
  beforeEach(() => {
    qrcode = require('qrcode');
    qrcode.toDataURL.mockReset();
    qrcode.toDataURL.mockResolvedValue('mock-data-url');
  });

  it('should generate a QR code data URL', async () => {
    const data = 'test data';
    const options = { width: 200 };
    qrcode.toDataURL.mockResolvedValue('data:image/png;base64,test');

    const result = await QRCodeGenerator.generateDataURL(data, options);

    expect(qrcode.toDataURL).toHaveBeenCalledWith(data, options);
    expect(result).toBe('data:image/png;base64,test');
  });

  describe('generateDataURL', () => {
    it('should generate data URL for given data', async () => {
      const result = await QRCodeGenerator.generateDataURL('test data');
      expect(result).toBe('mock-data-url');
      expect(qrcode.toDataURL).toHaveBeenCalledWith('test data', undefined);
    });

    it('should pass options to QR code generator', async () => {
      const options = { width: 300, margin: 2 };
      await QRCodeGenerator.generateDataURL('test data', options);
      expect(qrcode.toDataURL).toHaveBeenCalledWith('test data', options);
    });
  });

  describe('generateURL', () => {
    it('should generate QR code for URL', async () => {
      const url = 'https://example.com';
      await QRCodeGenerator.generateURL(url);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(url, undefined);
    });
  });

  describe('generatePhone', () => {
    it('should generate QR code for phone number', async () => {
      const phone = '+1234567890';
      await QRCodeGenerator.generatePhone(phone);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(`tel:${phone}`, undefined);
    });
  });

  describe('generateSMS', () => {
    it('should generate QR code for SMS with phone number only', async () => {
      const phone = '+1234567890';
      await QRCodeGenerator.generateSMS(phone);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(`sms:${phone}`, undefined);
    });

    it('should generate QR code for SMS with phone number and message', async () => {
      const phone = '+1234567890';
      const message = 'Hello, this is a test message';
      await QRCodeGenerator.generateSMS(phone, message);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(`sms:${phone}?body=${encodeURIComponent(message)}`, undefined);
    });

    it('should handle special characters in SMS message', async () => {
      const phone = '+1234567890';
      const message = 'Hello! This is a test message with special chars: &, ?, #, @';
      await QRCodeGenerator.generateSMS(phone, message);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(`sms:${phone}?body=${encodeURIComponent(message)}`, undefined);
    });
  });

  describe('generateVCard', () => {
    it('should generate QR code for vCard data', async () => {
      const vcard = 'BEGIN:VCARD\nEND:VCARD';
      await QRCodeGenerator.generateVCard(vcard);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(vcard, undefined);
    });
  });

  describe('generateGeo', () => {
    it('should generate QR code for geo location', async () => {
      const latitude = 40.7128;
      const longitude = -74.0060;
      await QRCodeGenerator.generateGeo(latitude, longitude);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(`geo:${latitude},${longitude}`, undefined);
    });
  });

  describe('generateEmail', () => {
    it('should generate QR code for simple email', async () => {
      const email = 'test@example.com';
      await QRCodeGenerator.generateEmail(email);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(`mailto:${email}`, undefined);
    });

    it('should generate QR code for email with subject and body', async () => {
      const email = 'test@example.com';
      const subject = 'Test Subject';
      const body = 'Test Body';
      await QRCodeGenerator.generateEmail(email, subject, body);
      const expectedUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      expect(qrcode.toDataURL).toHaveBeenCalledWith(expectedUrl, undefined);
    });
  });

  describe('generateWifi', () => {
    it('should generate QR code for WPA wifi network', async () => {
      const ssid = 'MyNetwork';
      const password = 'password123';
      await QRCodeGenerator.generateWifi(ssid, password);
      expect(qrcode.toDataURL).toHaveBeenCalledWith('WIFI:S:MyNetwork;T:WPA;P:password123;;', undefined);
    });

    it('should generate QR code for hidden wifi network', async () => {
      const ssid = 'MyNetwork';
      const password = 'password123';
      const hidden = true;
      await QRCodeGenerator.generateWifi(ssid, password, hidden);
      expect(qrcode.toDataURL).toHaveBeenCalledWith('WIFI:S:MyNetwork;T:WPA;P:password123;H:true;;', undefined);
    });

    it('should generate QR code for open wifi network', async () => {
      const ssid = 'OpenNetwork';
      await QRCodeGenerator.generateWifi(ssid, undefined, false, 'nopass');
      expect(qrcode.toDataURL).toHaveBeenCalledWith('WIFI:S:OpenNetwork;T:nopass;;', undefined);
    });
  });

  describe('generateVCalendar', () => {
    it('should generate QR code for vCalendar data', async () => {
      const vcalendar = 'BEGIN:VEVENT\nEND:VEVENT';
      await QRCodeGenerator.generateVCalendar(vcalendar);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(vcalendar, undefined);
    });

    it('should generate QR code for complete vCalendar event', async () => {
      const vcalendar = `BEGIN:VEVENT
SUMMARY:Team Meeting
DESCRIPTION:Weekly team sync
LOCATION:Conference Room A
DTSTART:20240315T100000Z
DTEND:20240315T110000Z
URL:https://example.com/meeting
END:VEVENT`;
      await QRCodeGenerator.generateVCalendar(vcalendar);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(vcalendar, undefined);
    });
  });

  describe('generateText', () => {
    it('should generate QR code for plain text', async () => {
      const text = 'Hello, World!';
      await QRCodeGenerator.generateText(text);
      expect(qrcode.toDataURL).toHaveBeenCalledWith(text, undefined);
    });
  });
}); 