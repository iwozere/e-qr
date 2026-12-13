import { describe, expect, it } from 'vitest';
import { QRCodeParser } from '../parsers';
import { QRCodeType } from '../types';

const corner = { x: 0, y: 0 };
const location = {
  topLeftCorner: corner,
  topRightCorner: corner,
  bottomLeftCorner: corner,
  bottomRightCorner: corner,
};

describe('SMS parsing', () => {
  it.each([
    ['sms:+4179', '+4179', undefined],
    ['sms:+4179?body=Hi%20%26%20bye', '+4179', 'Hi & bye'],
    ['SMSTO:+4179:Call me: now?', '+4179', 'Call me: now?'],
    ['smsto:+4179', '+4179', undefined],
  ])('parses %s', (raw, phone, message) => {
    expect(QRCodeParser.parse(raw, location)).toEqual({
      type: QRCodeType.SMS,
      raw,
      phone,
      message,
      location,
    });
  });
});

describe('WiFi escaping', () => {
  it('unescapes reserved characters', () => {
    const raw = String.raw`WIFI:S:Net\;1\\;T:WPA;P:a\:b\,c\"d:e;H:true;;`;
    expect(QRCodeParser.parse(raw, location)).toMatchObject({
      type: QRCodeType.WIFI,
      ssid: 'Net;1\\',
      password: 'a:b,c"d:e',
      encryption: 'WPA',
      hidden: true,
    });
  });
});
