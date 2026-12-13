import { useReducer, useState } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Paper,
  TextField,
  Button,
  FormControl,
  FormControlLabel,
  Switch,
  MenuItem,
  Select,
  InputLabel,
  Alert,
  Collapse,
} from '@mui/material';
import { QRCodeGenerator } from '@qr/core';
import { TabPanel } from './TabPanel';

// ── Types ─────────────────────────────────────────────────────────────────────

type WifiEncryption = 'WPA' | 'WEP' | 'nopass';
type EcLevel = 'L' | 'M' | 'Q' | 'H';

interface GeneratorState {
  activeTab: number;
  qrCodeUrl: string | null;
  error: string | null;
  // advanced options
  qrWidth: number;
  ecLevel: EcLevel;
  // per-tab fields
  url: string;
  phone: string;
  smsPhone: string;
  smsMessage: string;
  email: string;
  emailSubject: string;
  emailBody: string;
  text: string;
  latitude: string;
  longitude: string;
  ssid: string;
  wifiPassword: string;
  wifiHidden: boolean;
  wifiEncryption: WifiEncryption;
  vCardFirstName: string;
  vCardLastName: string;
  vCardOrg: string;
  vCardTitle: string;
  vCardPhone: string;
  vCardEmail: string;
  vCardUrl: string;
  vCardAddress: string;
  vCardNote: string;
  eventSummary: string;
  eventDescription: string;
  eventLocation: string;
  eventStart: string;
  eventEnd: string;
  eventUrl: string;
}

type GeneratorAction =
  | { type: 'SET_TAB'; tab: number }
  | { type: 'SET_OUTPUT'; url: string | null; error: string | null }
  | { type: 'PATCH'; patch: Partial<GeneratorState> };

// ── Reducer ───────────────────────────────────────────────────────────────────

const initialState: GeneratorState = {
  activeTab: 0,
  qrCodeUrl: null,
  error: null,
  qrWidth: 256,
  ecLevel: 'M',
  url: '',
  phone: '',
  smsPhone: '',
  smsMessage: '',
  email: '',
  emailSubject: '',
  emailBody: '',
  text: '',
  latitude: '',
  longitude: '',
  ssid: '',
  wifiPassword: '',
  wifiHidden: false,
  wifiEncryption: 'WPA',
  vCardFirstName: '',
  vCardLastName: '',
  vCardOrg: '',
  vCardTitle: '',
  vCardPhone: '',
  vCardEmail: '',
  vCardUrl: '',
  vCardAddress: '',
  vCardNote: '',
  eventSummary: '',
  eventDescription: '',
  eventLocation: '',
  eventStart: '',
  eventEnd: '',
  eventUrl: '',
};

