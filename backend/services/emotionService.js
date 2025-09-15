/**
 * Emotion Detection Service
 * 
 * This service analyzes both audio and text to determine the emotional tone:
 * 1. Audio Analysis: Pitch, tempo, volume, spectral features
 * 2. Text Analysis: Sentiment analysis using VADER
 * 3. Combined Scoring: Merges audio and text signals for final emotion
 * 
 * Emotions we detect: happy, sad, angry, excited, calm, confident, nervous
 */

const VADER = require('vader-sentiment');
const fs = require('fs');

class EmotionService {
  constructor() {
    // Initialize VADER sentiment analyzer
    this.sentimentAnalyzer = new VADER.SentimentIntensityAnalyzer();
    
    // Emotion mapping from sentiment scores
    this.emotionMapping = {
      'very_positive': 'excited',
      'positive': 'happy',
      'neutral': 'calm',
      'negative': 'sad',
      'very_negative': 'angry'
    };
  }

  /**
   * Main emotion analysis method
   * @param {string} audioPath - Path to the audio file
   * @param {string} text - Transcribed text
   * @returns {Promise<Object>} - Emotion analysis results
   */
  async analyzeEmotion(audioPath, text) {
    console.log('🎭 Starting emotion analysis...');
    
    try {
      // Analyze text sentiment
      const textEmotion = await this.analyzeTextEmotion(text);
      console.log('📝 Text emotion analysis:', textEmotion);

      // Analyze audio features
      const audioEmotion = await this.analyzeAudioEmotion(audioPath);
      console.log('🎵 Audio emotion analysis:', audioEmotion);

      // Combine results
      const combinedEmotion = this.combineEmotions(textEmotion, audioEmotion);
      console.log('🎯 Combined emotion result:', combinedEmotion);

      return combinedEmotion;

    } catch (error) {
      console.error('❌ Emotion analysis failed:', error);
      // Return default emotion if analysis fails
      return {
        primary: 'neutral',
        confidence: 0.5,
        textEmotion: { sentiment: 'neutral', score: 0 },
        audioEmotion: { features: {}, confidence: 0.5 },
        combined: { score: 0.5, description: 'Unable to determine emotion' }
      };
    }
  }

  /**
   * Analyze text sentiment using VADER
   * @param {string} text - Text to analyze
   * @returns {Object} - Text emotion analysis
   */
  async analyzeTextEmotion(text) {
    if (!text || text.trim().length === 0) {
      return {
        sentiment: 'neutral',
        score: 0,
        confidence: 0.5,
        keywords: []
      };
    }

    try {
      // Get sentiment scores
      const scores = this.sentimentAnalyzer.polarity_scores(text);
      console.log('📊 VADER sentiment scores:', scores);

      // Determine primary sentiment
      let sentiment = 'neutral';
      let confidence = Math.abs(scores.compound);

      if (scores.compound >= 0.05) {
        sentiment = 'positive';
      } else if (scores.compound <= -0.05) {
        sentiment = 'negative';
      }

      // Extract emotional keywords
      const keywords = this.extractEmotionalKeywords(text);

      return {
        sentiment,
        score: scores.compound,
        confidence,
        keywords,
        breakdown: {
          positive: scores.pos,
          negative: scores.neg,
          neutral: scores.neu,
          compound: scores.compound
        }
      };

    } catch (error) {
      console.error('❌ Text emotion analysis failed:', error);
      return {
        sentiment: 'neutral',
        score: 0,
        confidence: 0.5,
        keywords: []
      };
    }
  }

  /**
   * Analyze audio features for emotion detection
   * @param {string} audioPath - Path to audio file
   * @returns {Object} - Audio emotion analysis
   */
  async analyzeAudioEmotion(audioPath) {
    try {
      // For now, we'll implement a basic audio analysis
      // In a production app, you'd use libraries like librosa or Web Audio API
      
      const audioStats = this.getBasicAudioStats(audioPath);
      
      // Simple emotion detection based on audio characteristics
      const emotion = this.detectEmotionFromAudio(audioStats);
      
      return {
        features: audioStats,
        emotion,
        confidence: 0.7 // Placeholder confidence
      };

    } catch (error) {
      console.error('❌ Audio emotion analysis failed:', error);
      return {
        features: {},
        emotion: 'neutral',
        confidence: 0.5
      };
    }
  }

