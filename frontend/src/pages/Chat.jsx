import { useRef, useState } from 'react';
import { sendChat, endChat } from '../services/chatService';
import { motion } from 'framer-motion';

const Chat = () => {
  const [messages, setMessages] = useState([{
    role: 'bot',
    text: 'Hello! I am MindBuddy. Tell me how you are feeling today?'
  }]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const chatRef = useRef(null);

  const scrollToBottom = () => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const nextMessages = [...messages, { role: 'user', text: input.trim() }];
    setMessages(nextMessages);
    setInput('');
    setStatus('Typing...');

    try {
      setSending(true);
      setStatus('Sending...');

      const replyData = await sendChat(input.trim());
      setIsTyping(true);

      const text = replyData?.reply || replyData?.message || replyData?.text || 'No reply available.';

      setTimeout(() => {
        setMessages((prev) => [...prev, { role: 'bot', text }]);
        setStatus('');
        setIsTyping(false);
        setTimeout(scrollToBottom, 60);
      }, 350);
    } catch (err) {
      const errText =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to send.';
      setStatus(`Failed to send: ${errText}`);
      setIsTyping(false);
    } finally {
      setSending(false);
    }
  };

  const endConversation = async () => {
    try {
      await endChat();
      setMessages([...messages, { role: 'bot', text: 'Session ended and summary saved.' }]);
      setStatus('Session ended.');
    } catch {
      setStatus('Unable to end session.');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">Chat</h1>
      <p className="text-sm text-slate-300">Talk to MindBuddy—your personalized mental health companion.</p>
      <div ref={chatRef} className="glass-card max-h-[62vh] overflow-auto p-4 rounded-3xl space-y-3 border border-white/10">
        {messages.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`rounded-2xl p-3 text-sm leading-6 max-w-[80%] ${
                item.role === 'user'
                  ? 'bg-gradient-to-br from-cyan-400 via-teal-400 to-blue-500 text-white shadow-lg shadow-cyan-500/30'
                  : 'bg-slate-900/80 text-slate-100 border border-slate-700'
              }`}
            >
              <p>{item.text}</p>
            </div>
          </motion.div>
        ))}

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="inline-flex gap-2 items-center rounded-2xl bg-slate-900/80 px-3 py-2 border border-slate-700 text-sm text-slate-100">
              <span className="h-2 w-2 rounded-full bg-slate-300 animate-pulse"></span>
              <span className="h-2 w-2 rounded-full bg-slate-300 animate-pulse delay-75"></span>
              <span className="h-2 w-2 rounded-full bg-slate-300 animate-pulse delay-150"></span>
              <span>MindBuddy is typing...</span>
            </div>
          </motion.div>
        )}

      </div>

      <div className="relative mt-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !sending && sendMessage()}
          className="w-full rounded-3xl border border-white/20 bg-slate-950/70 px-4 py-3 pr-14 text-base text-white outline-none placeholder:text-slate-400 backdrop-blur-sm transition focus:border-cyan-400"
          placeholder="Type a message..."
        />
        <button
          onClick={sendMessage}
          disabled={sending}
          className="absolute right-2 top-2.5 h-9 w-9 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-white shadow-lg shadow-cyan-500/30 transition hover:scale-105 disabled:opacity-50"
        >
          ➤
        </button>
      </div>

      <p className="text-xs text-slate-300">{status || 'Press Enter or Send to message MindBuddy.'}</p>
    </div>
  );
};

export default Chat;
