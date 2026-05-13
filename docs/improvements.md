# Improvement Suggestions

Prioritized by impact. Security fixes are in `security-privacy.md`.

---

## 1. Add live camera QR scanning

The reader currently only accepts file uploads. Adding live scanning via `getUserMedia` + `requestAnimationFrame` would be the most impactful UX improvement.

```ts
// core — new method in QRCodeReader
static startCameraStream(
  videoEl: HTMLVideoElement,
  onResult: (result: QRCodeResult) => void
): () => void {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  let animFrame: number;

  const tick = () => {
    if (videoEl.readyState === videoEl.HAVE_ENOUGH_DATA) {
      canvas.width = videoEl.videoWidth;
      canvas.height = videoEl.videoHeight;
      ctx.drawImage(videoEl, 0, 0);
      const result = QRCodeReader.decodeFromCanvas(canvas);
      if (result) onResult(result);
    }
    animFrame = requestAnimationFrame(tick);
  };

  navigator.mediaDevices
    .getUserMedia({ video: { facingMode: 'environment' } })
    .then(stream => { videoEl.srcObject = stream; videoEl.play(); tick(); });

  return () => {
    cancelAnimationFrame(animFrame);
    (videoEl.srcObject as MediaStream)?.getTracks().forEach(t => t.stop());
  };
}
```

---

## 2. Extract `TabPanel` to a shared component

`TabPanel` is copy-pasted identically in `App.tsx` and `QRCodeGenerator.tsx`. Extract it once:

```
packages/web/src/components/TabPanel.tsx
```

---

## 3. Replace 22 `useState` calls with `useReducer` in `QRCodeGenerator`

`QRCodeGenerator.tsx` has 22 separate state variables. Group them by QR type in a single reducer:

```ts
type GeneratorState = {
  activeTab: number;
  qrCodeUrl: string | null;
  error: string | null;
  url: { value: string };
  phone: { value: string };
  // ...
};
```

This makes it easier to reset a form when the tab changes and avoids prop-drilling if the component is split.

---

## 4. Move `QRCodeReaderView` out of `App.tsx`

`QRCodeGeneratorView` lives in its own file, but `QRCodeReaderView` is defined inline at the bottom of `App.tsx`. For consistency and testability, move it to `components/QRCodeReader.tsx`.

---

## 5. Add QR code download button

After generation, users have no way to save the QR code image other than right-clicking. Add a download button:

```tsx
<Button
  onClick={() => {
    const a = document.createElement('a');
    a.href = qrCodeUrl;
    a.download = 'qrcode.png';
    a.click();
  }}
>
  Download
</Button>
```

---

## 6. Add QR code size / error-correction options

The `QRCodeGenerator` API accepts `QRCodeToDataURLOptions` but the UI exposes none of these options. A simple UI element could expose:

- `width` (px)
- `errorCorrectionLevel` (L / M / Q / H)
- Foreground / background color

---

## 7. Add drag-and-drop image upload

Replace or augment the file-picker button with a drop zone. The browser's `ondrop` event provides a `DataTransfer.files` array compatible with the existing `decodeFromFile` API.

---

## 8. Add clipboard paste support for QR images

```ts
document.addEventListener('paste', async (e) => {
  const item = [...e.clipboardData!.items].find(i => i.type.startsWith('image/'));
  if (item) {
    const file = item.getAsFile()!;
    const result = await QRCodeReader.decodeFromFile(file);
    // ...
  }
});
```

---

## 9. Decouple `@qr/core` from the DOM

`QRCodeReader.decodeFromFile` and `decodeFromCanvas` reference `document`, `HTMLCanvasElement`, and `URL.createObjectURL` — browser globals. This makes the library unusable in Node.js (e.g., for server-side processing or CLI tools).

Split:
- `decodeFromImageData` stays — it only uses the typed array, no DOM
- Browser-specific methods move to `@qr/web` or a separate `@qr/browser` entry point

---

## 10. Add an error boundary

The web app has no React error boundary. A rendering crash (e.g., from malformed QR data) propagates to a blank page. Wrap the main content:

```tsx
import { ErrorBoundary } from 'react-error-boundary';

<ErrorBoundary fallback={<Alert severity="error">Something went wrong.</Alert>}>
  <App />
</ErrorBoundary>
```

---

## 11. Fix `UNKNOWN` QRCodeType

Either:
- Remove `QRCodeType.UNKNOWN` and the switch `default` in `QRCodeResultView` — the TEXT type already covers the fallback.
- Or implement it properly: add `UnknownQRCodeResult` to the union, return it from the parser for inputs it cannot categorize, and render it in `QRCodeResultView`.

---

## 12. Add copy-to-clipboard for decoded results

Each decoded field (URL, phone, email) should have a copy button. This is a common expectation in QR reader UX.

---

## 13. Implement the desktop and mobile packages

The README and README describe Electron (desktop) and Capacitor (mobile) packages. Completing these would deliver the stated cross-platform vision. The `@qr/core` library is already platform-agnostic at the parsing layer (see item 9 for the one DOM coupling to resolve first).
