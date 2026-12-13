import { 
  QRCodeResult, 
  QRCodeType,
  URLQRCodeResult,
  PhoneQRCodeResult,
  SmsQRCodeResult,
  VCardQRCodeResult,
  GeoQRCodeResult,
  TextQRCodeResult,
  EmailQRCodeResult,
  WifiQRCodeResult,
  VCalendarQRCodeResult,
  QRCodeLocation
} from './types';

export class QRCodeParser {
  static parse(raw: string, location: QRCodeLocation): QRCodeResult {
    // Try to detect the type and parse accordingly
    // Order matters! Check more specific formats first
    if (this.isVCard(raw)) {
      return this.parseVCard(raw, location);
    } else if (this.isVCalendar(raw)) {
      return this.parseVCalendar(raw, location);
    } else if (this.isWifi(raw)) {
      return this.parseWifi(raw, location);
    } else if (this.isPhone(raw)) {
      return this.parsePhone(raw, location);
    } else if (this.isSms(raw)) {
      return this.parseSms(raw, location);
    } else if (this.isEmail(raw)) {
      return this.parseEmail(raw, location);
    } else if (this.isGeo(raw)) {
      return this.parseGeo(raw, location);
    } else if (this.isURL(raw)) {
      return this.parseURL(raw, location);
    } else {
      return this.parseText(raw, location);
    }
  }

  private static isURL(text: string): boolean {
    if (text.startsWith('tel:') || this.isSms(text) || text.startsWith('mailto:') || 
        text.startsWith('geo:') || text.startsWith('WIFI:') ||
        text.includes('BEGIN:VCARD') || text.includes('BEGIN:VEVENT')) {
      return false;
    }
    try {
      new URL(text);
      return true;
    } catch {
      return false;
    }
  }

  private static isPhone(text: string): boolean {
    return text.startsWith('tel:');
  }

  private static isSms(text: string): boolean {
    return /^sms(to)?:/i.test(text);
  }

  private static isVCard(text: string): boolean {
    return text.includes('BEGIN:VCARD') && text.includes('END:VCARD');
  }

  private static isGeo(text: string): boolean {
    return text.startsWith('geo:');
  }

  private static isEmail(text: string): boolean {
    return text.startsWith('mailto:');
  }

  private static isWifi(text: string): boolean {
    return text.startsWith('WIFI:');
  }

  private static isVCalendar(text: string): boolean {
    return text.includes('BEGIN:VEVENT') && text.includes('END:VEVENT');
  }

  private static parseURL(raw: string, location: QRCodeLocation): URLQRCodeResult {
    return {
      type: QRCodeType.URL,
      raw,
      url: raw,
      location
    };
  }

  private static parsePhone(raw: string, location: QRCodeLocation): PhoneQRCodeResult {
    return {
      type: QRCodeType.PHONE,
      raw,
      phone: raw.replace('tel:', ''),
      location
    };
  }

  // Handles both "sms:NUMBER?body=MESSAGE" and "SMSTO:NUMBER:MESSAGE"
  private static parseSms(raw: string, location: QRCodeLocation): SmsQRCodeResult {
    const content = raw.substring(raw.indexOf(':') + 1);
    const [, phone, separator, rest] = content.match(/^([^?:]*)([?:]?)([\s\S]*)$/)!;
    const message = separator === '?' ? new URLSearchParams(rest).get('body') : rest;

    return {
      type: QRCodeType.SMS,
      raw,
      phone,
      message: message || undefined,
      location
    };
  }

