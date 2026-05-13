import QRCode from 'qrcode';

export class QRCodeGenerator {
  /**
   * Generates a QR code as a data URL
   * @param data The data to encode in the QR code
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateDataURL(data: string, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
    return QRCode.toDataURL(data, options);
  }

  /**
   * Generates a QR code for a URL
   * @param url The URL to encode
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateURL(url: string, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
    return this.generateDataURL(url, options);
  }

  /**
   * Generates a QR code for a phone number
   * @param phone The phone number to encode
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generatePhone(phone: string, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
    return this.generateDataURL(`tel:${phone}`, options);
  }

  /**
   * Generates a QR code for an SMS message
   * @param phone The recipient phone number
   * @param message The message text
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateSMS(phone: string, message?: string, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
    let smsUrl = `sms:${phone}`;
    if (message) {
      smsUrl += `?body=${encodeURIComponent(message)}`;
    }
    return this.generateDataURL(smsUrl, options);
  }

  /**
   * Generates a QR code for a vCard
   * @param vcard The vCard data to encode
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateVCard(vcard: string, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
    return this.generateDataURL(vcard, options);
  }

  /**
   * Generates a QR code for a geo location
   * @param latitude The latitude
   * @param longitude The longitude
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateGeo(latitude: number, longitude: number, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
    return this.generateDataURL(`geo:${latitude},${longitude}`, options);
  }

  /**
   * Generates a QR code for an email
   * @param email The email address
   * @param subject Optional subject
   * @param body Optional body
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateEmail(
    email: string, 
    subject?: string, 
    body?: string, 
    options?: QRCode.QRCodeToDataURLOptions
  ): Promise<string> {
    let mailtoUrl = `mailto:${email}`;
    const params = [];
    
    if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
    if (body) params.push(`body=${encodeURIComponent(body)}`);
    
    if (params.length > 0) {
      mailtoUrl += `?${params.join('&')}`;
    }
    
    return this.generateDataURL(mailtoUrl, options);
  }

  /**
   * Generates a QR code for WiFi credentials
   * @param ssid The WiFi SSID
   * @param password The WiFi password
   * @param hidden Whether the network is hidden
   * @param encryption The encryption type (WPA, WEP, or nopass)
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateWifi(
    ssid: string, 
    password?: string, 
    hidden: boolean = false, 
    encryption: 'WPA' | 'WEP' | 'nopass' = 'WPA',
    options?: QRCode.QRCodeToDataURLOptions
  ): Promise<string> {
    let wifiString = `WIFI:S:${ssid};T:${encryption};`;
    
    if (password) {
      wifiString += `P:${password};`;
    }
    
    if (hidden) {
      wifiString += 'H:true;';
    }
    
    wifiString += ';';
    
    return this.generateDataURL(wifiString, options);
  }

  /**
   * Generates a QR code for a vCalendar event
   * @param vcalendar The vCalendar data to encode
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateVCalendar(vcalendar: string, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
    return this.generateDataURL(vcalendar, options);
  }

  /**
   * Generates a QR code for plain text
   * @param text The text to encode
   * @param options QR code generation options
   * @returns Promise<string> A data URL containing the QR code image
   */
  static async generateText(text: string, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
    return this.generateDataURL(text, options);
  }
} 