import { useState } from 'react'
import {
  Sparkles,
  MessageSquare,
  Layers,
  HelpCircle,
  FileText,
  Send,
  RotateCw,
  Brain,
  Zap,
  ArrowRight,
  BookOpen,
  Upload,
  Image as ImageIcon,
  Link2,
  X,
  HelpCircle as QuestionIcon
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { aiService } from '../services/aiService'
import { db } from '../services/db'
import { readUploadedStudyFile } from '../utils/docExtractor'
import toast from 'react-hot-toast'

const SAMPLE_STUDY_DOCUMENTS = [
  {
    id: 'doc-1',
    title: 'Quantum Mechanics — State Vectors & Tunneling PDF',
    category: 'Physics',
    content: `## Quantum State Vectors & Potential Barrier Tunneling

The quantum state of a physical system is represented by a complex wave function \\(\\Psi(x,t)\\). 

### Key Equation: Time-Dependent Schrödinger Equation
$$i\\hbar \\frac{\\partial}{\\partial t} \\Psi(x,t) = \\left[ -\\frac{\\hbar^2}{2m} \\nabla^2 + V(x,t) \\right] \\Psi(x,t)$$

### Tunneling Probability
When a particle encounters a potential energy barrier of height \\(V_0 > E\\) and width \\(L\\), the transmission coefficient \\(T\\) is approximately given by:
$$T \\approx e^{-2 k L}$$
where \\(k = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}\\).

**Real-world Applications**: Scanning Tunneling Microscopes (STM), Flash Memory chips, and Nuclear Fusion in Stars!`
  },
  {
    id: 'doc-2',
    title: 'Attention Mechanisms in Deep Neural Networks',
    category: 'Computer Science',
    content: `## Scaled Dot-Product & Multi-Head Self-Attention

Self-attention allows deep neural networks to dynamically assign weights to different sequence tokens regardless of distance.

### Scaled Dot-Product Attention Formula
$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left( \\frac{Q K^T}{\\sqrt{d_k}} \\right) V$$

### Multi-Head Attention
Instead of performing a single attention function, Multi-Head Attention maps queries, keys, and values to $h$ different linear projections:
$$\\text{MultiHead}(Q, K, V) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_h) W^O$$
where \\(\\text{head}_i = \\text{Attention}(Q W_i^Q, K W_i^K, V W_i^V)\\).`
  }
]

export default function AIAssistantPage() {
  const [activeTab, setActiveTab] = useState('tutor') // 'tutor' | 'flashcards' | 'quiz' | 'summarizer' | 'reader'

  // Tab 1: AI Tutor Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      content: `### 👋 Hi there! I'm StudyBot, your personal AI Tutor.
How can I help you master your subjects today? 

Try asking me:
- *"Explain Quantum Tunneling with a simple analogy"*
- *"How does Multi-Head Attention work in Transformers?"*
- *"Give me a step-by-step solution to Michaelis-Menten Kinetics"*`
    }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  // Tab 2: Flashcards State
  const [fcTopic, setFcTopic] = useState('Quantum Physics & Wave Mechanics')
  const [fcDeck, setFcDeck] = useState([])
  const [fcCurrentIndex, setFcCurrentIndex] = useState(0)
  const [fcFlipped, setFcFlipped] = useState(false)
  const [fcLoading, setFcLoading] = useState(false)

  // Tab 3: Quiz State
  const [quizTopic, setQuizTopic] = useState('Computer Science & Machine Learning')
  const [quizQuestions, setQuizQuestions] = useState([])
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [quizLoading, setQuizLoading] = useState(false)

  // Tab 4: Summarizer State
  const [summaryInput, setSummaryInput] = useState('')
  const [summaryMeta, setSummaryMeta] = useState({ title: 'Lecture Notes', fileType: 'text', previewUrl: null, imageBase64: null, mimeType: null, sourceUrl: null })
  const [summaryLinkInput, setSummaryLinkInput] = useState('')
  const [summaryLinkLoading, setSummaryLinkLoading] = useState(false)
  const [summaryOutput, setSummaryOutput] = useState('')
  const [summaryQuestion, setSummaryQuestion] = useState('')
  const [summaryAnswer, setSummaryAnswer] = useState('')
  const [summaryLoading, setSummaryLoading] = useState(false)

  // Tab 5: Document Reader State
  const [selectedDoc, setSelectedDoc] = useState(SAMPLE_STUDY_DOCUMENTS[0])
  const [docMode, setDocMode] = useState('sample') // 'sample' | 'upload' | 'paste' | 'link'
  const [uploadedDoc, setUploadedDoc] = useState(null) // { title, fileType, content, previewUrl, imageBase64, mimeType, sourceUrl, kind }
  const [customDocTitle, setCustomDocTitle] = useState('')
  const [customDocText, setCustomDocText] = useState('')
  const [linkUrlInput, setLinkUrlInput] = useState('')
  const [linkFetching, setLinkFetching] = useState(false)
  const [docChatMessages, setDocChatMessages] = useState([])
  const [docQuestionInput, setDocQuestionInput] = useState('')
  const [docAiLoading, setDocAiLoading] = useState(false)

  // Tab 6: Study Plan Generator State
  const [planSubject, setPlanSubject] = useState('Quantum Physics Final Exam')
  const [planDays, setPlanDays] = useState(7)
  const [planOutput, setPlanOutput] = useState('')
  const [planLoading, setPlanLoading] = useState(false)

  // ── HANDLERS ──

  // AI Tutor Chat
  const handleSendChat = async (e) => {
    if (e) e.preventDefault()
    if (!chatInput.trim() || chatLoading) return

    const userMsg = chatInput
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setChatLoading(true)

    try {
      const response = await aiService.askAITutor(userMsg)
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }])
      db.recordAiUsage()
    } catch (err) {
      toast.error('AI Tutor error, please try again')
    } finally {
      setChatLoading(false)
    }
  }

  // Flashcards Generator
  const handleGenerateFlashcards = async (e) => {
    if (e) e.preventDefault()
    if (!fcTopic.trim() || fcLoading) return
    setFcLoading(true)
    try {
      const cards = await aiService.generateFlashcards(fcTopic)
      setFcDeck(cards)
      setFcCurrentIndex(0)
      setFcFlipped(false)
      await db.createFlashcardDeck({ topic: fcTopic, cards })
      db.recordAiUsage()
      toast.success(`Generated ${cards.length} flashcards for "${fcTopic}"!`)
    } catch (err) {
      toast.error('Failed to generate flashcards')
    } finally {
      setFcLoading(false)
    }
  }

  // Quiz Generator
  const handleGenerateQuiz = async (e) => {
    if (e) e.preventDefault()
    if (!quizTopic.trim() || quizLoading) return
    setQuizLoading(true)
    setQuizSubmitted(false)
    setQuizAnswers({})
    try {
      const q = await aiService.generateQuiz(quizTopic)
      setQuizQuestions(q)
      db.recordAiUsage()
      toast.success(`Generated 5-question Quiz on "${quizTopic}"!`)
    } catch (err) {
      toast.error('Failed to generate quiz')
    } finally {
      setQuizLoading(false)
    }
  }

  // Summarizer (supports Text, PDF, DOC/DOCX, Photo, YouTube & Website Links)
  const handleSummaryFileUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = await readUploadedStudyFile(file)
      setSummaryInput(parsed.content || '')
      setSummaryMeta({
        title: parsed.title,
        fileType: parsed.fileType,
        previewUrl: parsed.previewUrl || null,
        imageBase64: parsed.imageBase64 || null,
        mimeType: parsed.mimeType || null,
        sourceUrl: null
      })
      setSummaryAnswer('')
      if (parsed.emptyNotice) {
        toast(parsed.emptyNotice)
      } else {
        setSummaryLoading(true)
        try {
          const result = await aiService.summarizeNote(parsed.content, parsed)
          setSummaryOutput(result)
          db.recordAiUsage()
          toast.success(`Summarized "${parsed.title}"!`)
        } finally {
          setSummaryLoading(false)
        }
      }
    } catch {
      toast.error('Could not read the selected file.')
    }
  }

  const handleSummaryFetchLink = async (e) => {
    e.preventDefault()
    if (!summaryLinkInput.trim() || summaryLinkLoading) return
    setSummaryLinkLoading(true)
    setSummaryAnswer('')
    try {
      const extracted = await db.extractUrlContent(summaryLinkInput.trim())
      setSummaryInput(extracted.content || '')
      setSummaryMeta({
        title: extracted.title,
        fileType: extracted.kind,
        previewUrl: null,
        imageBase64: null,
        mimeType: null,
        sourceUrl: extracted.sourceUrl
      })
      setSummaryLoading(true)
      const result = await aiService.summarizeNote(extracted.content, { title: extracted.title, fileType: extracted.kind })
      setSummaryOutput(result)
      db.recordAiUsage()
      toast.success(`Summarized "${extracted.title}"!`)
    } catch (err) {
      toast.error(err.message || 'Could not fetch that URL')
    } finally {
      setSummaryLinkLoading(false)
      setSummaryLoading(false)
    }
  }

  const handleSummarize = async (e) => {
    if (e) e.preventDefault()
    if ((!summaryInput.trim() && !summaryMeta.imageBase64) || summaryLoading) return
    setSummaryLoading(true)
    setSummaryAnswer('')
    try {
      const result = await aiService.summarizeNote(summaryInput, summaryMeta)
      setSummaryOutput(result)
      db.recordAiUsage()
      toast.success('Summary generated!')
    } catch {
      toast.error('Failed to summarize material')
    } finally {
      setSummaryLoading(false)
    }
  }

  const handleSummaryQuestion = async (e) => {
    e.preventDefault()
    if (!summaryQuestion.trim() || summaryLoading) return
    setSummaryLoading(true)
    try {
      const ans = await aiService.answerDocumentQuestion({
        title: summaryMeta.title || 'Study Material',
        content: summaryInput,
        question: summaryQuestion.trim(),
        imageBase64: summaryMeta.imageBase64,
        mimeType: summaryMeta.mimeType,
        fileType: summaryMeta.fileType
      })
      setSummaryAnswer(ans)
      setSummaryQuestion('')
      db.recordAiUsage()
    } catch {
      toast.error('Could not answer question')
    } finally {
      setSummaryLoading(false)
    }
  }

  // Document Reader File Upload & ChatGPT-style Q&A
  const getActiveDocPayload = () => {
    const title = (docMode === 'upload' || docMode === 'link')
      ? (uploadedDoc?.title || 'Uploaded Content')
      : docMode === 'paste'
        ? (customDocTitle.trim() || 'Pasted Study Notes')
        : (selectedDoc?.title || 'Study Document')

    const content = (docMode === 'upload' || docMode === 'link')
      ? (uploadedDoc?.content || '')
      : docMode === 'paste'
        ? customDocText
        : (selectedDoc?.content || '')

    return {
      title,
      content,
      imageBase64: docMode === 'upload' ? uploadedDoc?.imageBase64 : null,
      mimeType: docMode === 'upload' ? uploadedDoc?.mimeType : null,
      fileType: docMode === 'upload' ? (uploadedDoc?.fileType || 'text') : 'text'
    }
  }

  const handleFetchLink = async (e) => {
    e.preventDefault()
    if (!linkUrlInput.trim() || linkFetching) return
    setLinkFetching(true)
    setDocChatMessages([])
    try {
      const extracted = await db.extractUrlContent(linkUrlInput.trim())
      setUploadedDoc({
        title: extracted.title,
        fileType: extracted.kind === 'youtube' ? 'youtube' : 'website',
        sourceUrl: extracted.sourceUrl,
        hasTranscript: extracted.hasTranscript,
        content: extracted.content
      })
      setDocMode('link')
      toast.success(
        extracted.kind === 'youtube'
          ? `Loaded YouTube video${extracted.hasTranscript ? ' + transcript' : ''}! Analyzing...`
          : 'Loaded website content! Analyzing...'
      )
      setDocAiLoading(true)
      try {
        const ans = await aiService.analyzeStudyDocument({
          title: extracted.title,
          content: extracted.content,
          fileType: 'text'
        })
        setDocChatMessages([{ role: 'assistant', content: ans }])
        db.recordAiUsage()
      } finally {
        setDocAiLoading(false)
      }
    } catch (err) {
      toast.error(err.message || 'Could not extract content from that URL')
    } finally {
      setLinkFetching(false)
    }
  }

  const handleDocFileUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = await readUploadedStudyFile(file)
      setUploadedDoc(parsed)
      setDocMode('upload')
      setDocChatMessages([])
      if (parsed.emptyNotice) {
        toast(parsed.emptyNotice)
      } else {
        toast.success(`Loaded "${parsed.title}"! Analyzing in simple English...`)
        setDocAiLoading(true)
        try {
          const ans = await aiService.analyzeStudyDocument({
            title: parsed.title,
            content: parsed.content,
            imageBase64: parsed.imageBase64,
            mimeType: parsed.mimeType,
            fileType: parsed.fileType
          })
          setDocChatMessages([{ role: 'assistant', content: ans }])
          db.recordAiUsage()
        } finally {
          setDocAiLoading(false)
        }
      }
    } catch {
      toast.error('Could not read the selected file.')
    }
  }

  const handleAskAboutDoc = async (customPrompt = null) => {
    const payload = getActiveDocPayload()
    if (!payload.content.trim() && !payload.imageBase64) {
      toast.error('Please upload a PDF, Doc, Photo, or paste some text first!')
      return
    }

    const questionText = typeof customPrompt === 'string'
      ? customPrompt.trim()
      : 'Explain this in simple English with examples.'

    setDocAiLoading(true)
    const nextHistory = typeof customPrompt === 'string'
      ? [...docChatMessages, { role: 'user', content: questionText }]
      : docChatMessages

    if (typeof customPrompt === 'string') {
      setDocChatMessages(nextHistory)
      setDocQuestionInput('')
    }

    try {
      const ans = typeof customPrompt === 'string'
        ? await aiService.answerDocumentQuestion({
            ...payload,
            question: questionText,
            history: docChatMessages
          })
        : await aiService.analyzeStudyDocument(payload)

      setDocChatMessages([...nextHistory, { role: 'assistant', content: ans }])
      db.recordAiUsage()
    } catch {
      toast.error('Failed to analyze document')
    } finally {
      setDocAiLoading(false)
    }
  }

  const handleGenerateStudyPlan = async (e) => {
    e.preventDefault()
    if (!planSubject.trim() || planLoading) return
    setPlanLoading(true)
    try {
      const plan = await aiService.generateStudyPlan(planSubject, planDays)
      setPlanOutput(plan)
      db.recordAiUsage()
      toast.success('Personalized study plan generated!')
    } catch {
      toast.error('Failed to generate study plan')
    } finally {
      setPlanLoading(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: '1.75rem' }}>
      {/* ── PAGE HEADER ── */}
      <div className="card" style={{ padding: '1.5rem', background: 'var(--gradient-soft)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--gradient-brand)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}>
            <Sparkles size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>AI Study Toolkit</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Ask questions, generate flashcards, take interactive quizzes, summarize notes, and build custom exam study roadmaps.
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="tabs-header" style={{ marginBottom: 0, marginTop: '1.25rem' }}>
          <button type="button" onClick={() => setActiveTab('tutor')} className={`tab-btn ${activeTab === 'tutor' ? 'active' : ''}`}>
            <MessageSquare size={16} style={{ display: 'inline', marginRight: 6 }} /> AI Tutor Chat
          </button>
          <button type="button" onClick={() => setActiveTab('flashcards')} className={`tab-btn ${activeTab === 'flashcards' ? 'active' : ''}`}>
            <Layers size={16} style={{ display: 'inline', marginRight: 6 }} /> Flashcard Generator
          </button>
          <button type="button" onClick={() => setActiveTab('quiz')} className={`tab-btn ${activeTab === 'quiz' ? 'active' : ''}`}>
            <HelpCircle size={16} style={{ display: 'inline', marginRight: 6 }} /> Interactive Quiz
          </button>
          <button type="button" onClick={() => setActiveTab('summarizer')} className={`tab-btn ${activeTab === 'summarizer' ? 'active' : ''}`}>
            <FileText size={16} style={{ display: 'inline', marginRight: 6 }} /> Note Summarizer
          </button>
          <button type="button" onClick={() => setActiveTab('reader')} className={`tab-btn ${activeTab === 'reader' ? 'active' : ''}`}>
            <BookOpen size={16} style={{ display: 'inline', marginRight: 6 }} /> Smart Doc Reader
          </button>
          <button type="button" onClick={() => setActiveTab('studyplan')} className={`tab-btn ${activeTab === 'studyplan' ? 'active' : ''}`}>
            <Zap size={16} style={{ display: 'inline', marginRight: 6 }} /> Exam Study Planner
          </button>
        </div>
      </div>

      {/* ── TAB 1: AI TUTOR CHAT ── */}
      {activeTab === 'tutor' && (
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: 580 }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 0.75rem', display: 'flex', flexDirection: 'column', gap: 18 }}>
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                {msg.role === 'assistant' && (
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-3)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                    <Brain size={18} />
                  </div>
                )}
                <div
                  className="ai-markdown"
                  style={{
                    maxWidth: '78%',
                    padding: '16px 22px',
                    borderRadius: 16,
                    background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-primary)',
                    color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                    border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                    fontSize: '0.925rem',
                    lineHeight: 1.65
                  }}
                >
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            ))}

            {chatLoading && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-3)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Brain size={18} />
                </div>
                <div style={{ background: 'var(--bg-primary)', padding: '12px 18px', borderRadius: 16, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  StudyBot is thinking...
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 10, marginTop: '1.25rem' }}>
            <input
              className="input"
              placeholder="Ask StudyBot any study or concept question..."
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
            />
            <button type="submit" disabled={chatLoading} className="btn btn-primary">
              <Send size={16} /> Ask AI
            </button>
          </form>
        </div>
      )}

      {/* ── TAB 2: FLASHCARD GENERATOR & 3D FLIP PLAYER ── */}
      {activeTab === 'flashcards' && (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Generate Flashcard Deck</h3>
            <form onSubmit={handleGenerateFlashcards} style={{ display: 'flex', gap: 10 }}>
              <input
                className="input"
                placeholder="Enter topic or subject (e.g., Organic Chemistry, Calculus Derivatives)"
                value={fcTopic}
                onChange={e => setFcTopic(e.target.value)}
              />
              <button type="submit" disabled={fcLoading} className="btn btn-primary">
                <Zap size={16} /> {fcLoading ? 'Generating...' : 'Generate Deck'}
              </button>
            </form>
          </div>

          {fcDeck.length > 0 && (
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <span className="badge badge-accent">Card {fcCurrentIndex + 1} of {fcDeck.length}</span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Click card to flip 🔄</span>
              </div>

              {/* 3D Flip Card */}
              <div
                onClick={() => setFcFlipped(p => !p)}
                style={{
                  minHeight: 220,
                  background: fcFlipped ? 'var(--accent-soft)' : 'var(--bg-primary)',
                  border: '2px solid ' + (fcFlipped ? 'var(--accent)' : 'var(--border)'),
                  borderRadius: 'var(--radius-lg)',
                  padding: '2.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: 'var(--shadow-md)',
                  marginBottom: '1.5rem'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: 8 }}>
                    {fcFlipped ? 'ANSWER' : 'QUESTION'}
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, lineHeight: 1.5 }}>
                    {fcFlipped ? fcDeck[fcCurrentIndex]?.answer : fcDeck[fcCurrentIndex]?.question}
                  </div>
                </div>
              </div>

              {/* Card Nav Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  type="button"
                  disabled={fcCurrentIndex === 0}
                  onClick={() => { setFcCurrentIndex(c => c - 1); setFcFlipped(false) }}
                  className="btn btn-secondary"
                >
                  Previous
                </button>
                <button type="button" onClick={() => setFcFlipped(p => !p)} className="btn btn-ghost">
                  <RotateCw size={16} /> Flip Card
                </button>
                <button
                  type="button"
                  disabled={fcCurrentIndex === fcDeck.length - 1}
                  onClick={() => { setFcCurrentIndex(c => c + 1); setFcFlipped(false) }}
                  className="btn btn-primary"
                >
                  Next Card <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: INTERACTIVE QUIZ MASTER ── */}
      {activeTab === 'quiz' && (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Generate Practice Quiz</h3>
            <form onSubmit={handleGenerateQuiz} style={{ display: 'flex', gap: 10 }}>
              <input
                className="input"
                placeholder="Enter topic for quiz (e.g. Cell Biology, Linear Algebra)"
                value={quizTopic}
                onChange={e => setQuizTopic(e.target.value)}
              />
              <button type="submit" disabled={quizLoading} className="btn btn-primary">
                <Brain size={16} /> {quizLoading ? 'Generating...' : 'Start Quiz'}
              </button>
            </form>
          </div>

          {quizQuestions.length > 0 && (
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Practice Quiz: {quizTopic}</h3>
                <span className="badge badge-purple">{quizQuestions.length} Questions</span>
              </div>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {quizQuestions.map((q, qIdx) => {
                  const isCorrect = quizAnswers[qIdx] === q.answerIndex
                  return (
                    <div key={qIdx} style={{ padding: '1.25rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 12 }}>
                        {qIdx + 1}. {q.question}
                      </div>

                      <div style={{ display: 'grid', gap: 8 }}>
                        {q.options.map((opt, optIdx) => {
                          const selected = quizAnswers[qIdx] === optIdx
                          return (
                            <label
                              key={optIdx}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                                padding: '10px 14px',
                                background: selected ? 'var(--accent-soft)' : 'var(--bg-card)',
                                border: '1px solid ' + (selected ? 'var(--accent)' : 'var(--border)'),
                                borderRadius: 'var(--radius-sm)',
                                cursor: 'pointer',
                                fontSize: '0.875rem'
                              }}
                            >
                              <input
                                type="radio"
                                name={`q-${qIdx}`}
                                checked={selected}
                                onChange={() => !quizSubmitted && setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }))}
                                disabled={quizSubmitted}
                                style={{ accentColor: 'var(--accent)' }}
                              />
                              {opt}
                            </label>
                          )
                        })}
                      </div>

                      {quizSubmitted && (
                        <div style={{ marginTop: 12, padding: 10, borderRadius: 8, background: isCorrect ? 'var(--accent-2-soft)' : 'var(--accent-soft)', color: isCorrect ? 'var(--accent-2)' : 'var(--accent)', fontSize: '0.85rem', fontWeight: 600 }}>
                          {isCorrect ? '✅ Correct! ' : '❌ Incorrect. '}
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {!quizSubmitted ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuizSubmitted(true)
                    toast.success('Quiz submitted! Check your score below.')
                  }}
                  className="btn btn-primary"
                  style={{ marginTop: '1.5rem', width: '100%', padding: '12px' }}
                >
                  Submit Answers & Grade
                </button>
              ) : (
                <div style={{ marginTop: '1.5rem', padding: '1.25rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                    Your Score: {Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizQuestions[k].answerIndex).length} / {quizQuestions.length}
                  </h3>
                  <button type="button" onClick={handleGenerateQuiz} className="btn btn-secondary" style={{ marginTop: 12 }}>
                    Try Another Quiz
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 4: NOTE SUMMARIZER ── */}
      {activeTab === 'summarizer' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Add Notes, PDF, Doc, Photo, or Link</h3>
              <label className="btn btn-secondary" style={{ fontSize: '0.76rem', padding: '6px 11px', cursor: 'pointer' }}>
                <Upload size={14} /> Upload PDF / Doc / Photo
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.md,.csv,.json,image/*"
                  onChange={handleSummaryFileUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            <form onSubmit={handleSummaryFetchLink} style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                type="url"
                placeholder="Or paste YouTube video / Website link (https://...)"
                value={summaryLinkInput}
                onChange={e => setSummaryLinkInput(e.target.value)}
                style={{ fontSize: '0.84rem' }}
              />
              <button type="submit" disabled={summaryLinkLoading} className="btn btn-secondary" style={{ flexShrink: 0, fontSize: '0.8rem' }}>
                <Link2 size={14} /> {summaryLinkLoading ? 'Fetching...' : 'Fetch Link'}
              </button>
            </form>

            {summaryMeta.previewUrl && (
              <div style={{ textAlign: 'center', background: 'var(--bg-primary)', borderRadius: 10, border: '1px solid var(--border)', padding: 8 }}>
                <img src={summaryMeta.previewUrl} alt={summaryMeta.title} style={{ maxHeight: 140, maxWidth: '100%', borderRadius: 8, objectFit: 'contain' }} />
              </div>
            )}

            <textarea
              className="input"
              rows={9}
              placeholder="Paste raw textbook excerpt, lecture notes, or upload a file/link above..."
              value={summaryInput}
              onChange={e => setSummaryInput(e.target.value)}
              style={{ flex: 1, resize: 'vertical', lineHeight: 1.55 }}
            />
            <button
              type="button"
              onClick={handleSummarize}
              disabled={summaryLoading}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              <Sparkles size={16} /> {summaryLoading ? 'Summarizing...' : 'Summarize in Simple English'}
            </button>
          </div>

          <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.9rem', maxHeight: 580, overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>AI Summary & Answers</h3>
            {summaryOutput ? (
              <>
                <div className="ai-markdown" style={{ fontSize: '0.9rem', lineHeight: 1.65, padding: '0.25rem 0.4rem' }}>
                  <ReactMarkdown>{summaryOutput}</ReactMarkdown>
                </div>

                {summaryAnswer && (
                  <div className="ai-markdown" style={{ padding: '0.9rem 1.1rem', background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-blue)', fontSize: '0.88rem' }}>
                    <ReactMarkdown>{summaryAnswer}</ReactMarkdown>
                  </div>
                )}

                <form onSubmit={handleSummaryQuestion} style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 8 }}>
                  <input
                    className="input"
                    placeholder="Ask a follow-up question about this..."
                    value={summaryQuestion}
                    onChange={e => setSummaryQuestion(e.target.value)}
                  />
                  <button type="submit" disabled={summaryLoading} className="btn btn-primary">
                    <Send size={15} /> Ask
                  </button>
                </form>
              </>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontStyle: 'italic', margin: 'auto', textAlign: 'center', lineHeight: 1.6 }}>
                Upload a PDF, Word Doc, Photo, YouTube/Website link, or paste notes on the left to get a simple-English summary and ask questions.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 5: SMART DOCUMENT READER ── */}
      {activeTab === 'reader' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.5rem', minHeight: 540, display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Study Doc, PDF, Photo & Text Reader</h3>
              <button type="button" onClick={handleAskAboutDoc} disabled={docAiLoading} className="btn btn-primary" style={{ fontSize: '0.8rem' }}>
                <Sparkles size={14} /> {docAiLoading ? 'Analyzing...' : 'Explain in Simple English'}
              </button>
            </div>

            {/* Source Controls: Upload File / Paste Text / Sample */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <label className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '7px 12px', cursor: 'pointer' }}>
                <Upload size={14} /> Upload PDF / Doc / Photo
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.md,.csv,.json,image/*"
                  onChange={handleDocFileUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setDocMode('paste')
                  setDocChatMessages([])
                }}
                className={`btn ${docMode === 'paste' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.78rem', padding: '7px 12px' }}
              >
                <FileText size={14} /> Paste / Type Text
              </button>
              <button
                type="button"
                onClick={() => {
                  setDocMode('link')
                }}
                className={`btn ${docMode === 'link' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.78rem', padding: '7px 12px' }}
              >
                <Link2 size={14} /> YouTube / Website Link
              </button>
              {docMode !== 'sample' && (
                <button
                  type="button"
                  onClick={() => {
                    setDocMode('sample')
                    setUploadedDoc(null)
                    setDocChatMessages([])
                  }}
                  className="btn btn-ghost"
                  style={{ fontSize: '0.76rem', padding: '6px 10px' }}
                >
                  Use Sample
                </button>
              )}
            </div>

            {/* Input / Preview Area */}
            {docMode === 'upload' && uploadedDoc && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--accent-soft)', borderRadius: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)' }}>
                    {uploadedDoc.fileType === 'image' ? <ImageIcon size={15} /> : <FileText size={15} />}
                    <span>{uploadedDoc.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedDoc(null)
                      setDocMode('paste')
                    }}
                    style={{ color: 'var(--text-muted)' }}
                    title="Remove file"
                  >
                    <X size={15} />
                  </button>
                </div>

                {uploadedDoc.fileType === 'image' && uploadedDoc.previewUrl && (
                  <div style={{ textAlign: 'center', background: 'var(--bg-primary)', borderRadius: 12, border: '1px solid var(--border)', padding: 10 }}>
                    <img
                      src={uploadedDoc.previewUrl}
                      alt={uploadedDoc.title}
                      style={{ maxHeight: 220, maxWidth: '100%', borderRadius: 8, objectFit: 'contain' }}
                    />
                  </div>
                )}

                <textarea
                  className="input"
                  rows={uploadedDoc.fileType === 'image' ? 4 : 12}
                  value={uploadedDoc.content}
                  onChange={(e) => setUploadedDoc(prev => ({ ...prev, content: e.target.value }))}
                  placeholder={
                    uploadedDoc.fileType === 'image'
                      ? 'Optional: Add a short note or question about this photo (e.g. "Explain this diagram")...'
                      : 'Extracted text appears here. You can also edit or add notes before analyzing...'
                  }
                  style={{ flex: 1, resize: 'vertical', lineHeight: 1.6, fontSize: '0.86rem' }}
                />
              </div>
            )}

            {docMode === 'paste' && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input
                  className="input"
                  placeholder="Topic or document title (optional, e.g. Photosynthesis Notes)"
                  value={customDocTitle}
                  onChange={(e) => setCustomDocTitle(e.target.value)}
                />
                <textarea
                  className="input"
                  style={{ flex: 1, minHeight: 280, resize: 'vertical', lineHeight: 1.6, fontSize: '0.88rem' }}
                  placeholder="Paste any paragraph, lecture notes, PDF text, or study question here..."
                  value={customDocText}
                  onChange={(e) => setCustomDocText(e.target.value)}
                />
              </div>
            )}

            {docMode === 'link' && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <form onSubmit={handleFetchLink} style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="input"
                    type="url"
                    required
                    placeholder="Paste YouTube video URL or website link (https://...)"
                    value={linkUrlInput}
                    onChange={(e) => setLinkUrlInput(e.target.value)}
                  />
                  <button type="submit" disabled={linkFetching} className="btn btn-primary" style={{ flexShrink: 0 }}>
                    {linkFetching ? 'Fetching...' : 'Fetch & Analyze'}
                  </button>
                </form>

                {uploadedDoc && (uploadedDoc.fileType === 'youtube' || uploadedDoc.fileType === 'website') && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--accent-soft)', borderRadius: 10, gap: 8 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {uploadedDoc.fileType === 'youtube' ? '📺 YouTube:' : '🌐 Website:'} {uploadedDoc.title}
                      </div>
                      {uploadedDoc.sourceUrl && (
                        <a href={uploadedDoc.sourceUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-2)', flexShrink: 0 }}>
                          Open Link
                        </a>
                      )}
                    </div>
                    <textarea
                      className="input"
                      style={{ flex: 1, minHeight: 240, resize: 'vertical', lineHeight: 1.6, fontSize: '0.85rem' }}
                      value={uploadedDoc.content}
                      onChange={(e) => setUploadedDoc(prev => ({ ...prev, content: e.target.value }))}
                      placeholder="Extracted transcript or website text appears here..."
                    />
                  </>
                )}
              </div>
            )}

            {docMode === 'sample' && (
              <div className="ai-markdown" style={{ flex: 1, overflowY: 'auto', padding: '1.15rem 1.35rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                <ReactMarkdown>{selectedDoc?.content}</ReactMarkdown>
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '1.5rem', height: 580, display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Ask AI About Your Upload</h3>
              {docChatMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDocChatMessages([])}
                  className="btn btn-ghost"
                  style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                >
                  Clear Chat
                </button>
              )}
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 0.6rem', display: 'flex', flexDirection: 'column', gap: 14, background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              {docChatMessages.length === 0 ? (
                <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', padding: '1.5rem', lineHeight: 1.6 }}>
                  Upload a <strong>PDF, Word Doc, Photo</strong>, or <strong>paste text</strong> on the left, then ask any question below or click <strong>"Explain in Simple English"</strong>.
                </div>
              ) : (
                docChatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                      justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                    }}
                  >
                    {msg.role === 'assistant' && (
                      <div style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--accent-3)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                        <Brain size={16} />
                      </div>
                    )}
                    <div
                      className="ai-markdown"
                      style={{
                        maxWidth: '85%',
                        padding: '12px 16px',
                        borderRadius: 14,
                        background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-card-solid)',
                        color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                        border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                        fontSize: '0.88rem',
                        lineHeight: 1.6
                      }}
                    >
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                ))
              )}

              {docAiLoading && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '6px 10px' }}>
                  Analyzing your uploaded material...
                </div>
              )}
            </div>

            {/* Quick Prompt Pills */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                'Summarize in simple English',
                'Give 2 real-life examples',
                'Make 3 quiz questions',
                'Explain the hardest part'
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={docAiLoading}
                  onClick={() => handleAskAboutDoc(q)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.73rem', padding: '5px 10px', borderRadius: 99 }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* ChatGPT-style Ask Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!docQuestionInput.trim() || docAiLoading) return
                handleAskAboutDoc(docQuestionInput)
              }}
              style={{ display: 'flex', gap: 8 }}
            >
              <input
                className="input"
                placeholder="Ask anything about your uploaded PDF, doc, photo, or text..."
                value={docQuestionInput}
                onChange={(e) => setDocQuestionInput(e.target.value)}
              />
              <button type="submit" disabled={docAiLoading} className="btn btn-primary">
                <Send size={15} /> Ask
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── TAB 6: EXAM STUDY PLANNER ── */}
      {activeTab === 'studyplan' && (
        <div className="card" style={{ padding: '1.75rem', display: 'grid', gap: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 4 }}>📅 AI Exam Study Roadmap Generator</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Enter your upcoming exam or subject and days remaining to generate a structured day-by-day study plan.
            </p>
          </div>

          <form onSubmit={handleGenerateStudyPlan} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 12, alignItems: 'end' }}>
            <div>
              <label className="label">Exam / Subject Name</label>
              <input
                className="input"
                placeholder="e.g. Organic Chemistry Midterm, Algorithms..."
                value={planSubject}
                onChange={(e) => setPlanSubject(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Days Until Exam</label>
              <input
                type="number"
                min={2}
                max={30}
                className="input"
                value={planDays}
                onChange={(e) => setPlanDays(e.target.value)}
              />
            </div>
            <button type="submit" disabled={planLoading} className="btn btn-primary" style={{ height: 42 }}>
              <Zap size={16} /> {planLoading ? 'Generating...' : 'Build Roadmap'}
            </button>
          </form>

          {planOutput && (
            <div className="ai-markdown" style={{ padding: '1.5rem 1.75rem', background: 'var(--gradient-soft)', borderRadius: '14px', border: '1px solid var(--border-blue)', lineHeight: 1.7 }}>
              <ReactMarkdown>{planOutput}</ReactMarkdown>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
