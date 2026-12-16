import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
  MessageCircle,
  Sparkles,
  Play,
} from 'lucide-react';
import { MOM_PERSONAS } from '../data/momPersonas';
import { MomAvatarSVG } from './svg/MomAvatarSVG';

export function MomAssistantWidget({
  isOpen,
  onToggleOpen,
  selectedMom,
  onSelectMom,
  momMood,
  language,
  onToggleLanguage,
  muted,
  onToggleMute,
  messages,
  onSendMessage,
  onSpeakMessage,
  isListening,
  isSpeaking,
  interimTranscript,
  activeVoiceLabel,
  speechSupported,
  onToggleMic,
  cookingModeActive,
}) {
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const quickCommands = cookingModeActive
    ? ['Next step', 'Repeat', 'Start timer', 'Substitute for butter', 'Too salty!']
    : ['What should I cook?', 'Substitute for curd', 'Substitute for butter', 'How to clean kettle?'];

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {/* Expanded Voice & Chat Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`${selectedMom.name} Voice & Chat Assistant`}
          className="bg-paper border border-ink/20 rounded-2xl shadow-popover w-[calc(100vw-2rem)] sm:w-[400px] max-h-[84vh] flex flex-col overflow-hidden"
        >
          {/* Drawer Header */}
          <div className="p-3.5 border-b border-ink/10 bg-cream flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <MomAvatarSVG
                momId={selectedMom.id}
                mood={isListening ? 'listening' : isSpeaking ? 'teaching' : momMood}
                size={44}
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-ink leading-tight truncate">
                  {selectedMom.fullName}
                </div>
                <div className="text-[11px] font-medium text-ink/70 truncate">
                  {isListening
                    ? 'Listening...'
                    : isSpeaking
                    ? 'Speaking now...'
                    : selectedMom.voiceConfig?.accentHint}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="ui-btn bg-paper px-2.5 py-1 text-[11px]"
                title="Toggle English / Hinglish"
              >
                {language === 'hi' ? 'Hinglish' : 'English'}
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="ui-btn bg-paper p-1.5"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={onToggleOpen}
                aria-label="Close Mom assistant"
                className="ui-btn bg-paper hover:bg-ink hover:text-paper p-1.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Regional Voice Diagnostics & Test Strip */}
          <div className="px-3.5 py-1.5 bg-sand/50 border-b border-ink/10 flex items-center justify-between gap-2 text-[11px]">
            <span className="truncate text-ink/75">
              Voice: <strong className="text-ink">{speechSupported.synthesis ? activeVoiceLabel : 'Audio unavailable'}</strong>
            </span>
            {speechSupported.synthesis && (
              <button
                type="button"
                onClick={() =>
                  onSpeakMessage(
                    selectedMom.replies[language].onGreeting
                  )
                }
                className="shrink-0 inline-flex items-center gap-1 font-bold text-masala hover:underline"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Test Voice</span>
              </button>
            )}
          </div>

          {/* 7 Regional Mom Switcher Strip */}
          <div className="px-3 py-2 bg-paper border-b border-ink/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {MOM_PERSONAS.map((mom) => {
              const active = mom.id === selectedMom.id;
              return (
                <button
                  key={mom.id}
                  type="button"
                  onClick={() => onSelectMom(mom.id)}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-masala/10 border-masala text-ink'
                      : 'bg-cream/60 border-ink/10 text-ink/75 hover:bg-cream'
                  }`}
                >
                  <MomAvatarSVG momId={mom.id} mood="idle" size={22} />
                  <span>{mom.name}</span>
                </button>
              );
            })}
          </div>

          {/* Chat Log */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 min-h-[200px] max-h-[300px] bg-cream/50">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm leading-relaxed border ${
                      isUser
                        ? 'bg-ink text-paper border-ink rounded-br-sm'
                        : 'bg-paper text-ink border-ink/15 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-masala">
                          {msg.momName || selectedMom.name}
                        </span>
                        {speechSupported.synthesis && !muted && (
                          <button
                            type="button"
                            onClick={() => onSpeakMessage(msg.text)}
                            title="Play voice reply"
                            aria-label="Play voice reply"
                            className="text-ink/50 hover:text-masala"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                    <p>{msg.text}</p>
                  </div>
                </div>
              );
            })}

            {interimTranscript && (
              <div className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl border border-dashed border-ink/30 px-3 py-1.5 text-xs italic bg-paper">
                  {interimTranscript}…
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick-Tap Command Chips */}
          <div className="px-3 py-2 border-t border-ink/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-paper">
            <Sparkles className="w-3.5 h-3.5 text-masala shrink-0" />
            {quickCommands.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => onSendMessage(cmd)}
                className="shrink-0 text-[11px] font-medium px-2.5 py-1 bg-cream hover:bg-turmeric/25 border border-ink/10 rounded-full"
              >
                {cmd}
              </button>
            ))}
          </div>

          {/* Voice Mic + Text Input */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 border-t border-ink/10 bg-paper flex items-center gap-2"
          >
            {speechSupported.recognition ? (
              <button
                type="button"
                onClick={onToggleMic}
                aria-label={isListening ? 'Stop listening' : 'Speak to Mom'}
                className={`ui-btn p-2.5 shrink-0 ${
                  isListening
                    ? 'bg-masala text-paper border-masala animate-pulse'
                    : 'bg-cream text-ink hover:bg-turmeric/25'
                }`}
                title="Hands-free voice command"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            ) : (
              <span
                className="px-2 py-1.5 text-[10px] font-semibold bg-cream border border-ink/10 rounded-lg shrink-0"
                title="Voice recognition unavailable in this browser — chat fallback active"
              >
                Chat
              </span>
            )}

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Ask ${selectedMom.name} anything...`}
              className="flex-1 px-3 py-2 bg-cream/60 border border-ink/15 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:border-masala focus:bg-paper"
            />

            <button
              type="submit"
              aria-label="Send message"
              className="ui-btn bg-masala text-paper border-masala p-2.5 shrink-0 hover:bg-masala/90"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Collapsed Floating Trigger Pill */}
      {!isOpen && (
        <button
          type="button"
          onClick={onToggleOpen}
          className="bg-paper border border-ink/20 px-3.5 py-2 rounded-full flex items-center gap-2.5 shadow-popover hover:shadow-card-hover hover:-translate-y-0.5 transition-all"
        >
          <MomAvatarSVG
            momId={selectedMom.id}
            mood={isListening ? 'listening' : isSpeaking ? 'teaching' : momMood}
            size={40}
          />
          <div className="text-left pr-1">
            <div className="text-sm font-bold leading-tight text-ink flex items-center gap-1.5">
              <span>Ask {selectedMom.name}</span>
              <MessageCircle className="w-3.5 h-3.5 text-masala" />
            </div>
            <div className="text-[11px] font-medium text-ink/70 leading-tight">
              {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : 'Voice & Swap Help'}
            </div>
          </div>
        </button>
      )}
    </div>
  );
}
