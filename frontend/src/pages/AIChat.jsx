import React, { useEffect, useRef, useState } from 'react'
import { sendChatMessage } from '../api/client.js'
import { ChatIcon, SendIcon } from '../components/Icons.jsx'

const SUGGESTIONS = [
  'Who is leading the drivers championship?',
  'Compare Verstappen and Norris this season',
  'Explain how DRS works',
  'Which team has the best reliability record?',
]

export default function AIChat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const handleSend = (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text || sending) return

    const userMessage = { role: 'user', content: text }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput('')
    setError(null)
    setSending(true)

    const history = messages.map((m) => ({ role: m.role, content: m.content }))

    sendChatMessage(text, history)
      .then((data) => {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }])
      })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => setSending(false))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Chat</h1>
          <p className="page-subtitle">Ask Claude anything about Formula 1 — drivers, teams, strategy, and rules</p>
        </div>
      </div>

      <div className="chat-container">
        <div className="chat-messages">
          {messages.length === 0 && !sending && (
            <div className="chat-empty-state">
              <ChatIcon width={36} height={36} style={{ color: 'var(--color-accent)' }} />
              <h3 style={{ margin: '8px 0 0', color: 'var(--color-text)' }}>Ask the F1 Analyst AI</h3>
              <p style={{ margin: 0, fontSize: 13, maxWidth: 360 }}>
                Get instant analysis on drivers, teams, race strategy, and F1 history — powered by Claude.
              </p>
              <div className="suggestion-row">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="suggestion-chip" onClick={() => handleSend(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, idx) => (
            <div key={idx} className={`chat-bubble ${m.role}`}>
              {m.content}
            </div>
          ))}

          {sending && <div className="chat-bubble assistant loading">Claude is thinking...</div>}

          <div ref={messagesEndRef} />
        </div>

        {error && (
          <div style={{ padding: '0 16px' }}>
            <div className="error-banner" style={{ marginBottom: 0 }}>
              {error}
            </div>
          </div>
        )}

        <div className="chat-input-bar">
          <textarea
            className="form-textarea"
            placeholder="Ask about drivers, teams, strategy, or race history..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={sending}
          />
          <button
            className="btn btn-primary"
            onClick={() => handleSend()}
            disabled={sending || !input.trim()}
            aria-label="Send message"
          >
            <SendIcon width={16} height={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