  private static parseVCard(raw: string, location: QRCodeLocation): VCardQRCodeResult {
    const lines = raw.split('\n');
    const result: VCardQRCodeResult = {
      type: QRCodeType.VCARD,
      raw,
      location,
      phone: [],
      email: []
    };

    for (const line of lines) {
      // Split on first colon to separate key (with parameters) from value
      const colonIndex = line.indexOf(':');
      if (colonIndex === -1) continue;

      const keyPart = line.substring(0, colonIndex);
      const value = line.substring(colonIndex + 1).trim();

      // Split key part into base key and parameters
      const [baseKey] = keyPart.split(';');

      switch (baseKey) {
        case 'N':
          const [lastName, firstName] = value.split(';');
          if (firstName) result.firstName = firstName;
          if (lastName) result.lastName = lastName;
          break;
        case 'ORG':
          result.organization = value;
          break;
        case 'TITLE':
          result.title = value;
          break;
        case 'TEL':
          result.phone?.push(value);
          break;
        case 'EMAIL':
          result.email?.push(value);
          break;
        case 'URL':
          result.url = value;
          break;
        case 'ADR':
          // Split address parts and filter out empty parts
          const addressParts = value.split(';').filter(part => part.trim() !== '');
          result.address = addressParts.join(', ');
          break;
        case 'NOTE':
          result.note = value;
          break;
      }
    }

    return result;
  }

  private static parseGeo(raw: string, location: QRCodeLocation): GeoQRCodeResult {
    const [_, coordinates] = raw.split(':');
    const [lat, lon] = coordinates.split(',').map(Number);
    return {
      type: QRCodeType.GEO,
      raw,
      latitude: lat,
      longitude: lon,
      location
    };
  }

  private static parseEmail(raw: string, location: QRCodeLocation): EmailQRCodeResult {
    const [_, params] = raw.split(':');
    const [email, ...rest] = params.split('?');
    const result: EmailQRCodeResult = {
      type: QRCodeType.EMAIL,
      raw,
      email,
      location
    };

    if (rest.length > 0) {
      const queryParams = new URLSearchParams(rest.join('?'));
      result.subject = queryParams.get('subject') || undefined;
      result.body = queryParams.get('body') || undefined;
    }

    return result;
  }

  private static parseWifi(raw: string, location: QRCodeLocation): WifiQRCodeResult {
    const params: Record<string, string> = {};

    // Fields are KEY:value; pairs in which a backslash escapes the next character
    for (const [, key, value] of raw.substring(5).matchAll(/([^:;]+):((?:\\.|[^;\\])*)/g)) {
      params[key] = value.replace(/\\(.)/g, '$1');
    }

    return {
      type: QRCodeType.WIFI,
      raw,
      ssid: params['S'] || '',
      password: params['P'],
      hidden: params['H'] === 'true',
      encryption: (params['T'] as 'WPA' | 'WEP' | 'nopass') || undefined,
      location
    };
  }

  private static parseVCalendar(raw: string, qrLocation: QRCodeLocation): VCalendarQRCodeResult {
    const lines = raw.split('\n');
    const result: VCalendarQRCodeResult = {
      type: QRCodeType.VCALENDAR,
      raw,
      location: qrLocation
    };

    for (const line of lines) {
      const [key, ...valueParts] = line.split(':');
      if (!key || valueParts.length === 0) continue;
      const value = valueParts.join(':').trim(); // Rejoin in case value contains colons

      switch (key) {
        case 'SUMMARY':
          result.summary = value;
          break;
        case 'DESCRIPTION':
          result.description = value;
          break;
        case 'LOCATION':
          result.eventLocation = value;
          break;
        case 'DTSTART':
          // Handle both UTC and local time formats
          // Format can be either YYYYMMDDTHHMMSSZ (UTC) or YYYYMMDDTHHMMSS (local)
          const startDate = value.endsWith('Z') 
            ? new Date(value.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/, '$1-$2-$3T$4:$5:$6Z'))
            : new Date(value.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, '$1-$2-$3T$4:$5:$6'));
          result.start = startDate;
          break;
        case 'DTEND':
          // Handle both UTC and local time formats
          const endDate = value.endsWith('Z')
            ? new Date(value.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/, '$1-$2-$3T$4:$5:$6Z'))
            : new Date(value.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, '$1-$2-$3T$4:$5:$6'));
          result.end = endDate;
          break;
        case 'URL':
          result.url = value;
          break;
      }
    }

    return result;
  }

  private static parseText(raw: string, location: QRCodeLocation): TextQRCodeResult {
    return {
      type: QRCodeType.TEXT,
      raw,
      text: raw,
      location
    };
  }
} 