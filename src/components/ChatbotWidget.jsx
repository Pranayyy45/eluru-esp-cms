import React, { useState } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getChatbotResponse } from '../utils/aiEngine';

const QUICK_PROMPTS_EN = [
  'How do I file a complaint?',
  'How to track my Complaint ID?',
  'Which department handles water leakage?',
  'Show Eluru office directory info',
];

const QUICK_PROMPTS_TE = [
  'ఫిర్యాదు ఎలా నమోదు చేయాలి?',
  'ఫిర్యాదు ID ఎలా ట్రాక్ చేయాలి?',
  'తాగునీరు లీకేజీ ఏ విభాగం?',
  'ప్రభుత్వ కార్యాలయాల వివరాలు',
];

export default function ChatbotWidget() {
  const { language, t } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: null,
    },
  ]);

  const welcomeText =
    language === 'te'
      ? 'నమస్కారం! నేను ESP AI సహాయకుడిని. ఫిర్యాదు నమోదు, ట్రాకింగ్ లేదా విభాగం ఎంపికలో సహాయం చేయగలను.'
      : 'Hello! I am the ESP AI Public Help Assistant. Ask me how to file/track complaints or describe your civic issue to find the right department.';

  const sendMessage = (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: clean };
    const replyText = getChatbotResponse(clean, language);
    const botMsg = { id: `b-${Date.now() + 1}`, sender: 'bot', text: replyText };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (textToSend === undefined) {
      setInput('');
    }
  };

  const prompts = language === 'te' ? QUICK_PROMPTS_TE : QUICK_PROMPTS_EN;

  return (
    <div className="fixed bottom-5 right-5 z-50 no-print">
      {isOpen && (
        <div className="mb-3 w-[340px] sm:w-[380px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[520px]">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-800 to-emerald-700 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold leading-tight">{t.chatbot.title}</h4>
                <p className="text-[11px] text-blue-100">{t.chatbot.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-white/20 transition cursor-pointer"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-blue-700 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  {msg.id === 'welcome-1' ? welcomeText : msg.text}
                </div>
              </div>
            ))}

            {/* Quick FAQ chips */}
            <div className="pt-1 flex flex-wrap gap-1.5">
              {prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendMessage(p)}
                  className="text-[11px] bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-full transition cursor-pointer text-left"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chatbot.placeholder}
              className="flex-1 text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="ml-auto flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-blue-700 to-emerald-600 hover:from-blue-800 hover:to-emerald-700 text-white shadow-xl font-semibold text-sm transition transform hover:scale-105 cursor-pointer"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <>
            <MessageCircle className="w-5 h-5" />
            <span className="hidden sm:inline">AI Help</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
          </>
        )}
      </button>
    </div>
  );
}
