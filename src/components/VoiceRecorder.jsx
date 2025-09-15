/**
 * VoiceRecorder Component
 * 
 * This component handles voice recording with a Shazam-inspired interface:
 * 1. Large circular record button with pulse animation
 * 2. Real-time audio level visualization
 * 3. Web Speech API integration for live transcription
 * 4. Visual feedback during recording
 * 5. Error handling and fallbacks
 * 
 * Key features:
 * - Touch and hold to record
 * - Visual waveform animation
 * - Real-time transcription display
 * - Audio level indicators
 * - Mobile-optimized interface
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import './VoiceRecorder.css';

const VoiceRecorder = ({ isRecording, onRecordingStart, onRecordingStop, disabled }) => {
  // State management
  const [audioLevel, setAudioLevel] = useState(0);
  const [isSupported, setIsSupported] = useState(true);
  const [transcription, setTranscription] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  // Refs for audio handling
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const recognitionRef = useRef(null);

  // Check for browser support
  useEffect(() => {
    const checkSupport = () => {
      const hasMediaRecorder = 'MediaRecorder' in window;
      const hasGetUserMedia = 'getUserMedia' in navigator.mediaDevices;
      const hasSpeechRecognition = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
      
      if (!hasMediaRecorder || !hasGetUserMedia) {
        setIsSupported(false);
        console.error('❌ MediaRecorder or getUserMedia not supported');
      }
      
      if (!hasSpeechRecognition) {
        console.warn('⚠️ Speech recognition not supported, will use backend transcription');
      }
    };

    checkSupport();
  }, []);

  /**
   * Initialize audio context and analyser for level detection
   */
  const initializeAudioContext = useCallback(async (stream) => {
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      
      analyserRef.current.fftSize = 256;
      analyserRef.current.smoothingTimeConstant = 0.8;
      
      source.connect(analyserRef.current);
      
      // Start audio level monitoring
      monitorAudioLevel();
      
    } catch (error) {
      console.error('❌ Failed to initialize audio context:', error);
    }
  }, []);

  /**
   * Monitor audio level for visual feedback
   */
  const monitorAudioLevel = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    
    const updateLevel = () => {
      if (!analyserRef.current || !isRecording) return;
      
      analyserRef.current.getByteFrequencyData(dataArray);
      
      // Calculate average audio level
      const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
      const normalizedLevel = Math.min(average / 128, 1); // Normalize to 0-1
      
      setAudioLevel(normalizedLevel);
      
      animationFrameRef.current = requestAnimationFrame(updateLevel);
    };
    
    updateLevel();
  }, [isRecording]);

  /**
   * Initialize speech recognition for live transcription
   */
  const initializeSpeechRecognition = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.log('📝 Speech recognition not available, will use backend transcription');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';
    recognitionRef.current.maxAlternatives = 1;

    recognitionRef.current.onstart = () => {
      console.log('🎤 Speech recognition started');
      setIsTranscribing(true);
    };

    recognitionRef.current.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscription(prev => prev + finalTranscript + interimTranscript);
    };

    recognitionRef.current.onerror = (event) => {
      console.error('❌ Speech recognition error:', event.error);
      setIsTranscribing(false);
    };

    recognitionRef.current.onend = () => {
      console.log('🛑 Speech recognition ended');
      setIsTranscribing(false);
    };
  }, []);

  /**
   * Start recording
   */
  const startRecording = useCallback(async () => {
    try {
      console.log('🎤 Starting recording...');
      
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });

      // Initialize audio context for level monitoring
      await initializeAudioContext(stream);

      // Initialize speech recognition
      initializeSpeechRecognition();

      // Set up MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        console.log('🛑 Recording stopped, processing audio...');
        
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        onRecordingStop(audioBlob);
        
        // Clean up
        stream.getTracks().forEach(track => track.stop());
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };

      // Start recording
      mediaRecorder.start(100); // Collect data every 100ms
      
      // Start speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }

      onRecordingStart();
      
    } catch (error) {
      console.error('❌ Failed to start recording:', error);
      alert('Failed to start recording. Please check your microphone permissions.');
    }
  }, [onRecordingStart, onRecordingStop, initializeAudioContext, initializeSpeechRecognition]);

  /**
   * Stop recording
   */
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      console.log('🛑 Stopping recording...');
      
      mediaRecorderRef.current.stop();
      
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    }
  }, [isRecording]);

  /**
   * Handle mouse/touch events
   */
  const handleMouseDown = (e) => {
    e.preventDefault();
    if (!disabled && !isRecording) {
      startRecording();
    }
  };

  const handleMouseUp = (e) => {
    e.preventDefault();
    if (isRecording) {
      stopRecording();
    }
  };

  const handleMouseLeave = (e) => {
    e.preventDefault();
    if (isRecording) {
      stopRecording();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  if (!isSupported) {
    return (
      <div className="voice-recorder error">
        <div className="error-message">
          <h3>❌ Browser Not Supported</h3>
          <p>Your browser doesn't support voice recording. Please use Chrome, Safari, or Edge.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="voice-recorder">
      {/* Recording Button */}
      <div className="recording-container">
        <button
          className={`record-button ${isRecording ? 'recording' : ''} ${disabled ? 'disabled' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleMouseDown}
          onTouchEnd={handleMouseUp}
          disabled={disabled}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        >
          <div className="button-inner">
            <div className="button-icon">
              {isRecording ? '⏹️' : '🎤'}
            </div>
          </div>
          
          {/* Audio Level Visualization */}
          {isRecording && (
            <div 
              className="audio-level"
              style={{ 
                transform: `scale(${1 + audioLevel * 0.5})`,
                opacity: 0.3 + audioLevel * 0.7
              }}
            />
          )}
          
          {/* Pulse Animation */}
          {isRecording && (
            <div className="pulse-ring" />
          )}
        </button>

        {/* Recording Status */}
        <div className="recording-status">
          {isRecording && (
            <div className="status-indicator">
              <div className="recording-dot" />
              <span>Recording...</span>
            </div>
          )}
          
          {isTranscribing && (
            <div className="transcription-status">
              <span>Transcribing...</span>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="instructions">
          {!isRecording ? (
            <p>Hold to record your thoughts</p>
          ) : (
            <p>Release to stop recording</p>
          )}
        </div>
      </div>

      {/* Live Transcription Display */}
      {transcription && (
        <div className="live-transcription">
          <h4>Live Transcription:</h4>
          <p className="transcription-text">{transcription}</p>
        </div>
      )}

      {/* Audio Level Meter */}
      {isRecording && (
        <div className="audio-meter">
          <div className="meter-bar">
            <div 
              className="meter-fill"
              style={{ width: `${audioLevel * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;
