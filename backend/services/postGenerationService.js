/**
 * Post Generation Service
 * 
 * This service uses AI to rewrite user's transcribed text into polished social media posts
 * while maintaining their authentic voice and style. We use Ollama with Llama 3.1 for
 * local, free AI processing.
 * 
 * Key features:
 * 1. Voice preservation - uses user's actual words
 * 2. Style analysis - maintains user's writing patterns
 * 3. Platform optimization - formats for LinkedIn/X
 * 4. Emotion-aware rewriting - adjusts tone based on emotion analysis
 */

const axios = require('axios');

class PostGenerationService {
  constructor() {
    this.ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = 'llama3.1'; // Free, powerful local model
    this.maxRetries = 3;
    this.retryDelay = 1000; // 1 second
  }

  /**
   * Main post generation method
   * @param {string} originalText - User's transcribed text
   * @param {Object} emotionData - Emotion analysis results
   * @returns {Promise<string>} - Generated polished post
   */
  async generatePost(originalText, emotionData) {
    console.log('🤖 Starting post generation...');
    console.log('📝 Original text:', originalText);
    console.log('🎭 Emotion data:', emotionData);

    try {
      // Validate input
      if (!originalText || originalText.trim().length === 0) {
        throw new Error('No text provided for post generation');
      }

      // Check if Ollama is available
      await this.checkOllamaAvailability();

      // Generate the post
      const generatedPost = await this.generateWithOllama(originalText, emotionData);
      
      // Post-process the result
      const polishedPost = this.postProcessPost(generatedPost, emotionData);
      
      console.log('✅ Post generation complete:', polishedPost);
      return polishedPost;

    } catch (error) {
      console.error('❌ Post generation failed:', error);
      
      // Fallback to simple formatting if AI fails
      return this.createFallbackPost(originalText, emotionData);
    }
  }

  /**
   * Check if Ollama is available and running
   */
  async checkOllamaAvailability() {
    try {
      const response = await axios.get(`${this.ollamaBaseUrl}/api/tags`, {
        timeout: 5000
      });
      
      console.log('✅ Ollama is available');
      
      // Check if our model is available
      const models = response.data.models || [];
      const hasModel = models.some(model => model.name.includes(this.model));
      
      if (!hasModel) {
        console.log(`⚠️ Model ${this.model} not found, attempting to pull...`);
        await this.pullModel();
      }
      
    } catch (error) {
      console.error('❌ Ollama not available:', error.message);
      throw new Error('Ollama is not running. Please start Ollama and ensure the model is available.');
    }
  }

  /**
   * Pull the required model if not available
   */
  async pullModel() {
    try {
      console.log(`🔄 Pulling model ${this.model}...`);
      
      const response = await axios.post(`${this.ollamaBaseUrl}/api/pull`, {
        name: this.model,
        stream: false
      });
      
      console.log('✅ Model pulled successfully');
      
    } catch (error) {
      console.error('❌ Failed to pull model:', error.message);
      throw new Error(`Failed to pull model ${this.model}`);
    }
  }

  /**
   * Generate post using Ollama
   * @param {string} originalText - Original transcribed text
   * @param {Object} emotionData - Emotion analysis
   * @returns {Promise<string>} - Generated post
   */
  async generateWithOllama(originalText, emotionData) {
    const prompt = this.buildPrompt(originalText, emotionData);
    
    console.log('📝 Generated prompt:', prompt);

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        console.log(`🔄 Attempt ${attempt} of ${this.maxRetries}`);
        
        const response = await axios.post(`${this.ollamaBaseUrl}/api/generate`, {
          model: this.model,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7, // Balance creativity and consistency
            top_p: 0.9,
            max_tokens: 500
          }
        }, {
          timeout: 30000 // 30 second timeout
        });

        const generatedText = response.data.response;
        
