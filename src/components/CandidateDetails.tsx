import React from 'react';
import { Descriptions, Card, Typography, Tag, Progress, Divider, Timeline } from 'antd';
import { TrophyOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { Candidate } from '../types';

const { Title, Text } = Typography;

interface CandidateDetailsProps {
  candidate: Candidate;
}

const CandidateDetails: React.FC<CandidateDetailsProps> = ({ candidate }) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'green';
      case 'medium': return 'orange';
      case 'hard': return 'red';
      default: return 'blue';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'orange';
    return 'red';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTimeSpent = candidate.answers.reduce((sum, answer) => sum + answer.timeSpent, 0);
  const averageScore = candidate.answers.length > 0 
    ? candidate.answers.reduce((sum, answer) => sum + answer.score, 0) / candidate.answers.length 
    : 0;

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Descriptions title="Candidate Information" column={2}>
          <Descriptions.Item label="Name">{candidate.name}</Descriptions.Item>
          <Descriptions.Item label="Email">{candidate.email}</Descriptions.Item>
          <Descriptions.Item label="Phone">{candidate.phone}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={candidate.interviewStatus === 'completed' ? 'green' : 'blue'}>
              {candidate.interviewStatus === 'completed' ? 'Completed' : 'In Progress'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Start Time">
            {candidate.startTime ? new Date(candidate.startTime).toLocaleString() : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="End Time">
            {candidate.endTime ? new Date(candidate.endTime).toLocaleString() : '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {candidate.interviewStatus === 'completed' && (
        <Card style={{ marginBottom: 16 }}>
          <Title level={4}>
            <TrophyOutlined /> Final Results
          </Title>
          <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
            <div>
              <Title level={2} style={{ color: getScoreColor(candidate.finalScore || 0) }}>
                {candidate.finalScore}/100
              </Title>
              <Text type="secondary">Final Score</Text>
            </div>
            <div>
              <Title level={2} style={{ color: '#1890ff' }}>
                {Math.round(averageScore)}/100
              </Title>
              <Text type="secondary">Average Score</Text>
            </div>
            <div>
              <Title level={2} style={{ color: '#52c41a' }}>
                {candidate.answers.length}/6
              </Title>
              <Text type="secondary">Questions Answered</Text>
            </div>
            <div>
              <Title level={2} style={{ color: '#faad14' }}>
                {formatTime(totalTimeSpent)}
              </Title>
              <Text type="secondary">Total Time</Text>
            </div>
          </div>
        </Card>
      )}

      {candidate.summary && (
        <Card style={{ marginBottom: 16 }}>
          <Title level={4}>AI Summary</Title>
          <Text>{candidate.summary}</Text>
        </Card>
      )}

      <Card>
        <Title level={4}>Interview Questions & Answers</Title>
        {candidate.answers.length === 0 ? (
          <Text type="secondary">No answers recorded yet.</Text>
        ) : (
          <Timeline>
            {candidate.answers.map((answer, index) => (
              <Timeline.Item
                key={answer.questionId}
                dot={<CheckCircleOutlined style={{ color: getScoreColor(answer.score) }} />}
              >
                <Card size="small" style={{ marginBottom: 16 }}>
                  <div style={{ marginBottom: 8 }}>
                    <Tag color={getDifficultyColor(answer.difficulty)}>
                      {answer.difficulty.toUpperCase()}
                    </Tag>
                    <Tag color={getScoreColor(answer.score)}>
                      Score: {answer.score}/100
                    </Tag>
                    <Tag color="blue">
                      Time: {formatTime(answer.timeSpent)}
                    </Tag>
                  </div>
                  
                  <div style={{ marginBottom: 8 }}>
                    <Text strong>Question {index + 1}:</Text>
                    <br />
                    <Text>{answer.question}</Text>
                  </div>
                  
                  <div>
                    <Text strong>Answer:</Text>
                    <br />
                    <Text>{answer.answer || 'No answer provided'}</Text>
                  </div>
                </Card>
              </Timeline.Item>
            ))}
          </Timeline>
        )}
      </Card>
    </div>
  );
};

export default CandidateDetails;
