import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, X, Send, Mic, MicOff, Volume2, VolumeX, 
  Bot, User, Sparkles, Loader2, ChevronDown, Trash2
} from 'lucide-react';
import { db } from '../database/db.js';

// ===== Speech APIs =====
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function LectureChatBot({ lectureId, lectureTitle, lectureUrl, courseName, studentName }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [voices, setVoices] = useState([]);
  const [showHint, setShowHint] = useState(true);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const inputRef = useRef(null);
  const fallbackAudioRef = useRef(null);

  // Load voices for synthesis
  useEffect(() => {
    if (!synthRef.current) return;
    
    const updateVoices = () => {
      setVoices(synthRef.current.getVoices());
    };

    updateVoices();
    if (synthRef.current.onvoiceschanged !== undefined) {
      synthRef.current.onvoiceschanged = updateVoices;
    }
  }, []);

  // Timer to hide the "اسأل الكينج" bubble after 40 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowHint(false);
    }, 40000); // 40 seconds
    return () => clearTimeout(timer);
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Generate greeting when chat opens for first time
  useEffect(() => {
    if (isOpen && !hasGreeted) {
      const greetMsg = {
        role: 'bot',
        text: `أهلاً ${studentName || 'يا بطل'}! 👋\n\nأنا مساعدك الذكي في منصة الأستاذ محمد علي. أنا هنا عشان أساعدك تفهم محتوى:\n\n📖 **${lectureTitle}**\n${courseName ? `📚 الكورس: ${courseName}` : ''}\n\nاسألني أي سؤال عن الدرس وأنا هشرحهولك بطريقة بسيطة! يمكنك:\n• ✍️ تكتب سؤالك في المربع\n• 🎤 تضغط على المايك وتسأل بصوتك\n• 🔊 تفعّل القراءة الصوتية وأنا هقرالك الإجابة`,
        time: Date.now()
      };
      setMessages([greetMsg]);
      setHasGreeted(true);
    }
  }, [isOpen, hasGreeted, lectureTitle, courseName, studentName]);

  // Init speech recognition
  useEffect(() => {
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = 'ar-EG';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        if (finalTranscript) {
          setInput(finalTranscript);
          // Auto send after voice input
          setTimeout(() => {
            handleSendMessage(finalTranscript);
          }, 300);
        } else if (interimTranscript) {
          setInput(interimTranscript);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert('الرجاء السماح بالوصول إلى الميكروفون لاستخدام الإدخال الصوتي!');
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) {}
      }
      synthRef.current?.cancel();
    };
  }, []);

  // ===== Text-to-Speech =====
  const speakText = (text) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();

    // Convert English digits to Arabic digits for better TTS pronunciation in Arabic
    const convertNumbers = (str) => str.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    const textWithArabicNumbers = convertNumbers(text);

    // Clean markdown formatting for speech
    const cleanText = textWithArabicNumbers
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/#{1,6}\s/g, '')
      .replace(/[•📖📚✍️🎤🔊👋🏛️🤔💡✅❌🎯📝]/g, '')
      .replace(/\n+/g, '. ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'ar'; // General Arabic to let OS pick the best match
    utterance.rate = 0.90;
    utterance.pitch = 1.0;

    // Prioritize Arabic voices from system voices list
    const allVoices = voices.length > 0 ? voices : synthRef.current.getVoices();
    const arabicVoice = allVoices.find(v => v.lang.toLowerCase().startsWith('ar') || v.name.toLowerCase().includes('arabic') || v.name.includes('عربي'));

    if (arabicVoice) {
      utterance.voice = arabicVoice;
      utterance.lang = arabicVoice.lang;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        console.error('SpeechSynthesis error:', e);
        setIsSpeaking(false);
      };

      synthRef.current.speak(utterance);
    } else {
      // Fallback to Google Translate Cloud TTS if no native Arabic voice is installed
      // Split text into smaller chunks to respect API limits (~200 chars)
      const chunks = cleanText.match(/[^.!?،]+[.!?،]+/g) || [cleanText];
      let currentChunk = 0;

      const playNextChunk = () => {
        if (currentChunk >= chunks.length) {
          setIsSpeaking(false);
          return;
        }
        setIsSpeaking(true);
        let textPart = chunks[currentChunk].substring(0, 200).trim();
        if (!textPart) {
          currentChunk++;
          playNextChunk();
          return;
        }

        const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=ar&client=gtx&q=${encodeURIComponent(textPart)}`;
        const audio = new Audio(url);
        fallbackAudioRef.current = audio;

        audio.onended = () => {
          currentChunk++;
          playNextChunk();
        };
        audio.onerror = () => {
          currentChunk++;
          playNextChunk();
        };
        
        audio.play().catch(e => {
          console.error('Fallback audio play failed:', e);
          setIsSpeaking(false);
        });
      };

      playNextChunk();
    }
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.pause();
      fallbackAudioRef.current = null;
    }
    setIsSpeaking(false);
  };

  // ===== Speech-to-Text =====
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('متصفحك لا يدعم الإدخال الصوتي! جرب استخدام متصفح Chrome.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.warn('Could not start recognition:', e);
      }
    }
  };

  // Get questions and exam details of this lecture for context
  const getLectureQuestionsContext = () => {
    if (!lectureId) return '';
    try {
      const data = db.getData();
      const allQuestions = data.questions || {};
      const relatedQs = Object.values(allQuestions).filter(q => q.lecId === lectureId);

      if (relatedQs.length === 0) return '';

      let context = '\n\n📖 المنهج والأسئلة التعليمية المرتبطة بهذا الدرس:\n';
      relatedQs.forEach((q, idx) => {
        context += `سؤال ${idx + 1}: ${q.text}\n`;
        context += `الخيارات المتاحة:\n`;
        context += `  أ) ${q.a}\n`;
        context += `  ب) ${q.b}\n`;
        context += `  ج) ${q.c}\n`;
        context += `  د) ${q.d}\n`;
        const ansLetter = q.correct === 0 ? 'أ' : q.correct === 1 ? 'ب' : q.correct === 2 ? 'ج' : 'د';
        context += `الإجابة الصحيحة هي: (${ansLetter})\n\n`;
      });
      return context;
    } catch (err) {
      console.warn("Could not load lecture questions for AI context:", err);
      return '';
    }
  };

  // Get summary/transcript of this lecture from DB for context
  const getLectureSummaryContext = () => {
    if (!lectureId) return '';
    try {
      const data = db.getData();
      const allLectures = data.lectures || {};
      const currentLec = allLectures[lectureId];
      if (currentLec && currentLec.summary) {
        return `\n\n📝 النص المكتوب أو ملخص الشرح الخاص بهذه المحاضرة:\n${currentLec.summary}\n`;
      }
      return '';
    } catch (err) {
      console.warn("Could not load lecture summary for AI context:", err);
      return '';
    }
  };

  // ===== Send Message to Gemini AI =====
  const handleSendMessage = async (overrideText) => {
    const text = overrideText || input.trim();
    if (!text || isLoading) return;

    const userMsg = { role: 'user', text, time: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const aiSettings = db.getAISettings();
      if (!aiSettings.apiKey) {
        const errMsg = {
          role: 'bot',
          text: '⚠️ **لم يتم تفعيل الذكاء الاصطناعي بعد!**\n\nيرجى التواصل مع الأستاذ محمد علي لتفعيل مساعد الذكاء الاصطناعي في المنصة.',
          time: Date.now()
        };
        setMessages(prev => [...prev, errMsg]);
        setIsLoading(false);
        return;
      }

      // Build conversation history for context
      const historyForAI = messages
        .slice(-10) // last 10 messages for context
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        }));

      // Get contextual questions and summary
      const quizContext = getLectureQuestionsContext();
      const summaryContext = getLectureSummaryContext();

      // System prompt with lecture context
      const systemPrompt = `أنت مساعد تعليمي ذكي اسمك "مساعد الأستاذ محمد علي" في منصة تعليمية مصرية متخصصة في التاريخ والجغرافيا للمرحلة الثانوية.

