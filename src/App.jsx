/**
 * Voice-to-Post App - Main Component
 * 
 * This is the main React component that orchestrates the entire voice-to-post flow:
 * 1. Voice recording with visual feedback
 * 2. Real-time transcription
 * 3. Emotion analysis
 * 4. AI post generation
 * 5. Copy/share functionality
 * 
 * Key features:
 * - Mobile-first responsive design
 * - Shazam-inspired recording interface
 * - Real-time feedback and animations
 * - Error handling and fallbacks
 */

import React, { useState, useEffect } from 'react';
import './App.css';
import VoiceRecorder from './components/VoiceRecorder';
import PostDisplay from './components/PostDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';

function App() {
  // State management
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [generatedPost, setGeneratedPost] = useState('');
  const [emotionData, setEmotionData] = useState(null);
  const [error, setError] = useState(null);
  const [postHistory, setPostHistory] = useState([]);

  // Check if Web Speech API is available
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Speech recognition is not supported in this browser. Please use Chrome, Safari, or Edge.');
    }
  }, []);

  /**
   * Handle voice recording start
   */
  const handleRecordingStart = () => {
    console.log('🎤 Starting voice recording...');
    setIsRecording(true);
    setError(null);
    setTranscription('');
    setGeneratedPost('');
    setEmotionData(null);
  };

  /**
   * Handle voice recording stop
   */
  const handleRecordingStop = async (audioBlob) => {
    console.log('🛑 Stopping voice recording...');
    setIsRecording(false);
    setIsProcessing(true);

    try {
      // Process the audio through our backend
      await processAudio(audioBlob);
    } catch (err) {
      console.error('❌ Error processing audio:', err);
      setError(err.message || 'Failed to process audio. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Process audio through backend API
   * @param {Blob} audioBlob - Recorded audio blob
   */
  const processAudio = async (audioBlob) => {
    try {
      console.log('🔄 Processing audio through backend...');
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      // Send to backend
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/voice-to-post`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        console.log('✅ Audio processed successfully:', result.data);
        
        // Update state with results
        setTranscription(result.data.originalText);
        setGeneratedPost(result.data.generatedPost);
        setEmotionData(result.data.emotionData);
        
        // Add to post history
        setPostHistory(prev => [result.data, ...prev.slice(0, 9)]); // Keep last 10 posts
      } else {
        throw new Error(result.error || 'Failed to process audio');
      }

    } catch (err) {
      console.error('❌ Error in processAudio:', err);
      throw err;
    }
  };

  /**
   * Handle copy to clipboard
   */
  const handleCopyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      console.log('📋 Text copied to clipboard');
      
      // Show success feedback (you could add a toast notification here)
      alert('Post copied to clipboard!');
    } catch (err) {
      console.error('❌ Failed to copy to clipboard:', err);
      setError('Failed to copy to clipboard. Please try again.');
    }
  };

  /**
   * Handle share to social media
   */
  const handleShare = (platform, text) => {
    try {
      let shareUrl = '';
      
      switch (platform) {
        case 'linkedin':
          shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(text)}`;
          break;
        case 'twitter':
          shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
          break;
        default:
          throw new Error(`Unsupported platform: ${platform}`);
      }
      
      // Open in new window
      window.open(shareUrl, '_blank', 'width=600,height=400');
      console.log(`📤 Shared to ${platform}`);
      
    } catch (err) {
      console.error('❌ Failed to share:', err);
      setError(`Failed to share to ${platform}. Please try again.`);
    }
  };

  /**
   * Clear all data and start fresh
   */
  const handleClear = () => {
    setTranscription('');
    setGeneratedPost('');
    setEmotionData(null);
    setError(null);
  };

  /**
   * Retry processing with the same transcription
   */
  const handleRetry = async () => {
    if (!transcription) return;
    
    setIsProcessing(true);
    setError(null);
    
    try {
      // Simulate processing with existing transcription
      // In a real app, you might want to re-run the AI generation
      console.log('🔄 Retrying post generation...');
      
      // For now, just show a message
      setTimeout(() => {
        setIsProcessing(false);
        alert('Retry functionality would regenerate the post with different parameters.');
      }, 1000);
      
    } catch (err) {
      console.error('❌ Error in retry:', err);
      setError('Failed to retry. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <h1>🎤 Voice-to-Post</h1>
        <p>Speak your thoughts, get polished posts</p>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {/* Voice Recorder Component */}
        <VoiceRecorder
          isRecording={isRecording}
          onRecordingStart={handleRecordingStart}
          onRecordingStop={handleRecordingStop}
          disabled={isProcessing}
        />

        {/* Loading Spinner */}
        {isProcessing && (
          <LoadingSpinner 
            message="Processing your voice..."
            submessage="Transcribing, analyzing emotion, and generating your post"
          />
        )}

        {/* Error Message */}
        {error && (
          <ErrorMessage 
            message={error}
            onRetry={handleRetry}
            onClear={handleClear}
          />
        )}

        {/* Post Display */}
        {(transcription || generatedPost) && !isProcessing && (
          <PostDisplay
            transcription={transcription}
            generatedPost={generatedPost}
            emotionData={emotionData}
            onCopy={handleCopyToClipboard}
            onShare={handleShare}
            onClear={handleClear}
            onRetry={handleRetry}
          />
        )}

        {/* Post History */}
        {postHistory.length > 0 && (
          <div className="post-history">
            <h3>Recent Posts</h3>
            <div className="history-list">
              {postHistory.slice(0, 3).map((post, index) => (
                <div key={index} className="history-item">
                  <p className="history-text">{post.generatedPost}</p>
                  <div className="history-actions">
                    <button 
                      onClick={() => handleCopyToClipboard(post.generatedPost)}
                      className="btn-secondary"
                    >
                      Copy
                    </button>
                    <button 
                      onClick={() => handleShare('linkedin', post.generatedPost)}
                      className="btn-secondary"
                    >
                      Share
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>Built with ❤️ for creators and professionals</p>
        <div className="footer-links">
          <a href="#about">About</a>
          <a href="#privacy">Privacy</a>
          <a href="#support">Support</a>
        </div>
      </footer>
    </div>
  );
}

export default App;