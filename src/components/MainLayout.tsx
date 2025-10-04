import React from 'react';
import { Layout, Tabs } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { UserOutlined, DashboardOutlined } from '@ant-design/icons';

const { Header, Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleTabChange = (key: string) => {
    navigate(`/${key}`);
  };

  const getActiveKey = () => {
    if (location.pathname.includes('/interviewee')) return 'interviewee';
    if (location.pathname.includes('/interviewer')) return 'interviewer';
    return 'interviewee';
  };

  const tabItems = [
    {
      key: 'interviewee',
      label: (
        <span>
          <UserOutlined />
          Interviewee
        </span>
      ),
    },
    {
      key: 'interviewer',
      label: (
        <span>
          <DashboardOutlined />
          Interviewer
        </span>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <h1 style={{ margin: 0, color: '#1890ff' }}>AI Interview Assistant</h1>
        </div>
      </Header>
      <Content style={{ padding: '24px' }}>
        <Tabs
          activeKey={getActiveKey()}
          onChange={handleTabChange}
          items={tabItems}
          size="large"
          style={{ marginBottom: '24px' }}
        />
        {children}
      </Content>
    </Layout>
  );
};

export default MainLayout;