import { useState } from 'react';
import { Box, Container, Typography, Tabs, Tab, Paper } from '@mui/material';
import { QRCodeGeneratorView } from './components/QRCodeGenerator';
import { QRCodeReaderView } from './components/QRCodeReader';
import { TabPanel } from './components/TabPanel';

export default function App() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom align="center">
          QR Code Tool
        </Typography>

        <Paper elevation={3}>
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            variant="fullWidth"
            aria-label="QR code tools"
          >
            <Tab label="Generate QR Code" />
            <Tab label="Read QR Code" />
          </Tabs>

          <TabPanel value={activeTab} index={0}>
            <QRCodeGeneratorView />
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <QRCodeReaderView />
          </TabPanel>
        </Paper>
      </Box>
    </Container>
  );
}
