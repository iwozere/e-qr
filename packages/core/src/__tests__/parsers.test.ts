import { describe, it, expect } from '@jest/globals';
import { QRCodeParser } from '../parsers';
import { QRCodeType, URLQRCodeResult, PhoneQRCodeResult, VCardQRCodeResult, GeoQRCodeResult, EmailQRCodeResult, WifiQRCodeResult, VCalendarQRCodeResult, TextQRCodeResult } from '../types';

const mockLocation = {
  topLeftCorner: { x: 0, y: 0 },
  topRightCorner: { x: 100, y: 0 },
  bottomLeftCorner: { x: 0, y: 100 },
  bottomRightCorner: { x: 100, y: 100 },
};

describe('QRCodeParser', () => {
  describe('URL parsing', () => {
    it('should parse valid URLs', () => {
      const result = QRCodeParser.parse('https://example.com', mockLocation) as URLQRCodeResult;
      expect(result.type).toBe(QRCodeType.URL);
      expect(result.url).toBe('https://example.com');
    });

    it('should parse URLs with query parameters', () => {
      const result = QRCodeParser.parse('https://example.com?param=value', mockLocation) as URLQRCodeResult;
      expect(result.type).toBe(QRCodeType.URL);
      expect(result.url).toBe('https://example.com?param=value');
    });
  });

  describe('Phone number parsing', () => {
    it('should parse phone numbers with tel: prefix', () => {
      const result = QRCodeParser.parse('tel:+1234567890', mockLocation) as PhoneQRCodeResult;
      expect(result.type).toBe(QRCodeType.PHONE);
      expect(result.phone).toBe('+1234567890');
    });

    it('should parse phone numbers with spaces and dashes', () => {
      const result = QRCodeParser.parse('tel:+1-234-567-8900', mockLocation) as PhoneQRCodeResult;
      expect(result.type).toBe(QRCodeType.PHONE);
      expect(result.phone).toBe('+1-234-567-8900');
    });
  });

  describe('vCard parsing', () => {
    const vcard = `BEGIN:VCARD
VERSION:3.0
N:Smith;John;;;
FN:John Smith
ORG:Example Corp
TITLE:Software Engineer
TEL;TYPE=WORK,VOICE:1234567890
EMAIL;TYPE=WORK:john@example.com
URL:https://example.com
ADR;TYPE=WORK:;;123 Main St;City;State;12345;Country
NOTE:Test note
END:VCARD`;

    it('should parse complete vCard', () => {
      const result = QRCodeParser.parse(vcard, mockLocation) as VCardQRCodeResult;
      expect(result.type).toBe(QRCodeType.VCARD);
      expect(result.firstName).toBe('John');
      expect(result.lastName).toBe('Smith');
      expect(result.organization).toBe('Example Corp');
      expect(result.title).toBe('Software Engineer');
      expect(result.phone).toEqual(['1234567890']);
      expect(result.email).toEqual(['john@example.com']);
      expect(result.url).toBe('https://example.com');
      expect(result.address).toBe('123 Main St, City, State, 12345, Country');
      expect(result.note).toBe('Test note');
    });
  });

  describe('Geo location parsing', () => {
    it('should parse geo coordinates', () => {
      const result = QRCodeParser.parse('geo:40.7128,-74.0060', mockLocation) as GeoQRCodeResult;
      expect(result.type).toBe(QRCodeType.GEO);
      expect(result.latitude).toBe(40.7128);
      expect(result.longitude).toBe(-74.0060);
    });
  });

  describe('Email parsing', () => {
    it('should parse simple email', () => {
      const result = QRCodeParser.parse('mailto:test@example.com', mockLocation) as EmailQRCodeResult;
      expect(result.type).toBe(QRCodeType.EMAIL);
      expect(result.email).toBe('test@example.com');
    });

    it('should parse email with subject and body', () => {
      const result = QRCodeParser.parse('mailto:test@example.com?subject=Test&body=Hello', mockLocation) as EmailQRCodeResult;
      expect(result.type).toBe(QRCodeType.EMAIL);
      expect(result.email).toBe('test@example.com');
      expect(result.subject).toBe('Test');
      expect(result.body).toBe('Hello');
    });
  });

  describe('WiFi parsing', () => {
    it('should parse WiFi network info', () => {
      const result = QRCodeParser.parse('WIFI:S:NetworkName;T:WPA;P:password123;H:true;', mockLocation) as WifiQRCodeResult;
      expect(result.type).toBe(QRCodeType.WIFI);
      expect(result.ssid).toBe('NetworkName');
      expect(result.password).toBe('password123');
      expect(result.encryption).toBe('WPA');
      expect(result.hidden).toBe(true);
    });

    it('should parse WiFi network without password', () => {
      const result = QRCodeParser.parse('WIFI:S:NetworkName;T:nopass;', mockLocation) as WifiQRCodeResult;
      expect(result.type).toBe(QRCodeType.WIFI);
      expect(result.ssid).toBe('NetworkName');
      expect(result.password).toBeUndefined();
      expect(result.encryption).toBe('nopass');
    });
  });

  describe('vCalendar parsing', () => {
    const vcalendar = `BEGIN:VEVENT
SUMMARY:Team Meeting
DESCRIPTION:Weekly team sync
LOCATION:Conference Room A
DTSTART:20240315T100000Z
DTEND:20240315T110000Z
URL:https://example.com/meeting
END:VEVENT`;

    it('should parse vCalendar event', () => {
      const result = QRCodeParser.parse(vcalendar, mockLocation) as VCalendarQRCodeResult;
      expect(result.type).toBe(QRCodeType.VCALENDAR);
      expect(result.summary).toBe('Team Meeting');
      expect(result.description).toBe('Weekly team sync');
      expect(result.eventLocation).toBe('Conference Room A');
      expect(result.start).toEqual(new Date('2024-03-15T10:00:00Z'));
      expect(result.end).toEqual(new Date('2024-03-15T11:00:00Z'));
      expect(result.url).toBe('https://example.com/meeting');
    });
  });

  describe('Text parsing', () => {
    it('should parse plain text', () => {
      const result = QRCodeParser.parse('Hello, World!', mockLocation) as TextQRCodeResult;
      expect(result.type).toBe(QRCodeType.TEXT);
      expect(result.text).toBe('Hello, World!');
    });
  });
}); 