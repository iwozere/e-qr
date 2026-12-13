# QR Code Tool

A web application that generates and reads QR codes. Codes can be read from an
image file, the clipboard or the camera.

## Project Structure

- `packages/core`: Shared QR code library (reading, parsing, generation)
- `packages/web`: Web application

See [docs](./docs/README.md) for the architecture.

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Build the core library, which the web app depends on:
```bash
npm run build --workspace=packages/core
```

3. Start the web app at http://localhost:3000:
```bash
npm run dev --workspace=packages/web
```

Run `npm run build` to build everything and `npm test` to run all tests.

## Technologies Used

- TypeScript
- React and Material UI
- Vite and Vitest
- jsQR (reading) and qrcode (generation)
