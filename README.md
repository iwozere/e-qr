# QR Code Reader

A cross-platform QR code reader application that works on web, desktop, and mobile platforms.

## Project Structure

- `packages/core`: Shared QR code functionality library
- `packages/web`: Web UI application
- `packages/desktop`: Electron desktop application
- `packages/mobile`: Mobile application (Android/iOS)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start development servers:
```bash
# Start all applications
npm run dev

# Start specific application
npm run dev --workspace=packages/web
npm run dev --workspace=packages/desktop
```

3. Build all packages:
```bash
npm run build
```

## Development

- Web UI: http://localhost:3000
- Desktop: Electron app will launch automatically
- Mobile: TBD

## Technologies Used

- TypeScript
- React
- Vite
- Electron
- Capacitor (for mobile)
- jsQR (for QR code detection) 