import React from 'react';
import { Modal, Button, Typography, Space } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { hideWelcomeBackModal, resumeInterview } from '../store/slices/interviewSlice';

const { Title, Text } = Typography;

const WelcomeBackModal: React.FC = () => {
  const dispatch = useDispatch();
  const { showWelcomeBackModal, currentCandidate, isPaused } = useSelector((state: RootState) => state.interview);

  const handleResume = () => {
    dispatch(resumeInterview());
    dispatch(hideWelcomeBackModal());
  };

  const handleStartNew = () => {
    dispatch(hideWelcomeBackModal());
    // Reset interview state for new interview
  };

  return (
    <Modal
      title="Welcome Back!"
      open={showWelcomeBackModal}
      onCancel={() => dispatch(hideWelcomeBackModal())}
      footer={null}
      centered
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <Text>
          {currentCandidate ? (
            <>
              You have an interview in progress for <strong>{currentCandidate.name}</strong>.
              {isPaused ? ' The interview was paused.' : ' The interview is still active.'}
            </>
          ) : (
            'You have an interview session that was interrupted.'
          )}
        </Text>
        
        <Space style={{ width: '100%', justifyContent: 'center' }}>
          <Button type="primary" onClick={handleResume}>
            Resume Interview
          </Button>
          <Button onClick={handleStartNew}>
            Start New Interview
          </Button>
        </Space>
      </Space>
    </Modal>
  );
};

export default WelcomeBackModal;