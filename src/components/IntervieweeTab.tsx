import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Input, message, Typography, Space, Progress } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { addCandidate, updateCandidate } from '../store/slices/candidateSlice';
import { startInterview, setCurrentQuestion, setCurrentCandidate } from '../store/slices/interviewSlice';
import { parseResume } from '../services/resumeParser';
import { AIService } from '../services/aiService';
import InterviewChat from './InterviewChat';
import ResumeUpload from './ResumeUpload';

const { Title, Text } = Typography;

const IntervieweeTab: React.FC = () => {
  console.log('IntervieweeTab component rendering...');
  const dispatch = useDispatch();
  const { currentCandidate, isInterviewActive } = useSelector((state: RootState) => state.interview);
  const [step, setStep] = useState<'upload' | 'profile' | 'interview'>('upload');
  const [form] = Form.useForm();
  const [uploading, setUploading] = useState(false);
  
  // Use hooks-based message for context support
  const [messageApi, contextHolder] = message.useMessage();
  
  console.log('Current step:', step);
  console.log('Current candidate:', currentCandidate);
  console.log('Uploading state:', uploading);

  useEffect(() => {
    if (currentCandidate && currentCandidate.interviewStatus === 'in_progress') {
      setStep('interview');
    }
  }, [currentCandidate]);

  const handleResumeUpload = async (file: File) => {
    console.log('handleResumeUpload called with file:', file.name, file.type, file.size);
    console.log('Setting uploading to true...');
    setUploading(true);
    try {
      console.log('Starting resume parsing...');
      const parsed = await parseResume(file);
      console.log('Resume parsing completed:', parsed);
      const candidateId = Date.now().toString();
      
      const candidate = {
        id: candidateId,
        name: parsed.name || '',
        email: parsed.email || '',
        phone: parsed.phone || '',
        resume: file,
        interviewStatus: 'not_started' as const,
        currentQuestionIndex: 0,
        answers: [],
        startTime: new Date(),
      };

      dispatch(addCandidate(candidate));
      dispatch(updateCandidate({ id: candidateId, updates: candidate }));
      // Make the newly added candidate the current one in interview state
      dispatch(setCurrentCandidate(candidate));
      
      messageApi.success('Resume parsed successfully. Please confirm your details.');
      setStep('profile');
      form.setFieldsValue({
        name: parsed.name || '',
        email: parsed.email || '',
        phone: parsed.phone || '',
      });
    } catch (error) {
      console.error('Resume upload error:', error);
      if (error instanceof Error) {
        if (error.message.includes('network') || error.message.includes('fetch')) {
          messageApi.error('Network error while processing resume. Please check your internet connection and try again.');
        } else if (error.message.includes('corrupted') || error.message.includes('invalid')) {
          messageApi.error('The resume file appears to be corrupted or invalid. Please try a different file.');
        } else if (error.message.includes('PDF processing failed')) {
          messageApi.error('Failed to process PDF file. Please try converting it to DOCX format or use a different file.');
        } else {
          messageApi.error(`Failed to parse resume: ${error.message}`);
        }
      } else {
        messageApi.error('Failed to parse resume. Please try again with a different file.');
      }
    }
    finally {
      setUploading(false);
    }
  };

  const handleProfileSubmit = (values: any) => {
    if (currentCandidate) {
      dispatch(updateCandidate({
        id: currentCandidate.id,
        updates: {
          name: values.name,
          email: values.email,
          phone: values.phone,
          interviewStatus: 'in_progress',
        }
      }));
      
      dispatch(startInterview({ candidateId: currentCandidate.id }));
      setStep('interview');
    }
  };

  const startNewInterview = () => {
    setStep('upload');
    form.resetFields();
  };

  if (step === 'upload') {
    return (
      <>
        {contextHolder}
        <Card style={{ maxWidth: 600, margin: '0 auto' }}>
          <Title level={2}>Welcome to AI Interview Assistant</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: '24px' }}>
            Upload your resume to get started with the interview process.
          </Text>
          <div style={{ marginBottom: 12 }}>
            <ResumeUpload onUpload={handleResumeUpload} loading={uploading} />
          </div>
        </Card>
      </>
    );
  }

  if (step === 'profile') {
    return (
      <>
        {contextHolder}
        <Card style={{ maxWidth: 600, margin: '0 auto' }}>
          <Title level={2}>Complete Your Profile</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: '24px' }}>
            Please fill in any missing information before we start the interview.
          </Text>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleProfileSubmit}
        >
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: 'Please enter your name' }]}
          >
            <Input placeholder="Enter your full name" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input placeholder="Enter your email" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Phone Number"
            rules={[{ required: true, message: 'Please enter your phone number' }]}
          >
            <Input placeholder="Enter your phone number" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" size="large" block>
              Start Interview
            </Button>
          </Form.Item>
        </Form>
        </Card>
      </>
    );
  }

  if (step === 'interview' && currentCandidate) {
    return (
      <>
        {contextHolder}
        <div>
          <Card style={{ marginBottom: '16px' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Title level={3}>Interview in Progress</Title>
              <Text>Candidate: {currentCandidate.name}</Text>
              <Progress
                percent={(currentCandidate.currentQuestionIndex / 6) * 100}
                status="active"
                format={(percent) => `Question ${currentCandidate.currentQuestionIndex + 1} of 6`}
              />
            </Space>
          </Card>
          <InterviewChat candidate={currentCandidate} />
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <Button onClick={startNewInterview}>Start New Interview</Button>
          </div>
        </div>
      </>
    );
  }

  // Default case - should not happen, but just in case
  return (
    <>
      {contextHolder}
      <Card style={{ maxWidth: 600, margin: '0 auto' }}>
        <Title level={2}>Welcome to AI Interview Assistant</Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: '24px' }}>
          Upload your resume to get started with the interview process.
        </Text>
        <div style={{ marginBottom: 12 }}>
          <ResumeUpload onUpload={handleResumeUpload} loading={uploading} />
        </div>
      </Card>
    </>
  );
};

export default IntervieweeTab;