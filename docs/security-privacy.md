# Security & Privacy Review

All processing is client-side — no data is sent to a server. This is the strongest privacy property of the app. The findings below are local concerns.

---

## Critical

### 1. `javascript:` / `data:` URI XSS — `QRCodeResult.tsx:64`

**Risk:** A malicious QR code containing `javascript:alert(1)` or a `data:` URI renders as a clickable `<Link>` with no validation. Clicking it executes the payload.

**Fix:** Strip or block non-`http(s)` schemes before rendering URLs.

```ts
function isSafeUrl(url: string): boolean {
  try {
    const { protocol } = new URL(url);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}
```

Then in `renderURL`:
```tsx
{isSafeUrl(result.url)
  ? <Link href={result.url} target="_blank" rel="noopener noreferrer">{result.url}</Link>
  : <Typography color="error">Unsafe URL blocked: {result.url}</Typography>
}
```

Apply the same check in `renderVCard` (url field) and `renderVCalendar` (url field).

---

### 2. WiFi password displayed in plaintext — `QRCodeResult.tsx:162`

**Risk:** The decoded WiFi password is shown in clear text. Anyone who can see the screen (or takes a screenshot) sees the credential.

**Fix:** Replace the password `ListItemText` with a masked field and a show/hide toggle.

```tsx
const [showPassword, setShowPassword] = useState(false);

<ListItem>
  <ListItemText
    primary="Password"
    secondary={showPassword ? result.password : '••••••••'}
  />
  <IconButton onClick={() => setShowPassword(v => !v)} size="small">
    {showPassword ? <VisibilityOff /> : <Visibility />}
  </IconButton>
</ListItem>
```

---

## High

### 3. Object URL never revoked — `index.ts:68`

**Risk:** Every call to `QRCodeReader.decodeFromFile` creates a blob URL via `URL.createObjectURL` that is never released. Over time this leaks memory, and in browsers that cache blob URLs it could allow re-access to already-processed files.

**Fix:**
```ts
img.onload = () => {
  URL.revokeObjectURL(img.src); // release immediately after the image loads
  // ... rest of the handler
};
```

---

### 4. SSID / password injection into WIFI string — `QRCodeGenerator.tsx:113`

**Risk:** Characters `;`, `:`, `\`, `"` in the SSID or password field break the WIFI QR format and could result in a malformed or exploitable string. For example, an SSID of `Net;T:nopass` would override the encryption type.

**Fix:** Escape reserved characters before embedding:
```ts
function escapeWifiField(value: string): string {
  return value.replace(/([\\;,":"])/g, '\\$1');
}
```

Apply to `ssid` and `password` before constructing the WIFI string.

---

### 5. VCard template injection — `QRCodeGenerator.tsx:116–127`

**Risk:** All vCard fields are interpolated directly into a template literal without escaping. A value containing `\nEND:VCARD\nBEGIN:VCARD\n...` would inject extra vCard properties.

**Fix:** Either use a vCard serialization library or escape newline characters in all input fields before embedding:
```ts
const esc = (s: string) => s.replace(/\r?\n/g, ' ');
```

---

## Medium

### 6. No input validation before generation

No format validation is performed before generating QR codes. Examples:
- Latitude/longitude accept any string; `parseFloat('abc')` returns `NaN`, which silently generates a `geo:NaN,NaN` QR code.
- URL field accepts `javascript:` schemes, encoding a dangerous URL into the QR.
- Email field accepts any string.

**Fix:** Add field-level validation and surface errors to the user before calling the generator.

---

### 7. VCalendar datetime format bug — `QRCodeGenerator.tsx:135`

**Risk:** The datetime-local input produces values like `"2024-03-15T10:00"`. The current replacement `.replace(/[-:]/g, '')` produces `"20240315T1000"` — missing the seconds (`00`) required by iCalendar spec. Many calendar apps will reject this.

**Fix:**
```ts
function toICalDateTime(localDt: string): string {
  // datetime-local: "YYYY-MM-DDTHH:mm"
  return localDt.replace(/[-:]/g, '').padEnd(15, '0');
}
// "2024-03-15T10:00" → "20240315T100000"
```

---

### 8. No file content validation on upload — `App.tsx:103`

The file picker uses `accept="image/*"` which is enforced only by the browser UI and is trivially bypassed. Any file can be passed to the reader.

**Fix:** Validate MIME type on the JavaScript side:
```ts
if (!file.type.startsWith('image/')) {
  setError('Please select an image file');
  return;
}
```

---

## Low / Privacy Notes

### 9. WiFi password warning missing

When a user generates a WiFi QR code, the app provides no warning that the password will be readable by anyone who scans the code. Add a visible advisory near the WiFi generator form.

### 10. `UNKNOWN` QRCodeType is defined but unreachable

`QRCodeType.UNKNOWN` appears in the enum and type union (`types.ts`) but the parser never produces it — the TEXT branch is the universal fallback. Remove it or add a real unknown handler with an `UnknownQRCodeResult` interface to complete the discriminated union.

---

## Summary Table

| # | Severity | Location | Issue |
|---|---|---|---|
| 1 | Critical | `QRCodeResult.tsx:64` | `javascript:` URI XSS via rendered links |
| 2 | Critical | `QRCodeResult.tsx:162` | WiFi password shown in plaintext |
| 3 | High | `index.ts:68` | Object URL memory leak / re-access risk |
| 4 | High | `QRCodeGenerator.tsx:113` | WIFI field injection (`;`, `:` chars) |
| 5 | High | `QRCodeGenerator.tsx:116` | VCard newline injection |
| 6 | Medium | `QRCodeGenerator.tsx:88` | No input validation before generation |
| 7 | Medium | `QRCodeGenerator.tsx:135` | VCalendar datetime missing seconds |
| 8 | Medium | `App.tsx:103` | File MIME type not validated |
| 9 | Low | `QRCodeGenerator.tsx:271` | No warning on WiFi password exposure |
| 10 | Low | `types.ts:23` | `UNKNOWN` type unused/incomplete |
