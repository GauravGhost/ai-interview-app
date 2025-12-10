# AI Interview Practice App

An AI-powered interview practice application that helps you prepare for job interviews. Record your responses, get them transcribed, and receive detailed AI feedback on your answers.

## Features

- 🎤 **Audio Recording**: Record your interview responses directly in the browser
- 🤖 **AI-Generated Questions**: Get relevant interview questions based on role and difficulty
- 📝 **Speech-to-Text**: Automatic transcription of your responses using OpenAI Whisper
- 💡 **AI Feedback**: Receive detailed, constructive feedback on your answers
- 🎯 **Role-Specific**: Customize questions for different job roles
- 📊 **Difficulty Levels**: Choose from Easy, Medium, or Hard difficulty levels
- 🔌 **Multiple AI Providers**: Support for OpenAI, local models (Ollama), and custom providers

## Tech Stack

- **Frontend**: Next.js 16, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **AI**: Configurable - OpenAI GPT (default), Ollama (local), or custom providers
- **Audio**: Web Audio API (MediaRecorder)

## AI Provider Options

This application supports multiple AI providers to suit your needs:

### 1. OpenAI (Default) ✅
- **Pros**: High quality responses, fast, reliable
- **Cons**: Requires API key, costs money per usage
- **Best for**: Production use, best quality results
- **Supports**: Question generation, feedback, audio transcription

### 2. Ollama (Local Models) 🏠
- **Pros**: Free, private, no API key needed, runs offline
- **Cons**: Requires local installation, slower than cloud, lower quality
- **Best for**: Development, learning, privacy-focused users
- **Supports**: Question generation, feedback
- **Note**: Audio transcription not available (OpenAI Whisper only)

### 3. Custom OpenAI-Compatible API 🔧
- **Pros**: Use alternative providers (Azure OpenAI, Together AI, etc.)
- **Cons**: Varies by provider
- **Best for**: Enterprise deployments, specific provider requirements

## Getting Started

### Prerequisites

