import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { QRCodeResultView } from '../components/QRCodeResult';
import { QRCodeType, URLQRCodeResult, PhoneQRCodeResult, SmsQRCodeResult, VCardQRCodeResult, GeoQRCodeResult, EmailQRCodeResult, WifiQRCodeResult, VCalendarQRCodeResult, TextQRCodeResult } from '@qr/core';

const mockLocation = {
  topLeftCorner: { x: 0, y: 0 },
  topRightCorner: { x: 100, y: 0 },
  bottomLeftCorner: { x: 0, y: 100 },
  bottomRightCorner: { x: 100, y: 100 },
};

describe('QRCodeResultView', () => {
  it('should render URL QR code', () => {
    const result: URLQRCodeResult = {
      type: QRCodeType.URL,
      raw: 'https://example.com',
      url: 'https://example.com',
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('URL')).toBeInTheDocument();
    expect(screen.getByText('https://example.com')).toBeInTheDocument();
  });

  it('should render phone QR code', () => {
    const result: PhoneQRCodeResult = {
      type: QRCodeType.PHONE,
      raw: 'tel:+1234567890',
      phone: '+1234567890',
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('PHONE')).toBeInTheDocument();
    expect(screen.getByText('+1234567890')).toBeInTheDocument();
  });

  it('should render SMS QR code', () => {
    const result: SmsQRCodeResult = {
      type: QRCodeType.SMS,
      raw: 'sms:+4179?body=Hi%20%26%20bye',
      phone: '+4179',
      message: 'Hi & bye',
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('SMS')).toBeInTheDocument();
    expect(screen.getByText('+4179')).toHaveAttribute('href', 'sms:+4179?body=Hi%20%26%20bye');
    expect(screen.getByText('Message: Hi & bye')).toBeInTheDocument();
  });

  it('should render vCard QR code', () => {
    const result: VCardQRCodeResult = {
      type: QRCodeType.VCARD,
      raw: 'BEGIN:VCARD...',
      firstName: 'John',
      lastName: 'Smith',
      organization: 'Example Corp',
      title: 'Software Engineer',
      phone: ['1234567890'],
      email: ['john@example.com'],
      url: 'https://example.com',
      address: '123 Main St',
      note: 'Test note',
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('VCARD')).toBeInTheDocument();
    expect(screen.getByText('John Smith')).toBeInTheDocument();
    expect(screen.getByText('Example Corp')).toBeInTheDocument();
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('1234567890')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('https://example.com')).toBeInTheDocument();
    expect(screen.getByText('123 Main St')).toBeInTheDocument();
    expect(screen.getByText('Test note')).toBeInTheDocument();
  });

  it('should render geo QR code', () => {
    const result: GeoQRCodeResult = {
      type: QRCodeType.GEO,
      raw: 'geo:40.7128,-74.0060',
      latitude: 40.7128,
      longitude: -74.0060,
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('GEO')).toBeInTheDocument();
    expect(screen.getByText((content) => content.includes('40.7128'))).toBeInTheDocument();
    expect(screen.getByText((content) => content.includes('-74.006'))).toBeInTheDocument();
    expect(screen.getByText('Open in Google Maps')).toBeInTheDocument();
  });

  it('should render email QR code', () => {
    const result: EmailQRCodeResult = {
      type: QRCodeType.EMAIL,
      raw: 'mailto:test@example.com?subject=Test&body=Hello',
      email: 'test@example.com',
      subject: 'Test',
      body: 'Hello',
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('EMAIL')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText((content) => content.includes('Test'))).toBeInTheDocument();
    expect(screen.getByText((content) => content.includes('Hello'))).toBeInTheDocument();
  });

  it('should encode spaces in email links as %20', () => {
    const result: EmailQRCodeResult = {
      type: QRCodeType.EMAIL,
      raw: 'mailto:test@example.com?subject=1%20%2B%201',
      email: 'test@example.com',
      subject: '1 + 1',
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('test@example.com')).toHaveAttribute(
      'href',
      'mailto:test@example.com?subject=1%20%2B%201',
    );
  });

  it('should render WiFi QR code with password masked by default', () => {
    const result: WifiQRCodeResult = {
      type: QRCodeType.WIFI,
      raw: 'WIFI:S:NetworkName;T:WPA;P:password123;H:true;',
      ssid: 'NetworkName',
      password: 'password123',
      encryption: 'WPA',
      hidden: true,
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('WIFI')).toBeInTheDocument();
    expect(screen.getByText('NetworkName')).toBeInTheDocument();
    expect(screen.getByText('••••••••')).toBeInTheDocument();
    expect(screen.queryByText('password123')).not.toBeInTheDocument();
    expect(screen.getByText('WPA')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toBeInTheDocument();
  });

  it('should reveal WiFi password when Show is clicked', () => {
    const result: WifiQRCodeResult = {
      type: QRCodeType.WIFI,
      raw: 'WIFI:S:NetworkName;T:WPA;P:password123;H:true;',
      ssid: 'NetworkName',
      password: 'password123',
      encryption: 'WPA',
      hidden: true,
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    fireEvent.click(screen.getByText('Show'));
    expect(screen.getByText('password123')).toBeInTheDocument();
    expect(screen.queryByText('••••••••')).not.toBeInTheDocument();
    expect(screen.getByText('Hide')).toBeInTheDocument();
  });

  it('should render vCalendar QR code', () => {
    const result: VCalendarQRCodeResult = {
      type: QRCodeType.VCALENDAR,
      raw: 'BEGIN:VEVENT...',
      summary: 'Team Meeting',
      description: 'Weekly team sync',
      eventLocation: 'Conference Room A',
      start: new Date('2024-03-15T10:00:00Z'),
      end: new Date('2024-03-15T11:00:00Z'),
      url: 'https://example.com/meeting',
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('VCALENDAR')).toBeInTheDocument();
    expect(screen.getByText('Team Meeting')).toBeInTheDocument();
    expect(screen.getByText('Weekly team sync')).toBeInTheDocument();
    expect(screen.getByText('Conference Room A')).toBeInTheDocument();
    expect(screen.getByText('https://example.com/meeting')).toBeInTheDocument();
  });

  it('should render text QR code', () => {
    const result: TextQRCodeResult = {
      type: QRCodeType.TEXT,
      raw: 'Hello, World!',
      text: 'Hello, World!',
      location: mockLocation,
    };

    render(<QRCodeResultView result={result} />);
    expect(screen.getByText('TEXT')).toBeInTheDocument();
    expect(screen.getByText('Hello, World!')).toBeInTheDocument();
  });
}); 