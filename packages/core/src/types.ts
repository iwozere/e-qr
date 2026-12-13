export interface QRCodeLocation {
  topLeftCorner: { x: number; y: number };
  topRightCorner: { x: number; y: number };
  bottomLeftCorner: { x: number; y: number };
  bottomRightCorner: { x: number; y: number };
}

export interface BaseQRCodeResult {
  raw: string;
  type: QRCodeType;
  location: QRCodeLocation;
}

export enum QRCodeType {
  URL = 'URL',
  PHONE = 'PHONE',
  SMS = 'SMS',
  VCARD = 'VCARD',
  GEO = 'GEO',
  TEXT = 'TEXT',
  EMAIL = 'EMAIL',
  WIFI = 'WIFI',
  VCALENDAR = 'VCALENDAR',
}

export interface URLQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.URL;
  url: string;
}

export interface PhoneQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.PHONE;
  phone: string;
}

export interface SmsQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.SMS;
  phone: string;
  message?: string;
}

export interface VCardQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.VCARD;
  firstName?: string;
  lastName?: string;
  organization?: string;
  title?: string;
  phone?: string[];
  email?: string[];
  url?: string;
  address?: string;
  note?: string;
}

export interface GeoQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.GEO;
  latitude: number;
  longitude: number;
}

export interface TextQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.TEXT;
  text: string;
}

export interface EmailQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.EMAIL;
  email: string;
  subject?: string;
  body?: string;
}

export interface WifiQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.WIFI;
  ssid: string;
  password?: string;
  hidden?: boolean;
  encryption?: 'WPA' | 'WEP' | 'nopass';
}

export interface VCalendarQRCodeResult extends BaseQRCodeResult {
  type: QRCodeType.VCALENDAR;
  summary?: string;
  description?: string;
  eventLocation?: string;
  start?: Date;
  end?: Date;
  url?: string;
}

export type QRCodeResult = 
  | URLQRCodeResult 
  | PhoneQRCodeResult 
  | SmsQRCodeResult 
  | VCardQRCodeResult 
  | GeoQRCodeResult 
  | TextQRCodeResult 
  | EmailQRCodeResult 
  | WifiQRCodeResult 
  | VCalendarQRCodeResult; 