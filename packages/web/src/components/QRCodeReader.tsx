import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Tabs,
  Tab,
  Alert,
} from '@mui/material';
import { QRCodeReader, QRCodeResult } from '@qr/core';
import { QRCodeResultView } from './QRCodeResult';
import { TabPanel } from './TabPanel';

export function QRCodeReaderView() {
  const [activeTab, setActiveTab] = useState(0);
  const [result, setResult] = useState<QRCodeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const animFrameRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }
    try {
      setError(null);
      const qrResult = await QRCodeReader.decodeFromFile(file);
      if (qrResult) {
        setResult(qrResult);
      } else {
        setError('No QR code found in the image.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read QR code');
    }
  }, []);

  // Clipboard paste — only active on the upload tab
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      if (activeTab !== 0) return;
      const item = [...(e.clipboardData?.items ?? [])].find(i =>
        i.type.startsWith('image/')
      );
      if (item) {
        const file = item.getAsFile();
        if (file) await processFile(file);
      }
    };
    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [activeTab, processFile]);

  // Camera helpers
  const stopCamera = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setIsCameraActive(false);
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setIsCameraActive(true);

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      const tick = () => {
        if (video.readyState === HTMLMediaElement.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);
          // Use decodeFromImageData — the DOM-free core method
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const decoded = QRCodeReader.decodeFromImageData(imageData);
          if (decoded) {
            setResult(decoded);
            stopCamera();
            return;
          }
        }
        animFrameRef.current = requestAnimationFrame(tick);
      };
      animFrameRef.current = requestAnimationFrame(tick);
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : 'Could not access camera'
      );
    }
  }, [stopCamera]);

  // Stop camera when switching away from camera tab or on unmount
  useEffect(() => {
    if (activeTab !== 1) stopCamera();
  }, [activeTab, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    setResult(null);
    setError(null);
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
    // Reset so the same file can be re-selected
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) await processFile(file);
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <Box>
      <Tabs value={activeTab} onChange={handleTabChange} aria-label="QR code reader mode">
        <Tab label="Upload / Paste" />
        <Tab label="Camera" />
      </Tabs>

      <TabPanel value={activeTab} index={0}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          style={{ display: 'none' }}
          ref={fileInputRef}
        />
        <Box
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            border: 2,
            borderStyle: 'dashed',
            borderColor: isDragging ? 'primary.main' : 'grey.400',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
            bgcolor: isDragging ? 'action.hover' : 'transparent',
            cursor: 'pointer',
            transition: 'border-color 0.15s, background-color 0.15s',
            userSelect: 'none',
          }}
        >
          <Typography variant="h6" gutterBottom>
            Drop an image here
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            or click to browse
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
            You can also paste an image from clipboard (Ctrl+V / Cmd+V)
          </Typography>
          <Button
            variant="contained"
            onClick={e => { e.stopPropagation(); fileInputRef.current?.click(); }}
          >
            Select Image
          </Button>
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <Box sx={{ textAlign: 'center' }}>
          {cameraError && (
            <Alert severity="error" sx={{ mb: 2, textAlign: 'left' }}>
              {cameraError}
            </Alert>
          )}

          <video
            ref={videoRef}
            playsInline
            muted
            style={{
              width: '100%',
              maxWidth: 480,
              display: isCameraActive ? 'block' : 'none',
              margin: '0 auto 16px',
              borderRadius: 8,
              background: '#000',
            }}
          />

          {!isCameraActive && !cameraError && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Point your camera at a QR code. Scanning stops automatically on detection.
            </Typography>
          )}

          {!isCameraActive ? (
            <Button variant="contained" onClick={startCamera}>
              Start Camera
            </Button>
          ) : (
            <Button variant="outlined" color="error" onClick={stopCamera}>
              Stop Camera
            </Button>
          )}
        </Box>
      </TabPanel>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {result && (
        <Box sx={{ mt: 2 }}>
          <QRCodeResultView result={result} />
          <Box sx={{ mt: 1, textAlign: 'center' }}>
            <Button size="small" variant="text" onClick={reset}>
              Scan another
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}
