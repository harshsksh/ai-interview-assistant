import React, { useState, useEffect, useCallback } from 'react';
import { Card, Input, Button, Typography, Space, message, Spin } from 'antd';
import { SendOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { addAnswer, completeInterview } from '../store/slices/candidateSlice';
import { setCurrentQuestion, updateTimeRemaining } from '../store/slices/interviewSlice';
import { AIService } from '../services/aiService';
import { Candidate, Answer } from '../types';

const { Text, Title } = Typography;
const { TextArea } = Input;

interface InterviewChatProps {
  candidate: Candidate;
}

const InterviewChat: React.FC<InterviewChatProps> = ({ candidate }) => {
  const dispatch = useDispatch();
  const { currentQuestion, timeRemaining, isPaused } = useSelector((state: RootState) => state.interview);
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(candidate.currentQuestionIndex);

  useEffect(() => {
    if (currentQIndex < 6) {
      const question = AIService.getQuestion(currentQIndex);
      if (question) {
        dispatch(setCurrentQuestion(question));
      }
    }
  }, [currentQIndex, dispatch]);

  const handleSubmitAnswer = useCallback(async () => {
    if (!currentQuestion || isSubmitting) return;

    setIsSubmitting(true);
    
    try {
      const score = await AIService.evaluateAnswer(currentQuestion.text, answer || 'No answer provided');
      
      const newAnswer: Answer = {
        questionId: currentQuestion.id,
        question: currentQuestion.text,
        answer: answer || 'No answer provided',
        score,
        timeSpent: currentQuestion.timeLimit - timeRemaining,
        difficulty: currentQuestion.difficulty,
      };

      dispatch(addAnswer({ candidateId: candidate.id, answer: newAnswer }));
      
      if (currentQIndex === 5) {
        // Last question - complete interview
        const allAnswers = [...candidate.answers, newAnswer];
        const finalScore = allAnswers.reduce((sum, a) => sum + a.score, 0) / allAnswers.length;
        const summary = await AIService.generateSummary(allAnswers);
        
        dispatch(completeInterview({
          candidateId: candidate.id,
          finalScore: Math.round(finalScore),
          summary,
        }));
        
        message.success('Interview completed! Check the Interviewer tab to see your results.');
      } else {
        // Move to next question
        setCurrentQIndex(currentQIndex + 1);
        setAnswer('');
      }
    } catch (error) {
      message.error('Failed to submit answer. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [currentQuestion, isSubmitting, answer, timeRemaining, dispatch, candidate.id, candidate.answers, currentQIndex]);

  useEffect(() => {
    if (!currentQuestion || isPaused) return;

    const timer = setInterval(() => {
      dispatch(updateTimeRemaining(timeRemaining - 1));
      
      if (timeRemaining <= 1) {
        handleSubmitAnswer();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isPaused, currentQuestion, dispatch, handleSubmitAnswer]);

  if (candidate.interviewStatus === 'completed') {
    return (
      <Card>
        <Title level={3}>Interview Completed!</Title>
        <Text>Your interview has been completed. Check the Interviewer tab to see your results.</Text>
      </Card>
    );
  }

  if (!currentQuestion) {
    return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;
  }

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4}>Question {currentQIndex + 1} of 6</Title>
          <Space>
            <ClockCircleOutlined />
            <Text strong>{timeRemaining}s remaining</Text>
          </Space>
        </div>
        
        <Card style={{ background: '#f5f5f5' }}>
          <Text strong>Difficulty: </Text>
          <Text type={currentQuestion.difficulty === 'easy' ? 'success' : 
                      currentQuestion.difficulty === 'medium' ? 'warning' : 'danger'}>
            {currentQuestion.difficulty.toUpperCase()}
          </Text>
          <br />
          <Text>{currentQuestion.text}</Text>
        </Card>

        <TextArea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type your answer here..."
          rows={6}
          disabled={isSubmitting}
        />

        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSubmitAnswer}
          loading={isSubmitting}
          disabled={!answer.trim()}
          block
        >
          {isSubmitting ? 'Submitting...' : 'Submit Answer'}
        </Button>
      </Space>
    </Card>
  );
};

export default InterviewChat;


