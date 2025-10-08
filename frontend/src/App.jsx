
import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);

  const handleResumeChange = (e) => {
    setResume(e.target.files[0]);
  };

  const handleJobDescriptionChange = (e) => {
    setJobDescription(e.target.value);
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
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'improved_resume.docx');
      document.body.appendChild(link);
      link.click();
      setIsDownloaded(true);
      setTimeout(() => setIsDownloaded(false), 5000);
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
      {isDownloaded ? (
        <button disabled>Downloaded</button>
      ) : (
        <button onClick={handleTranscription} disabled={!resume || !jobDescription || isLoading}>
          {isLoading ? 'Loading...' : 'Transcribe'}
        </button>
      )}
    </div>
  );
}

export default App;
