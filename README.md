# 🎤 Voice-to-Post

A mobile-first app that converts your voice into polished social media posts while maintaining your authentic voice and style.

## ✨ Features

- **🎤 Voice Recording**: Shazam-inspired interface with real-time feedback
- **📝 Smart Transcription**: Web Speech API with backend fallbacks
- **🎭 Emotion Analysis**: Detects tone from audio and text sentiment
- **🤖 AI Post Generation**: Uses Ollama (free, local AI) to rewrite your words
- **📱 Mobile-First**: PWA that works like a native app
- **💰 Completely Free**: No API costs after setup

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Modern browser (Chrome, Safari, Edge)
- Microphone access

### Installation

1. **Clone and setup**:
   ```bash
   git clone <your-repo>
   cd voice-to-post
   npm install
   ```

2. **Setup backend**:
   ```bash
   cd backend
   npm install
   ```

3. **Configure environment** (optional):
   ```bash
   # Edit backend/.env with your API keys
   # For now, the app works without any API keys!
   ```

4. **Start development servers**:
   ```bash
   # Terminal 1: Backend
   cd backend
   npm run dev

   # Terminal 2: Frontend
   cd ..
   npm run dev
   ```

5. **Open your browser**:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3001

## 🛠 Tech Stack

### Frontend
- **Vite + React**: Fast development and modern React
- **Web Speech API**: Free browser-based speech recognition
- **PWA**: Installable mobile app experience

### Backend
- **Node.js + Express**: Lightweight server
- **Ollama + Llama 3.1**: Free, local AI for post generation
- **Supabase**: Free PostgreSQL database
- **VADER**: Free sentiment analysis

### Deployment
- **Vercel**: Frontend hosting
- **Railway**: Backend hosting
- **Supabase**: Database hosting

## 🎯 How It Works

1. **Record**: Hold the button and speak naturally
2. **Transcribe**: Web Speech API converts speech to text
3. **Analyze**: Emotion detection from audio + text
4. **Generate**: AI rewrites using your words, in your style
5. **Share**: One-tap copy or share to LinkedIn/X

## 🔧 Configuration

### Environment Variables

Create `backend/.env`:

```env
PORT=3001
NODE_ENV=development

# Optional: Supabase (for post history)
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_key

# Optional: OpenAI (fallback)
OPENAI_API_KEY=your_openai_key

# Ollama (local AI)
OLLAMA_BASE_URL=http://localhost:11434
```

### Ollama Setup (Optional)

For local AI processing:

```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull Llama model
ollama pull llama3.1

# Start Ollama
ollama serve
```

## 📱 Mobile Usage

1. Open the app in your mobile browser
2. Add to home screen (PWA)
3. Grant microphone permissions
4. Hold the record button and speak
5. Release to process and get your post

## 🎨 Customization

### Styling
- Edit `src/App.css` for global styles
- Component styles in `src/components/*.css`
- Mobile-first responsive design

### AI Prompts
- Modify prompts in `backend/services/postGenerationService.js`
- Adjust emotion detection in `backend/services/emotionService.js`

## 🚀 Deployment

### Frontend (Vercel)
```bash
npm run build
vercel --prod
```

### Backend (Railway)
```bash
cd backend
railway login
railway deploy
```

### Database (Supabase)
1. Create Supabase project
2. Run SQL migrations (see `backend/services/supabaseService.js`)
3. Update environment variables

## 🧪 Testing

```bash
# Frontend tests
npm test

# Backend tests
cd backend
npm test
```

## 📊 Performance

- **Transcription**: < 1 second (Web Speech API)
- **AI Generation**: 2-5 seconds (Ollama local)
- **Total Processing**: < 10 seconds
- **Bundle Size**: < 500KB
- **Cost**: $0 per post (after setup)

## 🔒 Privacy

- Audio processed locally when possible
- No data stored without permission
- GDPR/CCPA compliant
- Open source and transparent

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## 📄 License

MIT License - see LICENSE file

## 🆘 Support

- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Email**: support@voice-to-post.com

## 🎉 Acknowledgments

- **Ollama**: Free local AI models
- **Supabase**: Open source backend
- **Vite**: Lightning fast build tool
- **React**: Component library

---

**Built with ❤️ for creators and professionals**

*Make posting effortless and authentic*