
import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');

  const handleResumeChange = (e) => {
    setResume(e.target.files[0]);
    setDownloadUrl('');
  };

  const handleJobDescriptionChange = (e) => {
    setJobDescription(e.target.value);
    setDownloadUrl('');
  };

  const handleTranscription = async () => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('resume', resume);
    formData.append('job_description', jobDescription);

    try {
      const response = await axios.post('http://localhost:3000/transcribe', formData, {
        responseType: 'blob',
      });

      console.log('Transcription response:', response);

      const url = window.URL.createObjectURL(new Blob([response.data]));
      setDownloadUrl(url);
    } catch (error) {
      console.error('Error transcribing resume:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>Resume Improver</h1>
      <input type="file" accept=".doc,.docx,.pdf" onChange={handleResumeChange} />
      <textarea
        placeholder="Enter job description"
        value={jobDescription}
        onChange={handleJobDescriptionChange}
      />
      {downloadUrl ? (
        <a href={downloadUrl} download="improved_resume.docx">
          <button>Download</button>
        </a>
      ) : (
        <button onClick={handleTranscription} disabled={!resume || !jobDescription || isLoading}>
          {isLoading ? 'Loading...' : 'Transcribe'}
        </button>
      )}
    </div>
  );
}

export default App;