        if (generatedText && generatedText.trim().length > 0) {
          return generatedText.trim();
        } else {
          throw new Error('Empty response from Ollama');
        }

      } catch (error) {
        console.warn(`⚠️ Attempt ${attempt} failed:`, error.message);
        
        if (attempt === this.maxRetries) {
          throw error;
        }
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * attempt));
      }
    }
  }

  /**
   * Build the prompt for Ollama
   * @param {string} originalText - Original text
   * @param {Object} emotionData - Emotion analysis
   * @returns {string} - Formatted prompt
   */
  buildPrompt(originalText, emotionData) {
    const emotion = emotionData.primary || 'neutral';
    const confidence = emotionData.confidence || 0.5;
    
    // Get emotion-specific instructions
    const emotionInstructions = this.getEmotionInstructions(emotion);
    
    return `You are an expert social media content creator. Your task is to rewrite the user's spoken words into a polished, engaging social media post while maintaining their authentic voice and style.

IMPORTANT RULES:
1. Use ONLY the words and ideas from the original text - do not add new information
2. Maintain the user's natural speaking style and vocabulary
3. Structure the content for maximum engagement
4. Keep it authentic and human-sounding
5. Do not make it sound AI-generated

ORIGINAL TEXT: "${originalText}"

EMOTION ANALYSIS:
- Primary emotion: ${emotion}
- Confidence: ${confidence}
- Instructions: ${emotionInstructions.join(', ')}

REQUIREMENTS:
- Make it engaging and shareable
- Use the user's actual words and phrases
- Structure it with a hook, body, and call-to-action if appropriate
- Keep it conversational and authentic
- Optimize for LinkedIn and X platforms
- Length: 100-300 characters for X, 500-1300 for LinkedIn

Generate a polished post that sounds exactly like the user but is structured for social media:`;
  }

  /**
   * Get emotion-specific instructions
   * @param {string} emotion - Detected emotion
   * @returns {Array} - Array of instructions
   */
  getEmotionInstructions(emotion) {
    const instructions = {
      'positive': [
        'Maintain the upbeat tone',
        'Use positive language',
        'Include enthusiasm naturally'
      ],
      'negative': [
        'Reframe constructively if possible',
        'Maintain authenticity',
        'Focus on solutions or insights'
      ],
      'neutral': [
        'Keep professional tone',
        'Focus on facts and insights',
        'Maintain credibility'
      ],
      'excited': [
        'Preserve the energy',
        'Use dynamic language',
        'Include call-to-action'
      ],
      'calm': [
        'Maintain thoughtful tone',
        'Focus on reflection',
        'Keep it measured'
      ],
      'angry': [
        'Reframe constructively',
        'Focus on solutions',
        'Maintain professionalism'
      ],
      'sad': [
        'Show empathy',
        'Focus on growth or learning',
        'Maintain authenticity'
      ]
    };

    return instructions[emotion] || [
      'Maintain authenticity',
      'Use clear language',
      'Focus on value'
    ];
  }

  /**
   * Post-process the generated post
   * @param {string} generatedPost - Raw generated post
   * @param {Object} emotionData - Emotion analysis
   * @returns {string} - Polished post
   */
  postProcessPost(generatedPost, emotionData) {
    // Clean up the generated text
    let processedPost = generatedPost
      .replace(/^["']|["']$/g, '') // Remove surrounding quotes
      .replace(/\n+/g, ' ') // Replace newlines with spaces
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();

    // Ensure it starts with a capital letter
    if (processedPost.length > 0) {
      processedPost = processedPost.charAt(0).toUpperCase() + processedPost.slice(1);
    }

    // Add appropriate punctuation if missing
    if (processedPost.length > 0 && !/[.!?]$/.test(processedPost)) {
      processedPost += '.';
    }

    // Truncate if too long (with some buffer)
    const maxLength = 1200; // LinkedIn limit with buffer
    if (processedPost.length > maxLength) {
      processedPost = processedPost.substring(0, maxLength - 3) + '...';
    }

    return processedPost;
  }

  /**
   * Create a fallback post if AI generation fails
   * @param {string} originalText - Original text
   * @param {Object} emotionData - Emotion analysis
   * @returns {string} - Fallback post
   */
  createFallbackPost(originalText, emotionData) {
    console.log('🔄 Creating fallback post...');
    
    // Simple formatting and cleanup
    let fallbackPost = originalText
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();

    // Capitalize first letter
    if (fallbackPost.length > 0) {
      fallbackPost = fallbackPost.charAt(0).toUpperCase() + fallbackPost.slice(1);
    }

    // Add punctuation if missing
    if (fallbackPost.length > 0 && !/[.!?]$/.test(fallbackPost)) {
      fallbackPost += '.';
    }

    // Truncate if too long
    const maxLength = 1200;
    if (fallbackPost.length > maxLength) {
      fallbackPost = fallbackPost.substring(0, maxLength - 3) + '...';
    }

    console.log('✅ Fallback post created:', fallbackPost);
    return fallbackPost;
  }

  /**
   * Generate multiple post variations
   * @param {string} originalText - Original text
   * @param {Object} emotionData - Emotion analysis
   * @returns {Promise<Array>} - Array of post variations
   */
  async generateVariations(originalText, emotionData) {
    const variations = [];
    
    try {
      // Generate different styles
      const styles = ['professional', 'casual', 'engaging'];
      
      for (const style of styles) {
        const variation = await this.generateWithStyle(originalText, emotionData, style);
        variations.push({
          style,
          content: variation,
          length: variation.length
        });
      }
      
    } catch (error) {
      console.error('❌ Failed to generate variations:', error);
      // Return single fallback post
      variations.push({
        style: 'default',
        content: this.createFallbackPost(originalText, emotionData),
        length: originalText.length
      });
    }
    
    return variations;
  }

  /**
   * Generate post with specific style
   * @param {string} originalText - Original text
   * @param {Object} emotionData - Emotion analysis
   * @param {string} style - Style to use
   * @returns {Promise<string>} - Styled post
   */
  async generateWithStyle(originalText, emotionData, style) {
    const styleInstructions = {
      'professional': 'Use a professional, business-appropriate tone',
      'casual': 'Use a casual, conversational tone',
      'engaging': 'Use an engaging, attention-grabbing tone'
    };

    const prompt = this.buildPrompt(originalText, emotionData) + 
      `\n\nSTYLE: ${styleInstructions[style] || 'Use a natural, authentic tone'}`;

    try {
      const response = await axios.post(`${this.ollamaBaseUrl}/api/generate`, {
        model: this.model,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 500
        }
      });

      return this.postProcessPost(response.data.response, emotionData);
      
    } catch (error) {
      console.error(`❌ Failed to generate ${style} variation:`, error);
      return this.createFallbackPost(originalText, emotionData);
    }
  }
}

// Export singleton instance
module.exports = new PostGenerationService();
