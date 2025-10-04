import React, { useState } from 'react';
import { Card, Table, Button, Input, Space, Typography, Tag, Modal, Descriptions } from 'antd';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setSelectedCandidate, setSearchTerm, setSortBy, setSortOrder } from '../store/slices/candidateSlice';
import { Candidate } from '../types';

const { Title, Text } = Typography;
const { Search } = Input;

const InterviewerTab: React.FC = () => {
  const dispatch = useDispatch();
  const { candidates, selectedCandidate, searchTerm, sortBy, sortOrder } = useSelector((state: RootState) => state.candidates);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleViewCandidate = (candidate: Candidate) => {
    dispatch(setSelectedCandidate(candidate));
    setIsModalVisible(true);
  };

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

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: Candidate, b: Candidate) => a.name.localeCompare(b.name),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Status',
      dataIndex: 'interviewStatus',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'completed' ? 'green' : status === 'in_progress' ? 'blue' : 'default'}>
          {status.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Score',
      dataIndex: 'finalScore',
      key: 'score',
      render: (score: number) => score ? (
        <Tag color={getScoreColor(score)}>{score}/100</Tag>
      ) : '-',
      sorter: (a: Candidate, b: Candidate) => (a.finalScore || 0) - (b.finalScore || 0),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Candidate) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewCandidate(record)}
        >
          View Details
        </Button>
      ),
    },
  ];

  const filteredCandidates = candidates.filter(candidate =>
    candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <Card style={{ marginBottom: '16px' }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Title level={2}>Interview Dashboard</Title>
          <Space>
            <Search
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => dispatch(setSearchTerm(e.target.value))}
              style={{ width: 300 }}
            />
            <Button onClick={() => dispatch(setSortBy('score'))}>
              Sort by Score
            </Button>
            <Button onClick={() => dispatch(setSortBy('name'))}>
              Sort by Name
            </Button>
          </Space>
        </Space>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={filteredCandidates}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          loading={false}
        />
      </Card>

      <Modal
        title={`Interview Details - ${selectedCandidate?.name}`}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedCandidate && (
          <div>
            <Descriptions title="Candidate Information" bordered>
              <Descriptions.Item label="Name">{selectedCandidate.name}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedCandidate.email}</Descriptions.Item>
              <Descriptions.Item label="Phone">{selectedCandidate.phone}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={selectedCandidate.interviewStatus === 'completed' ? 'green' : 'blue'}>
                  {selectedCandidate.interviewStatus.replace('_', ' ').toUpperCase()}
                </Tag>
              </Descriptions.Item>
              {selectedCandidate.finalScore && (
                <Descriptions.Item label="Final Score">
                  <Tag color={getScoreColor(selectedCandidate.finalScore)}>
                    {selectedCandidate.finalScore}/100
                  </Tag>
                </Descriptions.Item>
              )}
            </Descriptions>

            {selectedCandidate.answers.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <Title level={4}>Interview Responses</Title>
                {selectedCandidate.answers.map((answer, index) => (
                  <Card key={index} style={{ marginBottom: '16px' }}>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text strong>Question {index + 1}: </Text>
                        <Tag color={getDifficultyColor(answer.difficulty)}>
                          {answer.difficulty.toUpperCase()}
                        </Tag>
                        <Tag color={getScoreColor(answer.score)}>
                          Score: {answer.score}/100
                        </Tag>
                      </div>
                      <Text>{answer.question}</Text>
                      <Text type="secondary">Answer: {answer.answer}</Text>
                      <Text type="secondary">Time spent: {answer.timeSpent}s</Text>
                    </Space>
                  </Card>
                ))}
              </div>
            )}

            {selectedCandidate.summary && (
              <div style={{ marginTop: '24px' }}>
                <Title level={4}>AI Summary</Title>
                <Card>
                  <Text>{selectedCandidate.summary}</Text>
                </Card>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default InterviewerTab;