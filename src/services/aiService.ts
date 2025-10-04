import { Question } from '../types';

// Mock AI service - in a real app, you'd integrate with OpenAI, Anthropic, etc.
export class AIService {
  private static questions: Question[] = [
    // Easy questions
    {
      id: '1',
      text: 'What is React and what are its main advantages?',
      difficulty: 'easy',
      timeLimit: 20,
    },
    {
      id: '2',
      text: 'Explain the difference between let, const, and var in JavaScript.',
      difficulty: 'easy',
      timeLimit: 20,
    },
    // Medium questions
    {
      id: '3',
      text: 'How would you implement state management in a large React application?',
      difficulty: 'medium',
      timeLimit: 60,
    },
    {
      id: '4',
      text: 'Describe the component lifecycle in React and when you would use useEffect.',
      difficulty: 'medium',
      timeLimit: 60,
    },
    // Hard questions
    {
      id: '5',
      text: 'Design a scalable architecture for a real-time chat application with 100k+ users.',
      difficulty: 'hard',
      timeLimit: 120,
    },
    {
      id: '6',
      text: 'Explain how you would optimize a React app that has performance issues with large lists.',
      difficulty: 'hard',
      timeLimit: 120,
    },
  ];

  static getQuestion(index: number): Question | null {
    return this.questions[index] || null;
  }

  static async evaluateAnswer(question: string, answer: string): Promise<number> {
    // Mock evaluation - in a real app, you'd use AI to evaluate
    const score = Math.floor(Math.random() * 40) + 60; // Random score between 60-100
    return score;
  }

  static async generateSummary(answers: Array<{ question: string; answer: string; score: number }>): Promise<string> {
    // Mock summary generation
    const avgScore = answers.reduce((sum, a) => sum + a.score, 0) / answers.length;
    return `Candidate showed ${avgScore > 80 ? 'strong' : avgScore > 60 ? 'moderate' : 'weak'} technical knowledge. 
    Average score: ${avgScore.toFixed(1)}/100. ${avgScore > 80 ? 'Recommended for next round.' : 'Needs improvement.'}`;
  }
}