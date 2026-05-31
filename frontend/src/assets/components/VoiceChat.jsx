import React, { useState } from 'react';

const VoiceChat = () => {
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const startPythonAudio = async () => {
    setIsProcessing(true);
    
    try {
      // Tell Python to open the mic and start the process
      const response = await fetch('http://localhost:5000/voice_chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const data = await response.json();
      
      if (data.user_query && data.ai_response) {
        setMessages(prev => [
          ...prev, 
          { sender: 'user', text: data.user_query },
          { sender: 'ai', text: data.ai_response }
        ]);
      } else if (data.error) {
        setMessages(prev => [...prev, { sender: 'ai', text: `Error: ${data.error}` }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { sender: 'ai', text: "Connection error. Make sure your Python Flask server is running." }]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Chat Display Window */}
      <div style={{ 
        height: '400px', 
        overflowY: 'auto', 
        padding: '20px', 
        marginBottom: '20px', 
        borderRadius: '12px', 
        backgroundColor: 'rgba(0, 0, 0, 0.2)', /* Semi-transparent dark inner box */
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        {messages.length === 0 && (
          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.6)', marginTop: '160px' }}>
            Click the button below and speak into your Python server's mic.
          </p>
        )}
        
        {messages.map((msg, index) => (
          <div key={index} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', margin: '15px 0' }}>
            <span style={{ 
              background: msg.sender === 'user' ? 'rgba(0, 123, 255, 0.8)' : 'rgba(255, 255, 255, 0.15)', 
              color: '#fff', 
              padding: '12px 18px', 
              borderRadius: '18px', 
              display: 'inline-block',
              maxWidth: '85%',
              lineHeight: '1.4',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
              {msg.text}
            </span>
          </div>
        ))}
      </div>

      {/* Control Panel */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button 
          onClick={startPythonAudio} 
          disabled={isProcessing}
          style={{ 
            padding: '16px 32px', 
            borderRadius: '30px', 
            border: '1px solid rgba(255,255,255,0.2)', 
            background: isProcessing ? 'rgba(255, 193, 7, 0.8)' : 'rgba(40, 167, 69, 0.8)', 
            color: '#fff', 
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            fontSize: '1.1rem',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
            backdropFilter: 'blur(5px)'
          }}
        >
          {isProcessing ? '🎙️ Python is Listening...' : '▶️ Trigger Python Mic'}
        </button>
      </div>
    </div>
  );
};

export default VoiceChat;