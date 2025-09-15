/**
 * Transcription Service
 * 
 * This service handles speech-to-text conversion using multiple methods:
 * 1. Web Speech API (browser-based, free)
 * 2. DeepSpeech (local, free, offline)
 * 3. OpenAI Whisper (cloud-based, paid, most accurate)
 * 
 * We'll prioritize free options and fall back to paid ones if needed.
 */

const fs = require('fs');
const path = require('path');

class TranscriptionService {
  constructor() {
    this.methods = ['webspeech', 'deepspeech', 'whisper'];
    this.currentMethod = 'webspeech'; // Start with the free option
  }

  /**
   * Main transcription method
   * @param {string} audioPath - Path to the audio file
   * @returns {Promise<string>} - Transcribed text
   */
  async transcribe(audioPath) {
    console.log(`🎤 Starting transcription with method: ${this.currentMethod}`);
    
    try {
      // Validate audio file exists
      if (!fs.existsSync(audioPath)) {
        throw new Error(`Audio file not found: ${audioPath}`);
      }

      // Get file size for logging
      const stats = fs.statSync(audioPath);
      const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`📁 Audio file size: ${fileSizeInMB}MB`);

      let transcription = '';

      // Try different transcription methods
      for (const method of this.methods) {
        try {
          console.log(`🔄 Trying transcription method: ${method}`);
          
          switch (method) {
            case 'webspeech':
              transcription = await this.transcribeWithWebSpeech(audioPath);
              break;
            case 'deepspeech':
              transcription = await this.transcribeWithDeepSpeech(audioPath);
              break;
            case 'whisper':
              transcription = await this.transcribeWithWhisper(audioPath);
              break;
            default:
              throw new Error(`Unknown transcription method: ${method}`);
          }

          if (transcription && transcription.trim().length > 0) {
            console.log(`✅ Transcription successful with ${method}:`, transcription);
            this.currentMethod = method; // Remember successful method
            return transcription;
          }
        } catch (error) {
          console.warn(`⚠️ Transcription method ${method} failed:`, error.message);
          continue; // Try next method
        }
      }

      throw new Error('All transcription methods failed');

    } catch (error) {
      console.error('❌ Transcription failed:', error);
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }

  /**
   * Web Speech API transcription (browser-based)
   * Note: This is typically handled on the frontend, but we can simulate it
   */
  async transcribeWithWebSpeech(audioPath) {
    // In a real implementation, this would be handled by the browser
    // For now, we'll return a placeholder
    console.log('🌐 Web Speech API transcription (simulated)');
    
    // This would normally be handled by the frontend using:
    // const recognition = new webkitSpeechRecognition();
    // recognition.continuous = false;
    // recognition.interimResults = true;
    // recognition.lang = 'en-US';
    
    throw new Error('Web Speech API should be handled on the frontend');
  }

  /**
   * DeepSpeech transcription (local, free, offline)
   */
  async transcribeWithDeepSpeech(audioPath) {
    console.log('🤖 DeepSpeech transcription (local)');
    
    try {
      // Check if DeepSpeech is available
      const deepspeech = require('deepspeech');
      
      // Load the model (you'll need to download these)
      const modelPath = process.env.DEEPSPEECH_MODEL_PATH || './models/deepspeech-0.9.3-models.pbmm';
      const scorerPath = process.env.DEEPSPEECH_SCORER_PATH || './models/deepspeech-0.9.3-models.scorer';
      
      if (!fs.existsSync(modelPath)) {
        throw new Error(`DeepSpeech model not found at: ${modelPath}`);
      }

      // Load model
      const model = new deepspeech.Model(modelPath);
      
      // Load scorer if available
      if (fs.existsSync(scorerPath)) {
        model.enableExternalScorer(scorerPath);
      }

      // Read audio file
      const audioBuffer = fs.readFileSync(audioPath);
      
      // Transcribe
      const result = model.stt(audioBuffer);
      
      // Clean up
      model.free();
      
      return result;
      
    } catch (error) {
      console.warn('⚠️ DeepSpeech not available:', error.message);
      throw error;
    }
  }

  /**
   * OpenAI Whisper transcription (cloud-based, paid, most accurate)
   */
  async transcribeWithWhisper(audioPath) {
    console.log('☁️ OpenAI Whisper transcription (cloud)');
    
    try {
      const OpenAI = require('openai');
      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });

      if (!process.env.OPENAI_API_KEY) {
        throw new Error('OpenAI API key not configured');
      }

      // Create a file object for OpenAI
      const audioFile = fs.createReadStream(audioPath);
      
      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-1',
        language: 'en',
        response_format: 'text'
      });

      return transcription;
      
    } catch (error) {
      console.warn('⚠️ OpenAI Whisper failed:', error.message);
      throw error;
    }
  }

  /**
   * Get available transcription methods
   */
  getAvailableMethods() {
    const available = [];
    
    // Check Web Speech API (always available on frontend)
    available.push('webspeech');
    
    // Check DeepSpeech
    try {
      require('deepspeech');
      available.push('deepspeech');
    } catch (error) {
      console.log('DeepSpeech not available');
    }
    
    // Check OpenAI
    if (process.env.OPENAI_API_KEY) {
      available.push('whisper');
    }
    
    return available;
  }

  /**
   * Set preferred transcription method
   */
  setMethod(method) {
    if (this.methods.includes(method)) {
      this.currentMethod = method;
      console.log(`🎯 Transcription method set to: ${method}`);
    } else {
      throw new Error(`Invalid transcription method: ${method}`);
    }
  }
}

// Export singleton instance
module.exports = new TranscriptionService();
