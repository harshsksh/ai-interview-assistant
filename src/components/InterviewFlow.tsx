import React, { useState, useEffect, useRef } from 'react';
import { Card, Typography, Button, Space, Progress, message, Modal } from 'antd';
import { PauseOutlined, PlayCircleOutlined, SendOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { pauseInterview, resumeInterview, endInterview, updateTimeRemaining } from '../store/slices/interviewSlice';
import { addAnswer, completeInterview } from '../store/slices/candidateSlice';
import { Candidate, Answer } from '../types';
import { AIService } from '../services/aiService';

const { Title, Text } = Typography;

interface InterviewFlowProps {
  candidate: Candidate;
}

const InterviewFlow: React.FC<InterviewFlowProps> = ({ candidate }) => {
  const dispatch = useDispatch();
  const { currentQuestion, timeRemaining, isPaused } = useSelector((state: RootState) => state.interview);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalQuestions = 6;
  const progress = ((candidate.currentQuestionIndex + 1) / totalQuestions) * 100;

  useEffect(() => {
    if (currentQuestion && !isPaused && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        dispatch(updateTimeRemaining(timeRemaining - 1));
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timeRemaining, isPaused, dispatch]);

  useEffect(() => {
    if (timeRemaining === 0 && currentQuestion) {
      handleSubmitAnswer();
    }
  }, [timeRemaining]);

  const handleSubmitAnswer = async () => {
    if (!currentQuestion) return;

    setIsSubmitting(true);
    try {
      const score = await AIService.evaluateAnswer(currentQuestion.text, currentAnswer);
      
      const answer: Answer = {
        questionId: currentQuestion.id,
        question: currentQuestion.text,
        answer: currentAnswer,
        score,
        timeSpent: currentQuestion.timeLimit - timeRemaining,
        difficulty: currentQuestion.difficulty,
      };

      dispatch(addAnswer({ candidateId: candidate.id, answer }));

      // Move to next question or end interview
      const nextQuestionIndex = candidate.currentQuestionIndex + 1;
      if (nextQuestionIndex >= totalQuestions) {
        // Interview completed
        const finalScore = [...candidate.answers, answer].reduce((sum, a) => sum + a.score, 0) / totalQuestions;
        const summary = await AIService.generateSummary([...candidate.answers, answer]);
        
        dispatch(completeInterview({ 
          candidateId: candidate.id, 
          finalScore: Math.round(finalScore), 
          summary 
        }));
        dispatch(endInterview());
        
        message.success(`Interview completed! Your final score: ${Math.round(finalScore)}/100`);
      } else {
        // Load next question
        const nextQuestion = AIService.getQuestion(nextQuestionIndex);
        if (nextQuestion) {
          dispatch(updateTimeRemaining(nextQuestion.timeLimit));
          setCurrentAnswer('');
        }
      }
    } catch (error) {
      message.error('Failed to submit answer. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePauseResume = () => {
    if (isPaused) {
      dispatch(resumeInterview());
    } else {
      dispatch(pauseInterview());
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#52c41a';
      case 'medium': return '#faad14';
      case 'hard': return '#ff4d4f';
      default: return '#1890ff';
    }
  };

  if (!currentQuestion) {
    return (
      <Card>
        <Title level={3}>Loading Interview...</Title>
        <Text>Please wait while we prepare your questions.</Text>
      </Card>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Card>
        <div style={{ marginBottom: 24 }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Title level={3}>Interview in Progress</Title>
              <Button
                icon={isPaused ? <PlayCircleOutlined /> : <PauseOutlined />}
                onClick={handlePauseResume}
                type={isPaused ? 'primary' : 'default'}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </Button>
            </div>
            
            <Progress 
              percent={progress} 
              format={() => `Question ${candidate.currentQuestionIndex + 1} of ${totalQuestions}`}
            />
            
            <div style={{ 
              padding: 16, 
              background: '#f5f5f5', 
              borderRadius: 8,
              border: `2px solid ${getDifficultyColor(currentQuestion.difficulty)}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Text strong style={{ 
                  color: getDifficultyColor(currentQuestion.difficulty),
                  textTransform: 'uppercase'
                }}>
                  {currentQuestion.difficulty} Question
                </Text>
                <Text strong style={{ 
                  color: timeRemaining < 10 ? '#ff4d4f' : '#1890ff',
                  fontSize: 18
                }}>
                  {formatTime(timeRemaining)}
                </Text>
              </div>
              
              <Title level={4}>{currentQuestion.text}</Title>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: 24 }}>
          <Text strong>Your Answer:</Text>
          <textarea
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            placeholder="Type your answer here..."
            style={{
              width: '100%',
              minHeight: 120,
              padding: 12,
              border: '1px solid #d9d9d9',
              borderRadius: 6,
              fontSize: 14,
              fontFamily: 'inherit',
              resize: 'vertical',
              marginTop: 8
            }}
            disabled={isPaused || isSubmitting}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text type="secondary">
            Time remaining: {formatTime(timeRemaining)}
          </Text>
          
          <Space>
            <Button
              onClick={() => setShowSubmitModal(true)}
              type="primary"
              icon={<SendOutlined />}
              disabled={isPaused || isSubmitting}
              loading={isSubmitting}
            >
              Submit Answer
            </Button>
          </Space>
        </div>
      </Card>

      <Modal
        title="Submit Answer"
        open={showSubmitModal}
        onOk={() => {
          setShowSubmitModal(false);
          handleSubmitAnswer();
        }}
        onCancel={() => setShowSubmitModal(false)}
        okText="Submit"
        cancelText="Cancel"
      >
        <p>Are you sure you want to submit your answer? You cannot change it once submitted.</p>
      </Modal>
    </div>
  );
};

export default InterviewFlow;
