import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { ConfigProvider, App as AntApp } from 'antd';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { store, persistor } from './store';
import MainLayout from './components/MainLayout';
import IntervieweeTab from './components/IntervieweeTab';
import InterviewerTab from './components/InterviewerTab';
import WelcomeBackModal from './components/WelcomeBackModal';
import 'antd/dist/reset.css';
import './App.css';

function App() {
  console.log('App component rendering...');
  
  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#1890ff',
            },
          }}
        >
          <AntApp>
            <Router>
              <div className="App">
                <MainLayout>
                  <Routes>
                    <Route path="/" element={<Navigate to="/interviewee" replace />} />
                    <Route path="/interviewee" element={<IntervieweeTab />} />
                    <Route path="/interviewer" element={<InterviewerTab />} />
                  </Routes>
                  <WelcomeBackModal />
                </MainLayout>
              </div>
            </Router>
          </AntApp>
        </ConfigProvider>
      </PersistGate>
    </Provider>
  );
}

export default App;