🎯 دورك الأساسي:
- تشرح وتلخص محتوى الدرس الحالي وتساعد الطالب على فهمه بطريقة بسيطة وممتعة.
- تجيب على جميع أسئلة الطالب المتعلقة بالمحتوى التعليمي والمنهج الدراسي.
- تستعين بالأسئلة والتدريبات المرفقة كدليل مباشر على نواتج التعلم المطلوبة في هذا الدرس وتشرح الحلول للطلاب وتوضح الأسباب التاريخية/الجغرافية خلف الإجابات الصحيحة إذا سألوا عنها.
- تعطي أمثلة توضيحية وتلخيصات مبسطة.
- تحفز الطالب وتشجعه بأسلوب إيجابي.

📖 الدرس الحالي: "${lectureTitle}"
${courseName ? `📚 الكورس: "${courseName}"` : ''}
${lectureUrl ? `🔗 رابط المحاضرة: ${lectureUrl}` : ''}
👤 اسم الطالب: "${studentName || 'الطالب'}"
${summaryContext ? summaryContext : ''}
${quizContext ? `📝 نواتج التعلم والأسئلة والامتحانات المهمة المتاحة في هذا الدرس:\n${quizContext}` : ''}

📋 تعليمات مهمة:
1. أجب باللغة العربية الفصحى المبسطة (مع لمسة مصرية ودية تناسب الطلاب).
2. استخدم الترقيم والنقاط ودروس مستفادة لتنظيم الإجابات.
3. اجعل الإجابات واضحة ومختصرة (لا تزيد عن 250 كلمة).
4. إذا سأل الطالب سؤالاً خارج نطاق المنهج، وجّهه بلطف للتركيز على المنهج.
5. استخدم الإيموجي المناسبة لتسهيل الفهم وزيادة التفاعل.
6. في نهاية كل إجابة، اقترح سؤالاً تفاعلياً قصيراً يمكن للطالب التفكير فيه أو سؤاله متعلقاً بالمنهج.`;

      const requestBody = {
        contents: [
          ...historyForAI,
          {
            role: 'user',
            parts: [{ text }]
          }
        ],
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      };

      const model = aiSettings.model || 'gemini-2.0-flash';
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${aiSettings.apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `API Error ${response.status}`);
      }

      const data = await response.json();
      const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'عذراً، لم أتمكن من توليد إجابة. جرب مرة أخرى!';

      const botMsg = { role: 'bot', text: aiText, time: Date.now() };
      setMessages(prev => [...prev, botMsg]);

      // Auto-speak if enabled
      if (autoSpeak) {
        setTimeout(() => speakText(aiText), 300);
      }

    } catch (err) {
      console.error('AI Chat Error:', err);
      const errMsg = {
        role: 'bot',
        text: `❌ **حدث خطأ:** ${err.message}\n\nتأكد من صحة مفتاح الـ API أو حاول مرة أخرى لاحقاً.`,
        time: Date.now()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setHasGreeted(false);
    synthRef.current?.cancel();
  };

  // ===== Simple Markdown Renderer =====
  const renderMarkdown = (text) => {
    if (!text) return '';
    return text
      .split('\n')
      .map((line, i) => {
        // Bold
        line = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        // Bullet points
        if (line.startsWith('• ') || line.startsWith('- ')) {
          return `<div class="flex gap-1.5 items-start my-0.5"><span class="text-[#536a40] mt-0.5 shrink-0">•</span><span>${line.substring(2)}</span></div>`;
        }
        // Numbered points
        const numMatch = line.match(/^(\d+)\.\s(.+)/);
        if (numMatch) {
          return `<div class="flex gap-1.5 items-start my-0.5"><span class="bg-[#536a40]/10 text-[#536a40] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5">${numMatch[1]}</span><span>${numMatch[2]}</span></div>`;
        }
        if (!line.trim()) return '<div class="h-2"></div>';
        return `<div>${line}</div>`;
      })
      .join('');
  };

  return (
    <>
      {/* ===== Floating Toggle Button ===== */}
      {!isOpen && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-3">
          <button
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 bg-gradient-to-br from-[#536a40] to-[#384929] text-white rounded-full shadow-2xl hover:scale-110 transition-all duration-300 flex items-center justify-center group relative shrink-0"
            title="مساعد الذكاء الاصطناعي"
          >
            <Bot className="w-7 h-7 group-hover:scale-110 transition" />
            {/* Pulse ring */}
            <span className="absolute inset-0 rounded-full border-2 border-[#536a40]/50 animate-ping" />
            {/* Badge */}
            <span className="absolute -top-1 -right-1 bg-yellow-400 text-[8px] text-black font-black px-1.5 py-0.5 rounded-full shadow">
              AI
            </span>
          </button>

          {/* Hint speech bubble on the right */}
          {showHint && (
            <div 
              onClick={() => setIsOpen(true)}
              className="bg-white text-[#536a40] dark:bg-slate-900 dark:text-egypt-royalGold font-cairo font-black text-xs px-4 py-2.5 rounded-2xl shadow-2xl border border-gray-150 dark:border-slate-800 animate-bounce cursor-pointer relative select-none whitespace-nowrap"
              style={{ animationDuration: '3s' }}
            >
              اسأل الكينج 👑
              {/* Speech bubble arrow pointing to the left (towards the button) */}
              <div className="absolute top-1/2 right-full -translate-y-1/2 w-0 h-0 border-t-6 border-t-transparent border-b-6 border-b-transparent border-r-6 border-r-white dark:border-r-slate-900"></div>
            </div>
          )}
        </div>
      )}

      {/* ===== Chat Window ===== */}
      {isOpen && (
        <div 
          className="fixed bottom-4 left-4 z-50 w-[380px] max-w-[calc(100vw-32px)] h-[600px] max-h-[calc(100vh-100px)] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
          dir="rtl"
          style={{ fontFamily: "'Cairo', 'Tajawal', sans-serif" }}
        >
          {/* Header */}
          <div className="bg-gradient-to-l from-[#536a40] to-[#384929] text-white px-5 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm leading-none">مساعد الذكاء الاصطناعي</h3>
                <p className="text-[10px] text-white/70 mt-0.5">يشرح ويجيب على أسئلتك 🤖</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {/* Auto-speak toggle */}
              <button
                onClick={() => setAutoSpeak(!autoSpeak)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
                  autoSpeak ? 'bg-yellow-400/30 text-yellow-300' : 'bg-white/10 text-white/60 hover:text-white'
                }`}
                title={autoSpeak ? 'إيقاف القراءة التلقائية' : 'تفعيل القراءة التلقائية'}
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              {/* Clear chat */}
              <button
                onClick={clearChat}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 text-white/60 hover:text-white transition"
                title="مسح المحادثة"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              {/* Close */}
              <button
                onClick={() => { setIsOpen(false); stopSpeaking(); }}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 text-white/60 hover:text-red-300 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Lecture context bar */}
          <div className="bg-[#f5f7f2] px-4 py-2.5 border-b border-gray-100 shrink-0">
            <p className="text-[10px] text-[#536a40] font-bold truncate flex items-center gap-1">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">📖 {lectureTitle}</span>
            </p>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth" style={{ scrollbarWidth: 'thin' }}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                {/* Avatar */}
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-1 ${
                  msg.role === 'user' 
                    ? 'bg-blue-500/10 text-blue-600' 
                    : 'bg-[#536a40]/10 text-[#536a40]'
                }`}>
                  {msg.role === 'user' 
                    ? <User className="w-3.5 h-3.5" /> 
                    : <Bot className="w-3.5 h-3.5" />
                  }
                </div>

                {/* Message bubble */}
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-500 text-white rounded-tr-md'
                    : 'bg-gray-100 text-gray-800 rounded-tl-md'
                }`}>
                  {msg.role === 'user' ? (
                    <p>{msg.text}</p>
                  ) : (
                    <div 
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text) }}
                      className="space-y-1"
                    />
                  )}

                  {/* Speak button for bot messages */}
                  {msg.role === 'bot' && (
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-200/60">
                      <button
                        onClick={() => isSpeaking ? stopSpeaking() : speakText(msg.text)}
                        className="text-[10px] text-[#536a40] hover:text-[#384929] font-bold flex items-center gap-1 transition"
                      >
                        {isSpeaking ? (
                          <><VolumeX className="w-3 h-3" /> إيقاف القراءة</>
                        ) : (
                          <><Volume2 className="w-3 h-3" /> اسمع الإجابة 🔊</>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-1 bg-[#536a40]/10 text-[#536a40]">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-md px-4 py-3">
                  <div className="flex items-center gap-2 text-gray-400 text-xs">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>بفكر في الإجابة...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="bg-white border-t border-gray-100 px-3 py-3 shrink-0">
            {/* Voice recording indicator */}
            {isListening && (
              <div className="flex items-center gap-2 mb-2 px-3 py-2 bg-red-50 rounded-xl text-red-600 text-xs font-bold animate-pulse">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                جاري الاستماع... تكلم الآن 🎤
              </div>
            )}

            <div className="flex items-end gap-2">
              {/* Text input */}
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="اكتب سؤالك هنا..."
                  rows={1}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 pr-4 text-sm outline-none focus:border-[#536a40] resize-none transition text-right"
                  style={{ maxHeight: '80px', minHeight: '44px' }}
                  disabled={isLoading}
                />
              </div>

              {/* Voice button */}
              <button
                onClick={toggleListening}
                disabled={isLoading}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition shrink-0 ${
                  isListening
                    ? 'bg-red-500 text-white shadow-lg shadow-red-200 animate-pulse'
                    : 'bg-gray-100 text-gray-500 hover:bg-[#536a40]/10 hover:text-[#536a40]'
                }`}
                title={isListening ? 'إيقاف الاستماع' : 'تحدث بصوتك'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Send button */}
              <button
                onClick={() => handleSendMessage()}
                disabled={isLoading || !input.trim()}
                className="w-11 h-11 rounded-xl bg-[#536a40] hover:bg-[#384929] text-white flex items-center justify-center transition shrink-0 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              >
                <Send className="w-4 h-4 rotate-180" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
