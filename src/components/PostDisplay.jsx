/**
 * PostDisplay Component
 * 
 * This component displays the results of voice-to-post processing:
 * 1. Original transcription
 * 2. Generated polished post
 * 3. Emotion analysis results
 * 4. Copy and share functionality
 * 5. Post variations and options
 * 
 * Key features:
 * - Clean, readable layout
 * - One-tap copy to clipboard
 * - Social media sharing
 * - Emotion visualization
 * - Post length indicators
 */

import React, { useState } from 'react';
import './PostDisplay.css';

const PostDisplay = ({ 
  transcription, 
  generatedPost, 
  emotionData, 
  onCopy, 
  onShare, 
  onClear, 
  onRetry 
}) => {
  const [copied, setCopied] = useState(false);
  const [showEmotionDetails, setShowEmotionDetails] = useState(false);

  /**
   * Handle copy to clipboard with feedback
   */
  const handleCopy = async (text) => {
    try {
      await onCopy(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('❌ Copy failed:', error);
    }
  };

  /**
   * Get emotion color based on emotion type
   */
  const getEmotionColor = (emotion) => {
    const colors = {
      'positive': '#4CAF50',
      'negative': '#F44336',
      'neutral': '#9E9E9E',
      'excited': '#FF9800',
      'calm': '#2196F3',
      'angry': '#E91E63',
      'sad': '#607D8B',
      'happy': '#4CAF50'
    };
    return colors[emotion] || '#9E9E9E';
  };

  /**
   * Get platform-specific character limits
   */
  const getCharacterLimits = () => {
    return {
      linkedin: 1300,
      twitter: 280,
      facebook: 63206
    };
  };

  /**
   * Check if post fits within platform limits
   */
  const checkPlatformFit = (text, platform) => {
    const limits = getCharacterLimits();
    const limit = limits[platform];
    return {
      fits: text.length <= limit,
      remaining: limit - text.length,
      percentage: (text.length / limit) * 100
    };
  };

  /**
   * Format emotion data for display
   */
  const formatEmotionData = (emotion) => {
    if (!emotion) return null;

    return {
      primary: emotion.primary || 'neutral',
      confidence: Math.round((emotion.confidence || 0) * 100),
      description: emotion.combined?.description || 'Emotion analysis not available',
      recommendations: emotion.combined?.recommendations || []
    };
  };

  const emotion = formatEmotionData(emotionData);
  const linkedinFit = checkPlatformFit(generatedPost, 'linkedin');
  const twitterFit = checkPlatformFit(generatedPost, 'twitter');

  return (
    <div className="post-display">
      {/* Header */}
      <div className="post-header">
        <h2>✨ Your Polished Post</h2>
        <div className="post-actions">
          <button 
            onClick={onRetry}
            className="btn-secondary"
            title="Regenerate post with different parameters"
          >
            🔄 Retry
          </button>
          <button 
            onClick={onClear}
            className="btn-secondary"
            title="Clear and start over"
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      {/* Generated Post */}
      <div className="post-content">
        <div className="post-text">
          <h3>Generated Post</h3>
          <div className="post-text-content">
            {generatedPost}
          </div>
          
          {/* Character Count */}
          <div className="character-count">
            <span className={`count ${linkedinFit.fits ? 'good' : 'warning'}`}>
              {generatedPost.length} characters
            </span>
            <div className="platform-indicators">
              <span className={`indicator ${linkedinFit.fits ? 'good' : 'warning'}`}>
                LinkedIn: {linkedinFit.remaining >= 0 ? `${linkedinFit.remaining} left` : `${Math.abs(linkedinFit.remaining)} over`}
              </span>
              <span className={`indicator ${twitterFit.fits ? 'good' : 'warning'}`}>
                X: {twitterFit.remaining >= 0 ? `${twitterFit.remaining} left` : `${Math.abs(twitterFit.remaining)} over`}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="post-actions-main">
          <button 
            onClick={() => handleCopy(generatedPost)}
            className={`btn-primary ${copied ? 'copied' : ''}`}
            disabled={copied}
          >
            {copied ? '✅ Copied!' : '📋 Copy Post'}
          </button>
          
          <div className="share-buttons">
            <button 
              onClick={() => onShare('linkedin', generatedPost)}
              className="btn-share linkedin"
              title="Share on LinkedIn"
            >
              💼 LinkedIn
            </button>
            <button 
              onClick={() => onShare('twitter', generatedPost)}
              className="btn-share twitter"
              title="Share on X (Twitter)"
            >
              🐦 X
            </button>
          </div>
        </div>
      </div>

      {/* Emotion Analysis */}
      {emotion && (
        <div className="emotion-analysis">
          <div className="emotion-header">
            <h3>🎭 Emotion Analysis</h3>
            <button 
              onClick={() => setShowEmotionDetails(!showEmotionDetails)}
              className="btn-toggle"
            >
              {showEmotionDetails ? '▼' : '▶'}
            </button>
          </div>
          
          <div className="emotion-summary">
            <div 
              className="emotion-badge"
              style={{ backgroundColor: getEmotionColor(emotion.primary) }}
            >
              {emotion.primary}
            </div>
            <span className="confidence">
              {emotion.confidence}% confidence
            </span>
          </div>
          
          <p className="emotion-description">
            {emotion.description}
          </p>
          
          {showEmotionDetails && (
            <div className="emotion-details">
              {emotion.recommendations.length > 0 && (
                <div className="recommendations">
                  <h4>💡 Recommendations:</h4>
                  <ul>
                    {emotion.recommendations.map((rec, index) => (
                      <li key={index}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Original Transcription */}
      {transcription && (
        <div className="original-transcription">
          <h3>📝 Original Transcription</h3>
          <div className="transcription-content">
            {transcription}
          </div>
          <button 
            onClick={() => handleCopy(transcription)}
            className="btn-secondary small"
          >
            📋 Copy Original
          </button>
        </div>
      )}

      {/* Post Statistics */}
      <div className="post-stats">
        <div className="stat">
          <span className="stat-label">Words:</span>
          <span className="stat-value">{generatedPost.split(' ').length}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Characters:</span>
          <span className="stat-value">{generatedPost.length}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Reading Time:</span>
          <span className="stat-value">{Math.ceil(generatedPost.split(' ').length / 200)} min</span>
        </div>
      </div>
    </div>
  );
};

export default PostDisplay;
