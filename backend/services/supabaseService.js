/**
 * Supabase Service
 * 
 * This service handles all database operations using Supabase:
 * 1. User authentication and management
 * 2. Post storage and retrieval
 * 3. User preferences and settings
 * 4. Analytics and usage tracking
 * 
 * Supabase provides:
 * - PostgreSQL database
 * - Real-time subscriptions
 * - Row Level Security (RLS)
 * - Built-in authentication
 * - Free tier with generous limits
 */

const { createClient } = require('@supabase/supabase-js');

class SupabaseService {
  constructor() {
    this.supabaseUrl = process.env.SUPABASE_URL;
    this.supabaseKey = process.env.SUPABASE_ANON_KEY;
    
    if (!this.supabaseUrl || !this.supabaseKey || 
        this.supabaseUrl === 'your_supabase_url_here' || 
        this.supabaseKey === 'your_supabase_anon_key_here') {
      console.warn('⚠️ Supabase credentials not configured. Database features will be disabled.');
      this.client = null;
    } else {
      try {
        this.client = createClient(this.supabaseUrl, this.supabaseKey);
        console.log('✅ Supabase client initialized');
      } catch (error) {
        console.warn('⚠️ Failed to initialize Supabase client:', error.message);
        this.client = null;
      }
    }
  }

  /**
   * Check if Supabase is available
   * @returns {boolean} - True if available
   */
  isAvailable() {
    return this.client !== null;
  }

  /**
   * Save a post to the database
   * @param {Object} postData - Post data to save
   * @returns {Promise<Object>} - Saved post with ID
   */
  async savePost(postData) {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, skipping database save');
      return { id: 'local-' + Date.now(), ...postData };
    }

    try {
      console.log('💾 Saving post to Supabase...');
      
      const { data, error } = await this.client
        .from('posts')
        .insert([
          {
            original_text: postData.originalText,
            generated_post: postData.generatedPost,
            emotion_data: postData.emotionData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('❌ Error saving post:', error);
        throw error;
      }

      console.log('✅ Post saved successfully:', data.id);
      return data;

    } catch (error) {
      console.error('❌ Failed to save post:', error);
      // Return local data if database fails
      return { id: 'local-' + Date.now(), ...postData };
    }
  }

  /**
   * Get all posts for a user
   * @param {string} userId - User ID (optional for now)
   * @returns {Promise<Array>} - Array of posts
   */
  async getPosts(userId = null) {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, returning empty posts array');
      return [];
    }

    try {
      console.log('📖 Fetching posts from Supabase...');
      
      let query = this.client
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      // Add user filter if provided
      if (userId) {
        query = query.eq('user_id', userId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('❌ Error fetching posts:', error);
        throw error;
      }

      console.log(`✅ Fetched ${data.length} posts`);
      return data || [];

    } catch (error) {
      console.error('❌ Failed to fetch posts:', error);
      return [];
    }
  }

  /**
   * Get a specific post by ID
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} - Post data
   */
  async getPost(postId) {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, returning null');
      return null;
    }

    try {
      console.log(`📖 Fetching post ${postId} from Supabase...`);
      
      const { data, error } = await this.client
        .from('posts')
        .select('*')
        .eq('id', postId)
        .single();

      if (error) {
        console.error('❌ Error fetching post:', error);
        throw error;
      }

      console.log('✅ Post fetched successfully');
      return data;

    } catch (error) {
      console.error('❌ Failed to fetch post:', error);
      return null;
    }
  }

  /**
   * Update a post
   * @param {string} postId - Post ID
   * @param {Object} updates - Updates to apply
   * @returns {Promise<Object>} - Updated post
   */
  async updatePost(postId, updates) {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, cannot update post');
      return null;
    }

