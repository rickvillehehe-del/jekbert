import { useState } from 'react';

interface QuizProps {
  onComplete: (interests: string[]) => void;
}

const questions = [
  {
    id: 1,
    question: "What type of activities do you enjoy most?",
    options: ["Sports", "Arts & Crafts", "Technology", "Academic"]
  },
  {
    id: 2,
    question: "How do you prefer to spend your free time?",
    options: ["Physical activities", "Creative projects", "Reading & studying", "Gaming & coding"]
  },
  {
    id: 3,
    question: "What's your ideal club environment?",
    options: ["Competitive & energetic", "Relaxed & creative", "Intellectual & challenging", "Social & collaborative"]
  },
  {
    id: 4,
    question: "Which skill would you like to develop?",
    options: ["Athletic abilities", "Artistic talents", "Leadership & debate", "Technical skills"]
  },
  {
    id: 5,
    question: "What motivates you to join a club?",
    options: ["Fitness & competition", "Self-expression", "Learning new things", "Building projects"]
  },
  {
    id: 6,
    question: "What pace do you prefer for activities?",
    options: ["Fast-paced & dynamic", "Steady & focused", "Flexible & varied", "Structured & organized"]
  }
];

export function StudentQuiz({ onComplete }: QuizProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);

  const handleAnswer = (answer: string) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calculate interests based on answers
      const interests: string[] = [];
      const sportsCount = newAnswers.filter(a => 
        a.includes('Sport') || a.includes('Physical') || a.includes('Athletic') || a.includes('Fitness') || a.includes('Competitive')
      ).length;
      const artsCount = newAnswers.filter(a => 
        a.includes('Arts') || a.includes('Creative') || a.includes('Artistic') || a.includes('expression')
      ).length;
      const techCount = newAnswers.filter(a => 
        a.includes('Technology') || a.includes('Gaming') || a.includes('Technical') || a.includes('projects')
      ).length;
      const academicCount = newAnswers.filter(a => 
        a.includes('Academic') || a.includes('Reading') || a.includes('Intellectual') || a.includes('Leadership') || a.includes('debate')
      ).length;

      if (sportsCount >= 2) interests.push('Sports');
      if (artsCount >= 2) interests.push('Arts');
      if (techCount >= 2) interests.push('Technology');
      if (academicCount >= 2) interests.push('Academic');

      // If no clear interests, add all
      if (interests.length === 0) {
        interests.push('Sports', 'Arts', 'Technology', 'Academic');
      }

      onComplete(interests);
    }
  };

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-bold text-gray-800">Club Matching Quiz</h2>
            <span className="text-sm text-gray-600">Question {currentQuestion + 1} of {questions.length}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-6">{question.question}</h3>
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                className="w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all transform hover:scale-105"
              >
                <span className="text-gray-700 font-medium">{option}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