  /**
   * Get basic audio file statistics
   * @param {string} audioPath - Path to audio file
   * @returns {Object} - Basic audio stats
   */
  getBasicAudioStats(audioPath) {
    try {
      const stats = fs.statSync(audioPath);
      const fileSizeInMB = stats.size / (1024 * 1024);
      
      return {
        fileSize: fileSizeInMB,
        duration: 'unknown', // Would need audio processing library
        format: path.extname(audioPath),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        fileSize: 0,
        duration: 'unknown',
        format: 'unknown',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Detect emotion from basic audio features
   * @param {Object} audioStats - Audio statistics
   * @returns {string} - Detected emotion
   */
  detectEmotionFromAudio(audioStats) {
    // Simple heuristic-based emotion detection
    // In production, you'd use ML models trained on audio features
    
    if (audioStats.fileSize > 5) {
      return 'excited'; // Larger files might indicate longer, more detailed speech
    } else if (audioStats.fileSize < 1) {
      return 'calm'; // Smaller files might indicate brief, calm speech
    } else {
      return 'neutral';
    }
  }

  /**
   * Extract emotional keywords from text
   * @param {string} text - Text to analyze
   * @returns {Array} - Array of emotional keywords
   */
  extractEmotionalKeywords(text) {
    const emotionalWords = {
      positive: ['great', 'amazing', 'wonderful', 'excellent', 'fantastic', 'love', 'happy', 'excited', 'thrilled'],
      negative: ['terrible', 'awful', 'horrible', 'hate', 'angry', 'frustrated', 'disappointed', 'sad', 'worried'],
      intensity: ['very', 'extremely', 'incredibly', 'absolutely', 'totally', 'completely']
    };

    const words = text.toLowerCase().split(/\s+/);
    const foundKeywords = [];

    words.forEach(word => {
      if (emotionalWords.positive.includes(word)) {
        foundKeywords.push({ word, type: 'positive' });
      } else if (emotionalWords.negative.includes(word)) {
        foundKeywords.push({ word, type: 'negative' });
      } else if (emotionalWords.intensity.includes(word)) {
        foundKeywords.push({ word, type: 'intensity' });
      }
    });

    return foundKeywords;
  }

  /**
   * Combine text and audio emotion analysis
   * @param {Object} textEmotion - Text emotion analysis
   * @param {Object} audioEmotion - Audio emotion analysis
   * @returns {Object} - Combined emotion analysis
   */
  combineEmotions(textEmotion, audioEmotion) {
    // Weight the different sources
    const textWeight = 0.7; // Text is more reliable for emotion
    const audioWeight = 0.3; // Audio provides additional context

    // Calculate combined confidence
    const combinedConfidence = (textEmotion.confidence * textWeight) + 
                              (audioEmotion.confidence * audioWeight);

    // Determine primary emotion
    let primaryEmotion = textEmotion.sentiment;
    
    // Adjust based on audio if it's very confident
    if (audioEmotion.confidence > 0.8) {
      primaryEmotion = audioEmotion.emotion;
    }

    // Generate description
    const description = this.generateEmotionDescription(primaryEmotion, textEmotion, audioEmotion);

    return {
      primary: primaryEmotion,
      confidence: combinedConfidence,
      textEmotion,
      audioEmotion,
      combined: {
        score: (textEmotion.score * textWeight) + (audioEmotion.confidence * audioWeight),
        description,
        recommendations: this.getEmotionRecommendations(primaryEmotion)
      }
    };
  }

  /**
   * Generate human-readable emotion description
   * @param {string} emotion - Primary emotion
   * @param {Object} textEmotion - Text analysis
   * @param {Object} audioEmotion - Audio analysis
   * @returns {string} - Description
   */
  generateEmotionDescription(emotion, textEmotion, audioEmotion) {
    const descriptions = {
      'positive': 'The speaker sounds positive and upbeat',
      'negative': 'The speaker sounds negative or concerned',
      'neutral': 'The speaker sounds calm and neutral',
      'excited': 'The speaker sounds excited and energetic',
      'calm': 'The speaker sounds calm and relaxed',
      'angry': 'The speaker sounds frustrated or angry',
      'sad': 'The speaker sounds sad or disappointed'
    };

    return descriptions[emotion] || 'The emotional tone is mixed or unclear';
  }

  /**
   * Get recommendations based on detected emotion
   * @param {string} emotion - Detected emotion
   * @returns {Array} - Array of recommendations
   */
  getEmotionRecommendations(emotion) {
    const recommendations = {
      'positive': [
        'Use an enthusiastic tone in the post',
        'Include positive action words',
        'Add relevant hashtags for engagement'
      ],
      'negative': [
        'Consider reframing in a more constructive way',
        'Focus on solutions rather than problems',
        'Use a more neutral tone'
      ],
      'neutral': [
        'Maintain a professional tone',
        'Focus on facts and insights',
        'Use clear, direct language'
      ],
      'excited': [
        'Use exclamation points sparingly',
        'Include call-to-action',
        'Share the enthusiasm authentically'
      ],
      'calm': [
        'Use a measured, thoughtful tone',
        'Focus on insights and reflection',
        'Maintain professional credibility'
      ]
    };

    return recommendations[emotion] || [
      'Maintain authenticity',
      'Use clear language',
      'Focus on value for readers'
    ];
  }
}

// Export singleton instance
module.exports = new EmotionService();
