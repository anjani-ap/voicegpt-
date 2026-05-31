import React, { useState, useEffect, useRef } from 'react';

const VoiceChat = () => {
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startPythonAudio = async () => {
    setIsProcessing(true);
    
    try {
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
        setMessages(prev => [...prev, { sender: 'ai', text: `System Notice: ${data.error}` }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { sender: 'ai', text: "Connection error. Make sure your backend server is running." }]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Chat Display Window */}
      <div style={{ 
        height: '420px', 
        overflowY: 'auto', 
        padding: '24px', 
        marginBottom: '25px', 
        borderRadius: '16px', 
        backgroundColor: '#f8fafc', /* Very soft gray/blue inner box */
        border: '1px solid #e2e8f0',
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
      }}>
        {messages.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '15px', opacity: 0.5 }}>
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
              <line x1="12" y1="19" x2="12" y2="22"></line>
            </svg>
            <p style={{ textAlign: 'center', fontSize: '1.05rem' }}>
              Tap the button below and speak to the AI.
            </p>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div key={index} style={{ 
            display: 'flex', 
            justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            margin: '16px 0' 
          }}>
            <span style={{ 
              background: msg.sender === 'user' ? '#0066ff' : '#ffffff', 
              color: msg.sender === 'user' ? '#ffffff' : '#1e293b', 
              padding: '14px 20px', 
              borderRadius: msg.sender === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px', 
              display: 'inline-block',
              maxWidth: '85%',
              lineHeight: '1.5',
              fontSize: '1.05rem',
              boxShadow: msg.sender === 'user' 
                ? '0 4px 15px rgba(0, 102, 255, 0.25)' 
                : '0 2px 8px rgba(0,0,0,0.04)',
              border: msg.sender === 'user' ? 'none' : '1px solid #e2e8f0'
            }}>
              {msg.text}
            </span>
          </div>
        ))}
        {/* Invisible div to auto-scroll to bottom */}
        <div ref={chatEndRef} />
      </div>

      {/* Control Panel */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button 
          onClick={startPythonAudio} 
          disabled={isProcessing}
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '16px 36px', 
            borderRadius: '50px', 
            border: 'none', 
            background: isProcessing ? '#f59e0b' : '#0066ff', 
            color: '#fff', 
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            fontSize: '1.15rem',
            fontWeight: '600',
            transition: 'all 0.2s ease',
            boxShadow: isProcessing 
              ? '0 4px 15px rgba(245, 158, 11, 0.3)' 
              : '0 8px 25px rgba(0, 102, 255, 0.3)',
            transform: isProcessing ? 'scale(0.98)' : 'scale(1)'
          }}
          onMouseOver={(e) => { if(!isProcessing) e.currentTarget.style.transform = 'scale(1.02)' }}
          onMouseOut={(e) => { if(!isProcessing) e.currentTarget.style.transform = 'scale(1)' }}
          onMouseDown={(e) => { if(!isProcessing) e.currentTarget.style.transform = 'scale(0.98)' }}
          onMouseUp={(e) => { if(!isProcessing) e.currentTarget.style.transform = 'scale(1.02)' }}
        >
          {isProcessing ? (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-loader-2" style={{ animation: 'spin 2s linear infinite' }}>
                <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
              </svg>
              Listening...
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="22"></line>
              </svg>
              Tap to Speak
            </>
          )}
        </button>
      </div>
      <style>
        {`
          @keyframes spin {
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default VoiceChat;