function reducer(state: GeneratorState, action: GeneratorAction): GeneratorState {
  switch (action.type) {
    case 'SET_TAB':
      return { ...state, activeTab: action.tab, qrCodeUrl: null, error: null };
    case 'SET_OUTPUT':
      return { ...state, qrCodeUrl: action.url, error: action.error };
    case 'PATCH':
      return { ...state, ...action.patch };
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

// Escape characters reserved in the WIFI QR format (ZXing spec: \, ;, ,, ")
function escapeWifiField(value: string): string {
  return value.replace(/([\\;,"])/g, '\\$1');
}

// Prevent property injection via newlines in vCard / iCal field values
function escVCard(value: string): string {
  return value.replace(/\r?\n|\r/g, ' ');
}

// Convert datetime-local value ("YYYY-MM-DDTHH:mm" or "…:ss") to iCalendar
// "YYYYMMDDTHHMMSS" (15 chars), padding missing seconds with zeros.
function toICalDateTime(localDt: string): string {
  return localDt.replace(/[-:]/g, '').padEnd(15, '0');
}

// ── Component ─────────────────────────────────────────────────────────────────

export function QRCodeGeneratorView() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [showOptions, setShowOptions] = useState(false);

  const patch = (patch: Partial<GeneratorState>) =>
    dispatch({ type: 'PATCH', patch });

  const validate = (): string | null => {
    switch (state.activeTab) {
      case 0: {
        if (!state.url.trim()) return 'URL is required.';
        try {
          const { protocol } = new URL(state.url);
          if (protocol !== 'http:' && protocol !== 'https:')
            return 'Only http and https URLs are supported.';
        } catch {
          return 'Please enter a valid URL (e.g. https://example.com).';
        }
        return null;
      }
      case 1:
        return state.phone.trim() ? null : 'Phone number is required.';
      case 2:
        return state.smsPhone.trim() ? null : 'Phone number is required.';
      case 3:
        if (!state.email.trim()) return 'Email address is required.';
        if (!state.email.includes('@')) return 'Please enter a valid email address.';
        return null;
      case 4:
        return state.text.trim() ? null : 'Text is required.';
      case 5: {
        const lat = parseFloat(state.latitude);
        const lon = parseFloat(state.longitude);
        if (!state.latitude.trim() || isNaN(lat)) return 'Please enter a valid latitude.';
        if (!state.longitude.trim() || isNaN(lon)) return 'Please enter a valid longitude.';
        if (lat < -90 || lat > 90) return 'Latitude must be between -90 and 90.';
        if (lon < -180 || lon > 180) return 'Longitude must be between -180 and 180.';
        return null;
      }
      case 6:
        return state.ssid.trim() ? null : 'Network name (SSID) is required.';
      case 7:
        return state.vCardFirstName.trim() || state.vCardLastName.trim() || state.vCardOrg.trim()
          ? null
          : 'Please enter at least a name or organization.';
      case 8:
        return state.eventSummary.trim() ? null : 'Event title is required.';
      default:
        return null;
    }
  };

  const generateQRCode = async () => {
    const validationError = validate();
    if (validationError) {
      dispatch({ type: 'SET_OUTPUT', url: null, error: validationError });
      return;
    }

    try {
      const options = { width: state.qrWidth, errorCorrectionLevel: state.ecLevel };
      let qrCode: string;

      switch (state.activeTab) {
        case 0:
          qrCode = await QRCodeGenerator.generateURL(state.url, options);
          break;
        case 1:
          qrCode = await QRCodeGenerator.generatePhone(state.phone, options);
          break;
        case 2:
          qrCode = await QRCodeGenerator.generateSMS(state.smsPhone, state.smsMessage, options);
          break;
        case 3:
          qrCode = await QRCodeGenerator.generateEmail(
            state.email, state.emailSubject, state.emailBody, options
          );
          break;
        case 4:
          qrCode = await QRCodeGenerator.generateText(state.text, options);
          break;
        case 5:
          qrCode = await QRCodeGenerator.generateGeo(
            parseFloat(state.latitude), parseFloat(state.longitude), options
          );
          break;
        case 6:
          qrCode = await QRCodeGenerator.generateWifi(
            escapeWifiField(state.ssid),
            state.wifiPassword ? escapeWifiField(state.wifiPassword) : undefined,
            state.wifiHidden,
            state.wifiEncryption,
            options
          );
          break;
        case 7: {
          const vcard = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `N:${escVCard(state.vCardLastName)};${escVCard(state.vCardFirstName)};;;`,
            `FN:${escVCard(state.vCardFirstName)} ${escVCard(state.vCardLastName)}`,
            state.vCardOrg     ? `ORG:${escVCard(state.vCardOrg)}`                          : null,
            state.vCardTitle   ? `TITLE:${escVCard(state.vCardTitle)}`                       : null,
            state.vCardPhone   ? `TEL;TYPE=WORK,VOICE:${escVCard(state.vCardPhone)}`         : null,
            state.vCardEmail   ? `EMAIL;TYPE=WORK:${escVCard(state.vCardEmail)}`             : null,
            state.vCardUrl     ? `URL:${escVCard(state.vCardUrl)}`                           : null,
            state.vCardAddress ? `ADR;TYPE=WORK:;;${escVCard(state.vCardAddress)}`           : null,
            state.vCardNote    ? `NOTE:${escVCard(state.vCardNote)}`                         : null,
            'END:VCARD',
          ].filter(Boolean).join('\n');
          qrCode = await QRCodeGenerator.generateVCard(vcard, options);
          break;
        }
        case 8: {
          const vcalendar = [
            'BEGIN:VEVENT',
            `SUMMARY:${escVCard(state.eventSummary)}`,
            state.eventDescription ? `DESCRIPTION:${escVCard(state.eventDescription)}` : null,
            state.eventLocation    ? `LOCATION:${escVCard(state.eventLocation)}`        : null,
            state.eventStart       ? `DTSTART:${toICalDateTime(state.eventStart)}Z`     : null,
            state.eventEnd         ? `DTEND:${toICalDateTime(state.eventEnd)}Z`         : null,
            state.eventUrl         ? `URL:${escVCard(state.eventUrl)}`                  : null,
            'END:VEVENT',
          ].filter(Boolean).join('\n');
          qrCode = await QRCodeGenerator.generateVCalendar(vcalendar, options);
          break;
        }
        default:
          throw new Error('Invalid tab');
      }

      dispatch({ type: 'SET_OUTPUT', url: qrCode, error: null });
    } catch (err) {
      dispatch({
        type: 'SET_OUTPUT',
        url: null,
        error: err instanceof Error ? err.message : 'Failed to generate QR code',
      });
    }
  };

  const downloadQRCode = () => {
    if (!state.qrCodeUrl) return;
    const a = document.createElement('a');
    a.href = state.qrCodeUrl;
    a.download = 'qrcode.png';
    a.click();
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Paper elevation={2}>
        <Tabs
          value={state.activeTab}
          onChange={(_, v) => dispatch({ type: 'SET_TAB', tab: v })}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="QR code type"
        >
          <Tab label="URL" />
          <Tab label="Phone" />
          <Tab label="SMS" />
          <Tab label="Email" />
          <Tab label="Text" />
          <Tab label="Location" />
          <Tab label="WiFi" />
          <Tab label="vCard" />
          <Tab label="Event" />
        </Tabs>

        {/* ── URL ─────────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={0}>
          <TextField
            fullWidth label="URL" margin="normal" placeholder="https://example.com"
            value={state.url} onChange={e => patch({ url: e.target.value })}
          />
        </TabPanel>

        {/* ── Phone ───────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={1}>
          <TextField
            fullWidth label="Phone Number" margin="normal"
            value={state.phone} onChange={e => patch({ phone: e.target.value })}
          />
        </TabPanel>

        {/* ── SMS ─────────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={2}>
          <TextField
            fullWidth label="Phone Number" margin="normal"
            value={state.smsPhone} onChange={e => patch({ smsPhone: e.target.value })}
          />
          <TextField
            fullWidth label="Message" margin="normal" multiline rows={4}
            value={state.smsMessage} onChange={e => patch({ smsMessage: e.target.value })}
          />
        </TabPanel>

        {/* ── Email ───────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={3}>
          <TextField
            fullWidth label="Email Address" margin="normal"
            value={state.email} onChange={e => patch({ email: e.target.value })}
          />
          <TextField
            fullWidth label="Subject" margin="normal"
            value={state.emailSubject} onChange={e => patch({ emailSubject: e.target.value })}
          />
          <TextField
            fullWidth label="Body" margin="normal" multiline rows={4}
            value={state.emailBody} onChange={e => patch({ emailBody: e.target.value })}
          />
        </TabPanel>

        {/* ── Text ────────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={4}>
          <TextField
            fullWidth label="Text" margin="normal" multiline rows={4}
            value={state.text} onChange={e => patch({ text: e.target.value })}
          />
        </TabPanel>

        {/* ── Location ────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={5}>
          <TextField
            fullWidth label="Latitude" margin="normal" type="number"
            slotProps={{ htmlInput: { step: 'any', min: -90, max: 90 } }}
            helperText="-90 to 90"
            value={state.latitude} onChange={e => patch({ latitude: e.target.value })}
          />
          <TextField
            fullWidth label="Longitude" margin="normal" type="number"
            slotProps={{ htmlInput: { step: 'any', min: -180, max: 180 } }}
            helperText="-180 to 180"
            value={state.longitude} onChange={e => patch({ longitude: e.target.value })}
          />
        </TabPanel>

        {/* ── WiFi ────────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={6}>
          <Alert severity="warning" sx={{ mb: 2 }}>
            The WiFi password will be readable by anyone who scans this QR code.
            Only share it in trusted contexts.
          </Alert>
          <TextField
            fullWidth label="Network Name (SSID)" margin="normal"
            value={state.ssid} onChange={e => patch({ ssid: e.target.value })}
          />
          <TextField
            fullWidth label="Password" margin="normal" type="password"
            value={state.wifiPassword} onChange={e => patch({ wifiPassword: e.target.value })}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Encryption</InputLabel>
            <Select
              value={state.wifiEncryption} label="Encryption"
              onChange={e => patch({ wifiEncryption: e.target.value as WifiEncryption })}
            >
              <MenuItem value="WPA">WPA/WPA2</MenuItem>
              <MenuItem value="WEP">WEP</MenuItem>
              <MenuItem value="nopass">None</MenuItem>
            </Select>
          </FormControl>
          <FormControlLabel
            label="Hidden Network"
            control={
              <Switch
                checked={state.wifiHidden}
                onChange={e => patch({ wifiHidden: e.target.checked })}
              />
            }
          />
        </TabPanel>

        {/* ── vCard ───────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={7}>
          <TextField fullWidth label="First Name" margin="normal"
            value={state.vCardFirstName} onChange={e => patch({ vCardFirstName: e.target.value })} />
          <TextField fullWidth label="Last Name" margin="normal"
            value={state.vCardLastName} onChange={e => patch({ vCardLastName: e.target.value })} />
          <TextField fullWidth label="Organization" margin="normal"
            value={state.vCardOrg} onChange={e => patch({ vCardOrg: e.target.value })} />
          <TextField fullWidth label="Title" margin="normal"
            value={state.vCardTitle} onChange={e => patch({ vCardTitle: e.target.value })} />
          <TextField fullWidth label="Phone" margin="normal"
            value={state.vCardPhone} onChange={e => patch({ vCardPhone: e.target.value })} />
          <TextField fullWidth label="Email" margin="normal"
            value={state.vCardEmail} onChange={e => patch({ vCardEmail: e.target.value })} />
          <TextField fullWidth label="Website" margin="normal"
            value={state.vCardUrl} onChange={e => patch({ vCardUrl: e.target.value })} />
          <TextField fullWidth label="Address" margin="normal" multiline rows={2}
            value={state.vCardAddress} onChange={e => patch({ vCardAddress: e.target.value })} />
          <TextField fullWidth label="Note" margin="normal" multiline rows={2}
            value={state.vCardNote} onChange={e => patch({ vCardNote: e.target.value })} />
        </TabPanel>

        {/* ── Event ───────────────────────────────────────────────────────── */}
        <TabPanel value={state.activeTab} index={8}>
          <TextField fullWidth label="Event Title" margin="normal"
            value={state.eventSummary} onChange={e => patch({ eventSummary: e.target.value })} />
          <TextField fullWidth label="Description" margin="normal" multiline rows={2}
            value={state.eventDescription} onChange={e => patch({ eventDescription: e.target.value })} />
          <TextField fullWidth label="Location" margin="normal"
            value={state.eventLocation} onChange={e => patch({ eventLocation: e.target.value })} />
          <TextField fullWidth label="Start Time" margin="normal" type="datetime-local"
            slotProps={{ inputLabel: { shrink: true } }}
            value={state.eventStart} onChange={e => patch({ eventStart: e.target.value })} />
          <TextField fullWidth label="End Time" margin="normal" type="datetime-local"
            slotProps={{ inputLabel: { shrink: true } }}
            value={state.eventEnd} onChange={e => patch({ eventEnd: e.target.value })} />
          <TextField fullWidth label="Event URL" margin="normal"
            value={state.eventUrl} onChange={e => patch({ eventUrl: e.target.value })} />
        </TabPanel>

        {/* ── Options + Generate ──────────────────────────────────────────── */}
        <Box sx={{ p: 3 }}>
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button size="small" variant="text" onClick={() => setShowOptions(v => !v)}>
              {showOptions ? 'Hide options' : 'Options'}
            </Button>
          </Box>

          <Collapse in={showOptions}>
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                flexWrap: 'wrap',
                mb: 2,
                p: 2,
                bgcolor: 'action.hover',
                borderRadius: 1,
              }}
            >
              <TextField
                label="Size (px)" type="number" size="small"
                slotProps={{ htmlInput: { min: 64, max: 1024, step: 32 } }}
                sx={{ width: 140 }}
                value={state.qrWidth}
                onChange={e => patch({ qrWidth: Math.max(64, parseInt(e.target.value) || 256) })}
              />
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Error correction</InputLabel>
                <Select
                  value={state.ecLevel} label="Error correction"
                  onChange={e => patch({ ecLevel: e.target.value as EcLevel })}
                >
                  <MenuItem value="L">Low — L (7 % recovery)</MenuItem>
                  <MenuItem value="M">Medium — M (15 % recovery)</MenuItem>
                  <MenuItem value="Q">Quartile — Q (25 % recovery)</MenuItem>
                  <MenuItem value="H">High — H (30 % recovery)</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Collapse>

          <Button variant="contained" fullWidth size="large" onClick={generateQRCode}>
            Generate QR Code
          </Button>

          {state.error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {state.error}
            </Alert>
          )}

          {state.qrCodeUrl && (
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <img
                src={state.qrCodeUrl}
                alt="Generated QR Code"
                style={{ maxWidth: '100%', display: 'block', margin: '0 auto' }}
              />
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={downloadQRCode}
              >
                Download PNG
              </Button>
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
}
