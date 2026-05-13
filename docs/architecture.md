# Architecture

## Overview

QR Code Tool is a TypeScript monorepo that provides QR code generation and reading as a web application. It is structured as an npm workspace with two packages.

```
qr-monorepo/
├── packages/
│   ├── core/          # Shared library: parsing, generation, types
│   └── web/           # React web UI (Material UI, Vite)
├── package.json       # Root workspace config
└── README.md
```

## Packages

### `@qr/core`

Pure TypeScript library. No framework dependency. Contains three modules:

| Module | Responsibility |
|---|---|
| `types.ts` | Discriminated union types for all QR code formats |
| `parsers.ts` | `QRCodeParser` — maps raw QR string → typed result |
| `generator.ts` | `QRCodeGenerator` — produces QR data URLs via the `qrcode` library |
| `index.ts` | `QRCodeReader` — decodes images via jsQR; re-exports everything |

**Supported QR code types:** URL, PHONE, EMAIL, GEO, WIFI, VCARD, VCALENDAR, TEXT

Parser precedence order (most specific first):
1. VCARD (`BEGIN:VCARD`)
2. VCALENDAR (`BEGIN:VEVENT`)
3. WIFI (`WIFI:`)
4. PHONE (`tel:`)
5. EMAIL (`mailto:`)
6. GEO (`geo:`)
7. URL (via `new URL()`)
8. TEXT (fallback)

### `@qr/web`

React 18 SPA built with Vite. Uses Material UI v5. References `@qr/core` via a local file path.

| File | Responsibility |
|---|---|
| `main.tsx` | Entry point; MUI theme setup |
| `App.tsx` | Root layout; top-level tabs (Generate / Read); `QRCodeReaderView` |
| `components/QRCodeGenerator.tsx` | Form-driven generator for all 9 QR types |
| `components/QRCodeResult.tsx` | Renders a parsed `QRCodeResult` |

## Data Flow

### Reading

```
User selects image file
  → FileReader / createObjectURL
  → <canvas> drawImage
  → ImageData
  → jsQR (decode)
  → QRCodeParser.parse()
  → QRCodeResult (typed)
  → QRCodeResultView
```

### Generating

```
User fills form fields
  → QRCodeGenerator.generate*()
  → qrcode.toDataURL()
  → data:image/png base64 string
  → <img src={...} />
```

## Dependencies

| Package | Version | Purpose |
|---|---|---|
| `jsqr` | ^1.4.0 | QR code decoding from ImageData |
| `qrcode` | ^1.5.4 | QR code image generation |
| `react` | ^18.3.1 | UI framework |
| `@mui/material` | ^5.17.1 | Component library |
| `vite` | ^5.0.8 | Dev server and bundler |
| `vitest` | ^1.6.1 | Web package tests |
| `jest` + `ts-jest` | ^29.7.0 | Core package tests |

## Test Strategy

- `@qr/core` uses Jest with `jest-environment-jsdom`; tests cover all parser types and generator output
- `@qr/web` uses Vitest; one component test file exists (`QRCodeResult.test.tsx`)
- Generator tests mock the `qrcode` library; parser tests run against real parsing logic

## Known Gaps (README vs reality)

The README mentions `packages/desktop` (Electron) and `packages/mobile` (Capacitor) but neither exists in the repository. These are planned platforms that have not been implemented.
