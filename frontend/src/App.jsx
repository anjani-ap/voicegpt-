import React from 'react';
import VoiceChat from './components/VoiceChat';
import './index.css';

function App() {
  return (
    <div className="app-container">
      <div className="glass-wrapper">
        <h1 className="app-title">Voice AI</h1>
        <p className="app-subtitle">Powered by Python & Gemini</p>
        
        <VoiceChat />
        
      </div>
    </div>
  );
}

export default App;