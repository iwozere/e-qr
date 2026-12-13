import { useState } from 'react';
import {
  Box,
  Typography,
  Link,
  List,
  ListItem,
  ListItemText,
  Chip,
  Paper,
  Button,
  Tooltip,
} from '@mui/material';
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
} from '@qr/core';

// ── Helpers ───────────────────────────────────────────────────────────────────

function isSafeUrl(url: string): boolean {
  try {
    const { protocol } = new URL(url);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
  } else {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
  }
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SafeLink({ url, label }: { url: string; label?: string }) {
  if (!isSafeUrl(url)) {
    return (
      <Typography color="error" variant="body2">
        Blocked unsafe URL: {url}
      </Typography>
    );
  }
  return (
    <Link href={url} target="_blank" rel="noopener noreferrer">
      {label ?? url}
    </Link>
  );
}

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState('Copy');
  const handleCopy = async () => {
    await copyToClipboard(text);
    setLabel('Copied!');
    setTimeout(() => setLabel('Copy'), 2000);
  };
  return (
    <Tooltip title={`Copy: ${text}`}>
      <Button size="small" onClick={handleCopy} sx={{ ml: 1, minWidth: 'auto' }}>
        {label}
      </Button>
    </Tooltip>
  );
}

function WifiResultView({ result }: { result: WifiQRCodeResult }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <List>
      <ListItem>
        <ListItemText primary="Network Name (SSID)" secondary={result.ssid} />
        <CopyButton text={result.ssid} />
      </ListItem>
      {result.password && (
        <ListItem>
          <ListItemText
            primary="Password"
            secondary={showPassword ? result.password : '••••••••'}
          />
          <Button size="small" onClick={() => setShowPassword(v => !v)}>
            {showPassword ? 'Hide' : 'Show'}
          </Button>
          {showPassword && <CopyButton text={result.password} />}
        </ListItem>
      )}
      {result.encryption && (
        <ListItem>
          <ListItemText primary="Encryption" secondary={result.encryption} />
        </ListItem>
      )}
      {result.hidden !== undefined && (
        <ListItem>
          <ListItemText primary="Hidden Network" secondary={result.hidden ? 'Yes' : 'No'} />
        </ListItem>
      )}
    </List>
  );
}

// ── Render helpers ────────────────────────────────────────────────────────────

function renderURL(result: URLQRCodeResult) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
      <SafeLink url={result.url} />
      <CopyButton text={result.url} />
    </Box>
  );
}

function renderPhone(result: PhoneQRCodeResult) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Link href={`tel:${result.phone}`}>{result.phone}</Link>
      <CopyButton text={result.phone} />
    </Box>
  );
}

function renderSms(result: SmsQRCodeResult) {
  const query = result.message ? `?body=${encodeURIComponent(result.message)}` : '';
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Link href={`sms:${result.phone}${query}`}>{result.phone}</Link>
        <CopyButton text={result.phone} />
      </Box>
      {result.message && <Typography>Message: {result.message}</Typography>}
    </Box>
  );
}

function renderVCard(result: VCardQRCodeResult) {
  return (
    <List>
      {result.firstName && result.lastName && (
        <ListItem>
          <ListItemText primary="Name" secondary={`${result.firstName} ${result.lastName}`} />
          <CopyButton text={`${result.firstName} ${result.lastName}`} />
        </ListItem>
      )}
      {result.organization && (
        <ListItem>
          <ListItemText primary="Organization" secondary={result.organization} />
        </ListItem>
      )}
      {result.title && (
        <ListItem>
          <ListItemText primary="Title" secondary={result.title} />
        </ListItem>
      )}
      {result.phone && result.phone.length > 0 && (
        <ListItem>
          <ListItemText primary="Phone" secondary={result.phone.join(', ')} />
          <CopyButton text={result.phone.join(', ')} />
        </ListItem>
      )}
      {result.email && result.email.length > 0 && (
        <ListItem>
          <ListItemText primary="Email" secondary={result.email.join(', ')} />
          <CopyButton text={result.email.join(', ')} />
        </ListItem>
      )}
      {result.url && (
        <ListItem>
          <ListItemText
            primary="Website"
            secondary={<SafeLink url={result.url} />}
          />
        </ListItem>
      )}
      {result.address && (
        <ListItem>
          <ListItemText primary="Address" secondary={result.address} />
          <CopyButton text={result.address} />
        </ListItem>
      )}
      {result.note && (
        <ListItem>
          <ListItemText primary="Note" secondary={result.note} />
        </ListItem>
      )}
    </List>
  );
}

