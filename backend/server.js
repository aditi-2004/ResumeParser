const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { parseResume } = require('./parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all requests (mainly for the react frontend)
app.use(cors());
app.use(express.json());

// Set up Multer for handling file uploads (in-memory storage)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Parse endpoint
app.post('/api/parse', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No PDF file uploaded.' });
    }

    console.log(`Parsing file: ${req.file.originalname} (${req.file.size} bytes).`);

    const result = await parseResume(req.file.buffer);
    res.json(result);
  } catch (error) {
    console.error('Parsing process error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to parse the PDF document.',
      message: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, error: 'File upload error.', message: err.message });
  }
  res.status(500).json({ success: false, error: err.message || 'Internal server error.' });
});

// Serve React build files in production
const path = require('path');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`Resume Parser Backend running on port ${PORT}`);
  console.log(`Health Check: http://localhost:${PORT}/api/health`);
  console.log(`Parse Endpoint: http://localhost:${PORT}/api/parse`);
  console.log(`========================================`);
});
