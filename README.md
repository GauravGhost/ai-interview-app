# AI Interview Practice App

An AI-powered interview practice application that helps you prepare for job interviews. Record your responses, get them transcribed, and receive detailed AI feedback on your answers.

## Features

- 🎤 **Audio Recording**: Record your interview responses directly in the browser
- 🤖 **AI-Generated Questions**: Get relevant interview questions based on role and difficulty
- 📝 **Speech-to-Text**: Automatic transcription of your responses using OpenAI Whisper
- 💡 **AI Feedback**: Receive detailed, constructive feedback on your answers
- 🎯 **Role-Specific**: Customize questions for different job roles
- 📊 **Difficulty Levels**: Choose from Easy, Medium, or Hard difficulty levels

## Tech Stack

- **Frontend**: Next.js 16, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **AI**: OpenAI GPT-3.5 (questions & feedback), Whisper (transcription)
- **Audio**: Web Audio API (MediaRecorder)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- OpenAI API key (get one at https://platform.openai.com/api-keys)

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

Then edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=your_actual_api_key_here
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

## Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key (required)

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

## Acknowledgments

- OpenAI for GPT and Whisper APIs
- Next.js team for the excellent framework
- Vercel for hosting solutions