function renderGeo(result: GeoQRCodeResult) {
  const mapsUrl = `https://www.google.com/maps?q=${result.latitude},${result.longitude}`;
  const coords = `${result.latitude}, ${result.longitude}`;
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography>Latitude: {result.latitude}</Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography>Longitude: {result.longitude}</Typography>
        <CopyButton text={coords} />
      </Box>
      <Link href={mapsUrl} target="_blank" rel="noopener noreferrer">
        Open in Google Maps
      </Link>
    </Box>
  );
}

function renderEmail(result: EmailQRCodeResult) {
  const params = new URLSearchParams();
  if (result.subject) params.set('subject', result.subject);
  if (result.body) params.set('body', result.body);
  // Mail apps show "+" literally, so spaces must be %20
  const query = params.toString().replace(/\+/g, '%20');
  const mailtoUrl = `mailto:${result.email}${query ? `?${query}` : ''}`;
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Link href={mailtoUrl}>{result.email}</Link>
        <CopyButton text={result.email} />
      </Box>
      {result.subject && <Typography>Subject: {result.subject}</Typography>}
      {result.body && <Typography>Body: {result.body}</Typography>}
    </Box>
  );
}

function renderVCalendar(result: VCalendarQRCodeResult) {
  return (
    <List>
      {result.summary && (
        <ListItem>
          <ListItemText primary="Event" secondary={result.summary} />
        </ListItem>
      )}
      {result.description && (
        <ListItem>
          <ListItemText primary="Description" secondary={result.description} />
        </ListItem>
      )}
      {result.eventLocation && (
        <ListItem>
          <ListItemText primary="Location" secondary={result.eventLocation} />
        </ListItem>
      )}
      {result.start && (
        <ListItem>
          <ListItemText primary="Start" secondary={result.start.toLocaleString()} />
        </ListItem>
      )}
      {result.end && (
        <ListItem>
          <ListItemText primary="End" secondary={result.end.toLocaleString()} />
        </ListItem>
      )}
      {result.url && (
        <ListItem>
          <ListItemText primary="URL" secondary={<SafeLink url={result.url} />} />
        </ListItem>
      )}
    </List>
  );
}

function renderText(result: TextQRCodeResult) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
      <Typography sx={{ flex: 1, wordBreak: 'break-word' }}>{result.text}</Typography>
      <CopyButton text={result.text} />
    </Box>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

interface QRCodeResultProps {
  result: QRCodeResult;
}

export function QRCodeResultView({ result }: QRCodeResultProps) {
  const renderContent = () => {
    switch (result.type) {
      case QRCodeType.URL:       return renderURL(result);
      case QRCodeType.PHONE:     return renderPhone(result);
      case QRCodeType.SMS:       return renderSms(result);
      case QRCodeType.VCARD:     return renderVCard(result);
      case QRCodeType.GEO:       return renderGeo(result);
      case QRCodeType.EMAIL:     return renderEmail(result);
      case QRCodeType.WIFI:      return <WifiResultView result={result} />;
      case QRCodeType.VCALENDAR: return renderVCalendar(result);
      case QRCodeType.TEXT:      return renderText(result);
      default:                   return <Typography>Unknown QR code type</Typography>;
    }
  };

  return (
    <Paper sx={{ p: 2, mt: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Chip label={result.type} color="primary" size="small" />
        <CopyButton text={result.raw} />
      </Box>
      {renderContent()}
    </Paper>
  );
}