- Node.js 18+ installed
- **Choose one**:
  - OpenAI API key (get one at https://platform.openai.com/api-keys) - **Recommended**
  - Ollama installed locally (get from https://ollama.ai) - **Free option**
  - Custom OpenAI-compatible API endpoint

### Installation

1. Clone the repository:
```bash
git clone https://github.com/GauravGhost/ai-interview-app.git
cd ai-interview-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Then edit `.env` and configure your AI provider:

**Option A: OpenAI (Recommended for best quality)**
```bash
AI_PROVIDER=openai
OPENAI_API_KEY=your_actual_api_key_here
```

**Option B: Ollama (Free, runs locally)**
```bash
# First, install and run Ollama: https://ollama.ai
# Then pull a model: ollama pull llama2
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434/v1
OLLAMA_MODEL=llama2
```

**Option C: Custom Provider**
```bash
AI_PROVIDER=custom
CUSTOM_API_KEY=your_api_key
CUSTOM_BASE_URL=https://your-endpoint.com/v1
CUSTOM_MODEL=your-model-name
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Enter Your Role**: Specify the position you're interviewing for (e.g., "Software Engineer", "Product Manager")
2. **Select Difficulty**: Choose Easy, Medium, or Hard based on your experience level
3. **Start Interview**: Begin the interview session
4. **Record Response**: Click "Start Recording" and answer the question out loud
5. **Submit**: Stop recording and submit your response
6. **Get Feedback**: Receive AI-powered feedback on your answer
7. **Continue**: Move to the next question or end the interview

## Project Structure

```
ai-interview-app/
├── app/
│   ├── api/
│   │   └── interview/
│   │       ├── question/route.ts    # Generate questions
│   │       ├── transcribe/route.ts  # Transcribe audio
│   │       └── feedback/route.ts    # Generate feedback
│   ├── interview/
│   │   └── page.tsx                 # Interview session page
│   ├── layout.tsx                   # Root layout
│   ├── page.tsx                     # Home page
│   └── globals.css                  # Global styles
├── lib/
│   └── openai.ts                    # OpenAI client utility
├── components/                      # React components (future)
├── .env.example                     # Environment variables template
├── next.config.js                   # Next.js configuration
├── tailwind.config.ts               # Tailwind CSS configuration
├── tsconfig.json                    # TypeScript configuration
└── package.json                     # Dependencies
```

## API Routes

### POST /api/interview/question
Generate an interview question based on role and difficulty.

**Request Body:**
```json
{
  "role": "Software Engineer",
  "difficulty": "medium",
  "questionNumber": 1
}
```

### POST /api/interview/transcribe
Transcribe audio file to text.

**Request:** FormData with audio file

### POST /api/interview/feedback
Get AI feedback on an interview response.

**Request Body:**
```json
{
  "question": "Tell me about yourself",
  "answer": "I am a software engineer...",
  "role": "Software Engineer",
  "difficulty": "medium"
}
```

## Cost Estimates & Performance

### OpenAI Pricing (as of 2024)

Per interview session (1 question + transcription + feedback):

| Component | Model | Cost per Request | Tokens Used |
|-----------|-------|------------------|-------------|
| Question Generation | GPT-3.5-Turbo | ~$0.0002 | ~100-200 |
| Audio Transcription | Whisper | ~$0.006 | Per minute |
| Feedback Generation | GPT-3.5-Turbo | ~$0.0008 | ~400-800 |
| **Total per Q&A** | | **~$0.007-0.01** | ~2 min audio |

**Estimated costs:**
- 10 practice questions: ~$0.07-0.10
- 100 practice questions: ~$0.70-1.00
- Monthly (50 questions): ~$0.35-0.50

*Note: Prices based on GPT-3.5-Turbo. GPT-4 costs 10-20x more but provides better quality.*

### Performance Comparison

| Provider | Speed | Quality | Cost | Privacy |
|----------|-------|---------|------|---------|
| **OpenAI GPT-3.5** | ⚡⚡⚡ Fast (1-2s) | ⭐⭐⭐⭐⭐ Excellent | 💰 Low | ☁️ Cloud |
| **OpenAI GPT-4** | ⚡⚡ Medium (3-5s) | ⭐⭐⭐⭐⭐ Best | 💰💰💰 High | ☁️ Cloud |
| **Ollama (Llama 2)** | ⚡ Slow (5-15s) | ⭐⭐⭐ Good | 🆓 Free | 🏠 Local |
| **Ollama (Llama 3)** | ⚡ Slow (5-15s) | ⭐⭐⭐⭐ Very Good | 🆓 Free | 🏠 Local |

**Ollama Performance Notes:**
- Speed depends on your hardware (CPU/GPU)
- Requires 4-8GB RAM for Llama 2, 8-16GB for larger models
- First request is slower (model loading)
- Subsequent requests are faster (model cached)

### Recommendations

1. **For best experience**: Use OpenAI GPT-3.5-Turbo (default)
   - Fast, high quality, affordable (~$0.01 per session)
   
2. **For learning/development**: Use Ollama with Llama 2
   - Free, private, good enough for practice
   
3. **For production at scale**: Consider GPT-4 or fine-tuned models
   - Better feedback quality, worth the extra cost

## Environment Variables

See `.env.example` for all available configuration options:

### OpenAI Provider
- `AI_PROVIDER=openai` (default)
- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `OPENAI_MODEL`: Model to use (optional, default: gpt-3.5-turbo)

### Ollama Provider  
- `AI_PROVIDER=ollama`
- `OLLAMA_BASE_URL`: Ollama API endpoint (default: http://localhost:11434/v1)
- `OLLAMA_MODEL`: Model name (default: llama2)

### Custom Provider
- `AI_PROVIDER=custom`
- `CUSTOM_API_KEY`: Your API key
- `CUSTOM_BASE_URL`: API endpoint
- `CUSTOM_MODEL`: Model name

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

ISC

## Setting Up Local Models with Ollama

Want to run completely free without API costs? Use Ollama for local AI:

### Installation

1. **Install Ollama**
   - Visit https://ollama.ai
   - Download and install for your OS (Mac, Linux, Windows)

2. **Pull a model**
   ```bash
   # Recommended: Llama 2 (7B) - Good balance of speed and quality
   ollama pull llama2
   
   # Alternative: Llama 3 (8B) - Better quality, slower
   ollama pull llama3
   
   # Alternative: Mistral (7B) - Fast and good
   ollama pull mistral
   ```

3. **Verify Ollama is running**
   ```bash
   curl http://localhost:11434/v1/models
   ```

4. **Configure the app**
   ```bash
   # In your .env file:
   AI_PROVIDER=ollama
   OLLAMA_MODEL=llama2
   ```

5. **Start the app**
   ```bash
   npm run dev
   ```

### Troubleshooting Ollama

**Problem**: "Failed to connect to Ollama"
- **Solution**: Make sure Ollama is running. On Mac/Linux: `ollama serve`

**Problem**: "Model not found"
- **Solution**: Pull the model first: `ollama pull llama2`

**Problem**: "Very slow responses"
- **Solution**: 
  - Try a smaller model: `ollama pull llama2` (7B)
  - Check your RAM (need 4-8GB available)
  - Consider using OpenAI instead for faster responses

**Problem**: "Audio transcription not working"
- **Solution**: Audio transcription requires OpenAI. You can either:
  - Switch to OpenAI for full features
  - Or type your responses instead of recording (future feature)

## FAQ

**Q: Can I use this without spending money?**  
A: Yes! Use Ollama with local models. It's completely free but slower and requires installation.

**Q: How much does OpenAI cost?**  
A: About $0.007-0.01 per interview question, or roughly $0.50 for a month of practice (50 questions).

**Q: Which is better, OpenAI or Ollama?**  
A: OpenAI gives better quality and is faster, but costs money. Ollama is free but slower and lower quality. For serious interview prep, OpenAI is recommended.

**Q: Can I use GPT-4?**  
A: Yes! Set `OPENAI_MODEL=gpt-4` in your .env. Note that GPT-4 costs 10-20x more than GPT-3.5.

**Q: Does this work offline?**  
A: With Ollama, yes (except audio transcription). With OpenAI, you need internet.

**Q: Is my interview data private?**  
A: With Ollama, everything runs locally on your machine. With OpenAI, data is sent to their API (see OpenAI's privacy policy).

## Acknowledgments

- OpenAI for GPT and Whisper APIs
- Ollama for making local LLMs accessible
- Next.js team for the excellent framework
- Vercel for hosting solutions
