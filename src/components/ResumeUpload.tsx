import React from 'react';
import { Upload, Button, message, Spin } from 'antd';
import { UploadOutlined, LoadingOutlined } from '@ant-design/icons';

interface ResumeUploadProps {
  onUpload: (file: File) => void;
  loading?: boolean;
}

const ResumeUpload: React.FC<ResumeUploadProps> = ({ onUpload, loading = false }) => {
  // Use hooks-based message for context support
  const [messageApi, contextHolder] = message.useMessage();
  const beforeUpload = (file: File) => {
    console.log('File selected:', file.name, file.type, file.size);
    
    // Check file extension as fallback for MIME type detection
    const fileName = file.name.toLowerCase();
    const isPDFByType = file.type === 'application/pdf';
    const isDOCXByType = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const isPDFByExt = fileName.endsWith('.pdf');
    const isDOCXByExt = fileName.endsWith('.docx');
    
    const isPDF = isPDFByType || isPDFByExt;
    const isDOCX = isDOCXByType || isDOCXByExt;
    
    console.log('File type checks:', { isPDFByType, isDOCXByType, isPDFByExt, isDOCXByExt, isPDF, isDOCX });
    
    if (!isPDF && !isDOCX) {
      console.log('Invalid file type:', file.type, 'Extension:', fileName);
      messageApi.error('You can only upload PDF or DOCX files!');
      return false;
    }
    
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      console.log('File too large:', file.size);
      messageApi.error('File must be smaller than 10MB!');
      return false;
    }
    
    console.log('File validation passed, calling onUpload...');
    onUpload(file);
    return false; // Prevent default upload
  };

  return (
    <>
      {contextHolder}
      <Upload
        beforeUpload={beforeUpload}
        showUploadList={false}
        accept=".pdf,.docx"
        disabled={loading}
      >
        <Button 
          icon={loading ? <LoadingOutlined /> : <UploadOutlined />} 
          size="large" 
          block
          loading={loading}
        >
          {loading ? 'Processing Resume...' : 'Upload Resume ( DOCX)'}
        </Button>
      </Upload>
    </>
  );
};

export default ResumeUpload;


