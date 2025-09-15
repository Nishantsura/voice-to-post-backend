/**
 * Voice-to-Post Backend Server
 * 
 * This is our main Express server that handles:
 * 1. Voice recording uploads
 * 2. Speech-to-text transcription
 * 3. Emotion detection
 * 4. AI post rewriting
 * 5. Database operations
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

// Import our custom services
const transcriptionService = require('./services/transcriptionService');
const emotionService = require('./services/emotionService');
const postGenerationService = require('./services/postGenerationService');
const supabaseService = require('./services/supabaseService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware setup
app.use(cors()); // Allow cross-origin requests from our frontend
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Configure multer for file uploads (audio files)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Store uploaded files in uploads directory
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'audio-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit for audio files
  },
  fileFilter: (req, file, cb) => {
    // Only allow audio files
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed!'), false);
    }
  }
});

// Create uploads directory if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Voice-to-Post API is running',
    timestamp: new Date().toISOString()
  });
});

// Main voice-to-post endpoint
app.post('/api/voice-to-post', upload.single('audio'), async (req, res) => {
  try {
    console.log('🎤 Processing voice-to-post request...');
    
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const audioPath = req.file.path;
    console.log('📁 Audio file saved to:', audioPath);

    // Step 1: Transcribe audio to text
    console.log('🔄 Step 1: Transcribing audio...');
    const transcription = await transcriptionService.transcribe(audioPath);
    console.log('✅ Transcription complete:', transcription);

    // Step 2: Analyze emotion from audio and text
    console.log('🔄 Step 2: Analyzing emotion...');
    const emotionData = await emotionService.analyzeEmotion(audioPath, transcription);
    console.log('✅ Emotion analysis complete:', emotionData);

    // Step 3: Generate polished post
    console.log('🔄 Step 3: Generating post...');
    const generatedPost = await postGenerationService.generatePost(transcription, emotionData);
    console.log('✅ Post generation complete:', generatedPost);

    // Step 4: Save to database (optional)
    const postData = {
      originalText: transcription,
      generatedPost: generatedPost,
      emotionData: emotionData,
      timestamp: new Date().toISOString()
    };

    // Save to Supabase
    const savedPost = await supabaseService.savePost(postData);
    console.log('✅ Post saved to database:', savedPost);

    // Clean up uploaded file
    fs.unlinkSync(audioPath);
    console.log('🗑️ Cleaned up audio file');

    // Return the result
    res.json({
      success: true,
      data: {
        originalText: transcription,
        generatedPost: generatedPost,
        emotionData: emotionData,
        postId: savedPost?.id
      }
    });

  } catch (error) {
    console.error('❌ Error processing voice-to-post:', error);
    
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get user's post history
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await supabaseService.getPosts();
    res.json({ success: true, data: posts });
  } catch (error) {
    console.error('❌ Error fetching posts:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete a post
app.delete('/api/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await supabaseService.deletePost(id);
    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting post:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Voice-to-Post API server running on port ${PORT}`);
  console.log(`📱 Health check: http://localhost:${PORT}/health`);
  console.log(`🎤 Voice-to-post endpoint: http://localhost:${PORT}/api/voice-to-post`);
});

module.exports = app;
