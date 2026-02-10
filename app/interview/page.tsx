'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function InterviewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [role, setRole] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcription, setTranscription] = useState('');
  const [feedback, setFeedback] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [questionNumber, setQuestionNumber] = useState(1);
  const [showFeedback, setShowFeedback] = useState(false);
  const [activeTab, setActiveTab] = useState<'feedback' | 'answer'>('feedback');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    const difficultyParam = searchParams.get('difficulty');
    
    if (roleParam && difficultyParam) {
      setRole(roleParam);
      setDifficulty(difficultyParam);
      generateQuestion(roleParam, difficultyParam, 1);
    } else {
      router.push('/');
    }
  }, [searchParams, router]);

  const generateQuestion = async (roleParam: string, difficultyParam: string, qNum: number) => {
    setLoading(true);
    setShowFeedback(false);
    setTranscription('');
    setFeedback('');
    setAiAnswer('');
    setAudioBlob(null);
    
    try {
      const response = await fetch('/api/interview/question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          role: roleParam, 
          difficulty: difficultyParam,
          questionNumber: qNum 
        }),
      });
      
      const data = await response.json();
      setQuestion(data.question);
    } catch (error) {
      console.error('Error generating question:', error);
      setQuestion('Error generating question. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Error accessing microphone. Please allow microphone access.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const submitResponse = async () => {
    if (!audioBlob) {
      alert('Please record your response first.');
      return;
    }

    setLoading(true);

    try {
      // Transcribe audio
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      
      const transcribeResponse = await fetch('/api/interview/transcribe', {
        method: 'POST',
        body: formData,
      });
      
      const transcribeData = await transcribeResponse.json();
      setTranscription(transcribeData.transcription);

      // Get feedback and AI answer in parallel
      const [feedbackResponse, answerResponse] = await Promise.all([
        fetch('/api/interview/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question,
            answer: transcribeData.transcription,
            role,
            difficulty,
          }),
        }),
        fetch('/api/interview/answer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question,
            role,
            difficulty,
          }),
        })
      ]);
      
      const [feedbackData, answerData] = await Promise.all([
        feedbackResponse.json(),
        answerResponse.json()
      ]);
      
      setFeedback(feedbackData.feedback);
      setAiAnswer(answerData.answer);
      setShowFeedback(true);
    } catch (error) {
      console.error('Error submitting response:', error);
      alert('Error processing your response. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const nextQuestion = () => {
    const nextQNum = questionNumber + 1;
    setQuestionNumber(nextQNum);
    generateQuestion(role, difficulty, nextQNum);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Interview Practice</h1>
              <p className="text-gray-600 dark:text-gray-300">
                {role} - {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Level
              </p>
            </div>
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              Exit Interview
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-6">
            <div className="mb-4">
              <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                Question {questionNumber}
              </span>
            </div>
            
            {loading && !question ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : (
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                  {question}
                </h2>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex gap-4">
                {!recording ? (
                  <button
                    onClick={startRecording}
                    disabled={loading || !question}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                  >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                    </svg>
                    Start Recording
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2 animate-pulse"
                  >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                    </svg>
                    Stop Recording
                  </button>
                )}
                
                <button
                  onClick={submitResponse}
                  disabled={!audioBlob || loading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                >
                  {loading ? 'Processing...' : 'Submit Response'}
                </button>
              </div>

              {audioBlob && !loading && (
                <div className="text-center text-sm text-green-600 dark:text-green-400">
                  ✓ Recording saved
                </div>
              )}
            </div>
          </div>

          {showFeedback && (
            <div className="space-y-6">
              {transcription && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    Your Response:
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {transcription}
                  </p>
                </div>
              )}

              {(feedback || aiAnswer) && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
                  {/* Tab Navigation */}
                  <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
                    <button
                      onClick={() => setActiveTab('feedback')}
                      className={`px-6 py-3 font-medium text-sm transition-colors duration-200 border-b-2 ${
                        activeTab === 'feedback'
                          ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                          : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                      }`}
                    >
                      AI Feedback
                    </button>
                    <button
                      onClick={() => setActiveTab('answer')}
                      className={`px-6 py-3 font-medium text-sm transition-colors duration-200 border-b-2 ${
                        activeTab === 'answer'
                          ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                          : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                      }`}
                    >
                      AI Answer
                    </button>
                  </div>

                  {/* Tab Content */}
                  <div className="min-h-[200px]">
                    {activeTab === 'feedback' && feedback && (
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                          AI Feedback on Your Response:
                        </h3>
                        <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                          {feedback}
                        </div>
                      </div>
                    )}
                    
                    {activeTab === 'answer' && aiAnswer && (
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                          Model Answer:
                        </h3>
                        <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                          {aiAnswer}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6 flex gap-4">
                    <button
                      onClick={nextQuestion}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                    >
                      Next Question
                    </button>
                    <button
                      onClick={() => router.push('/')}
                      className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold py-3 px-6 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition duration-200"
                    >
                      End Interview
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InterviewPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    }>
      <InterviewContent />
    </Suspense>
  );
}