    try {
      console.log(`✏️ Updating post ${postId} in Supabase...`);
      
      const { data, error } = await this.client
        .from('posts')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', postId)
        .select()
        .single();

      if (error) {
        console.error('❌ Error updating post:', error);
        throw error;
      }

      console.log('✅ Post updated successfully');
      return data;

    } catch (error) {
      console.error('❌ Failed to update post:', error);
      return null;
    }
  }

  /**
   * Delete a post
   * @param {string} postId - Post ID
   * @returns {Promise<boolean>} - Success status
   */
  async deletePost(postId) {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, cannot delete post');
      return false;
    }

    try {
      console.log(`🗑️ Deleting post ${postId} from Supabase...`);
      
      const { error } = await this.client
        .from('posts')
        .delete()
        .eq('id', postId);

      if (error) {
        console.error('❌ Error deleting post:', error);
        throw error;
      }

      console.log('✅ Post deleted successfully');
      return true;

    } catch (error) {
      console.error('❌ Failed to delete post:', error);
      return false;
    }
  }

  /**
   * Get user statistics
   * @param {string} userId - User ID
   * @returns {Promise<Object>} - User statistics
   */
  async getUserStats(userId) {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, returning default stats');
      return {
        totalPosts: 0,
        thisWeek: 0,
        thisMonth: 0,
        averageLength: 0
      };
    }

    try {
      console.log(`📊 Fetching user stats for ${userId}...`);
      
      // Get total posts
      const { count: totalPosts } = await this.client
        .from('posts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // Get posts from this week
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const { count: thisWeek } = await this.client
        .from('posts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', weekAgo.toISOString());

      // Get posts from this month
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      
      const { count: thisMonth } = await this.client
        .from('posts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', monthAgo.toISOString());

      // Get average post length
      const { data: posts } = await this.client
        .from('posts')
        .select('generated_post')
        .eq('user_id', userId);

      const averageLength = posts && posts.length > 0 
        ? posts.reduce((sum, post) => sum + (post.generated_post?.length || 0), 0) / posts.length
        : 0;

      const stats = {
        totalPosts: totalPosts || 0,
        thisWeek: thisWeek || 0,
        thisMonth: thisMonth || 0,
        averageLength: Math.round(averageLength)
      };

      console.log('✅ User stats fetched:', stats);
      return stats;

    } catch (error) {
      console.error('❌ Failed to fetch user stats:', error);
      return {
        totalPosts: 0,
        thisWeek: 0,
        thisMonth: 0,
        averageLength: 0
      };
    }
  }

  /**
   * Save user preferences
   * @param {string} userId - User ID
   * @param {Object} preferences - User preferences
   * @returns {Promise<Object>} - Saved preferences
   */
  async saveUserPreferences(userId, preferences) {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, cannot save preferences');
      return preferences;
    }

    try {
      console.log(`⚙️ Saving preferences for user ${userId}...`);
      
      const { data, error } = await this.client
        .from('user_preferences')
        .upsert([
          {
            user_id: userId,
            preferences: preferences,
            updated_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('❌ Error saving preferences:', error);
        throw error;
      }

      console.log('✅ Preferences saved successfully');
      return data;

    } catch (error) {
      console.error('❌ Failed to save preferences:', error);
      return preferences;
    }
  }

  /**
   * Get user preferences
   * @param {string} userId - User ID
   * @returns {Promise<Object>} - User preferences
   */
  async getUserPreferences(userId) {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, returning default preferences');
      return {
        defaultPlatform: 'linkedin',
        autoCopy: true,
        emotionAnalysis: true,
        postVariations: 1
      };
    }

    try {
      console.log(`⚙️ Fetching preferences for user ${userId}...`);
      
      const { data, error } = await this.client
        .from('user_preferences')
        .select('preferences')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('❌ Error fetching preferences:', error);
        throw error;
      }

      const preferences = data?.preferences || {
        defaultPlatform: 'linkedin',
        autoCopy: true,
        emotionAnalysis: true,
        postVariations: 1
      };

      console.log('✅ Preferences fetched successfully');
      return preferences;

    } catch (error) {
      console.error('❌ Failed to fetch preferences:', error);
      return {
        defaultPlatform: 'linkedin',
        autoCopy: true,
        emotionAnalysis: true,
        postVariations: 1
      };
    }
  }

  /**
   * Initialize database tables (run once)
   * @returns {Promise<boolean>} - Success status
   */
  async initializeDatabase() {
    if (!this.isAvailable()) {
      console.log('📝 Supabase not available, cannot initialize database');
      return false;
    }

    try {
      console.log('🗄️ Initializing database tables...');
      
      // This would typically be done through Supabase dashboard or migrations
      // For now, we'll just log the required table structure
      
      const tableStructure = {
        posts: {
          id: 'uuid primary key default gen_random_uuid()',
          user_id: 'uuid references auth.users(id)',
          original_text: 'text not null',
          generated_post: 'text not null',
          emotion_data: 'jsonb',
          created_at: 'timestamp with time zone default now()',
          updated_at: 'timestamp with time zone default now()'
        },
        user_preferences: {
          id: 'uuid primary key default gen_random_uuid()',
          user_id: 'uuid references auth.users(id) unique',
          preferences: 'jsonb not null',
          created_at: 'timestamp with time zone default now()',
          updated_at: 'timestamp with time zone default now()'
        }
      };

      console.log('📋 Required table structure:', JSON.stringify(tableStructure, null, 2));
      console.log('✅ Database structure documented');
      
      return true;

    } catch (error) {
      console.error('❌ Failed to initialize database:', error);
      return false;
    }
  }
}

// Export singleton instance
module.exports = new SupabaseService();
