const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY

// Helper for call to Gemini API (supports text + optional multimodal image parts)
async function callGeminiAPI(prompt, systemInstruction = '', inlineImage = null) {
  if (!geminiApiKey || geminiApiKey === 'your_gemini_api_key') {
    return null
  }

  try {
    const parts = [{ text: (systemInstruction ? systemInstruction + '\n\n' : '') + prompt }]
    if (inlineImage?.data && inlineImage?.mimeType) {
      parts.push({
        inline_data: {
          mime_type: inlineImage.mimeType,
          data: inlineImage.data
        }
      })
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }]
      })
    })

    if (!response.ok) throw new Error('Gemini API call failed')
    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    return text || null
  } catch (err) {
    console.warn('Gemini API error, falling back to local AI engine:', err)
    return null
  }
}

export const aiService = {
  async askAITutor(userMessage, context = '') {
    const prompt = `Student Question: "${userMessage}"\nContext: ${context || 'General Study Help'}`
    const system = `You are StudyBot, an expert AI tutor for university & high school students. Be clear, encouraging, structured with bullet points, latex math when appropriate, and key takeaways.`

    const apiResult = await callGeminiAPI(prompt, system)
    if (apiResult) return apiResult

    // Local Fallback AI Tutor Engine
    const lower = userMessage.toLowerCase()
    if (lower.includes('quantum') || lower.includes('physics')) {
      return `### 🌌 Quantum Mechanics Overview & Key Insights

Great question! In Quantum Physics, particles exhibit both **wave-like** and **particle-like** behavior (wave-particle duality).

#### Core Concepts:
- **Schrödinger Wave Equation**: 
  $$i\\hbar \\frac{\\partial}{\\partial t} \\Psi(r,t) = \\hat{H} \\Psi(r,t)$$
  Describes how the quantum state of a physical system changes with time.
- **Quantum Tunneling**: Particles can pass through potential energy barriers higher than their total energy due to their probabilistic wave function nature.
- **Superposition**: A system stays in a linear combination of all possible state basis vectors until an external measurement collapses the wave function.

> 💡 **Study Tip**: When solving infinite square well problems, remember boundary conditions require the wave function $\\psi(x)$ to be continuous and zero at the walls!`
    }

    if (lower.includes('machine learning') || lower.includes('ai') || lower.includes('transformer') || lower.includes('neural')) {
      return `### 🤖 AI & Machine Learning Breakdown

Machine Learning relies on finding patterns in high-dimensional vector spaces.

#### Key Highlights:
1. **Supervised Learning**: Model learns a mapping function $y = f(X)$ from annotated $(X, y)$ pairs.
2. **Transformers & Self-Attention**:
   - Computes query ($Q$), key ($K$), and value ($V$) projections.
   - Scaled Dot-Product Attention:
     $$\\text{Attention}(Q,K,V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$
3. **Optimization (Gradient Descent)**:
   $$\\theta_{t+1} = \\theta_t - \\eta \\nabla_{\\theta} \\mathcal{L}(\\theta)$$

> 💡 **Pro-Tip**: Use **LayerNorm** before multi-head attention (Pre-LN) for better training stability in deep neural nets!`
    }

    if (lower.includes('bio') || lower.includes('mcat') || lower.includes('med') || lower.includes('chem')) {
      return `### 🧬 Biology & Biochemistry Study Guide

Here is a structured explanation tailored to your question!

#### 1. Enzyme Kinetics & Catalysis
- Enzymes lower the **activation energy ($E_a$)** of a chemical reaction without altering the total free energy change ($\\Delta G$).
- **Michaelis-Menten Equation**:
  $$v = \\frac{V_{max} [S]}{K_m + [S]}$$
  Where $K_m$ represents substrate concentration at half $V_{max}$. High $K_m$ means low enzyme-substrate affinity!

#### 2. Competitive vs Non-Competitive Inhibition
- **Competitive Inhibitor**: Binds active site $\\rightarrow$ Increases $K_m$, $V_{max}$ stays unchanged.
- **Non-Competitive Inhibitor**: Binds allosteric site $\\rightarrow$ $K_m$ unchanged, $V_{max}$ decreases.

> 💡 **Flashcard Prompt**: Try generating a flashcard deck on this topic using the **Flashcards tab** above!`
    }

    return `### 📚 Study Assistant Guide

Here is a quick breakdown to help you master **"${userMessage}"**:

1. **Core Concept**: Break complex topics down into fundamental principles first.
2. **Active Recall**: Don't just re-read notes; test yourself by explaining the concept aloud without looking at your paper (Feynman Technique).
3. **Spaced Repetition**: Revisit this topic tomorrow, in 3 days, and in 7 days to lock it into long-term memory.

\`\`\`
[Study Formula]
Focus (25 min Pomodoro) + Active Retrieval + Spaced Testing = 100% Mastery
\`\`\`

Would you like me to generate a 5-question Quiz or a set of Flashcards on this exact topic? Select the tabs above!`
  },

  async generateFlashcards(topicOrText) {
    const prompt = `Generate 5 high-yield study flashcards for topic: "${topicOrText}". Return pure JSON array of objects with keys "question" and "answer".`
    const apiResult = await callGeminiAPI(prompt)
    if (apiResult) {
      try {
        const jsonMatch = apiResult.match(/\[.*\]/s)
        if (jsonMatch) return JSON.parse(jsonMatch[0])
      } catch (e) {}
    }

    // Smart Local Fallback Deck Generator
    return [
      {
        question: `What is the fundamental definition of ${topicOrText || 'this topic'}?`,
        answer: `${topicOrText || 'This topic'} deals with core principles, mathematical foundations, and real-world applications in science and engineering.`
      },
      {
        question: `What are 2 primary applications of ${topicOrText || 'this field'}?`,
        answer: '1. Problem solving & predictive modeling.\n2. Optimizing workflows and system performance.'
      },
      {
        question: `What is a common misconception when studying ${topicOrText || 'this subject'}?`,
        answer: 'Assuming memorization is enough. True mastery requires applying concepts to novel problem scenarios.'
      },
      {
        question: `What is the key equation or formula associated with ${topicOrText || 'this topic'}?`,
        answer: 'E = mc² (or equivalent governing state equation in your domain).'
      },
      {
        question: `How does ${topicOrText || 'this topic'} connect to other study areas?`,
        answer: 'It provides theoretical foundation that spans physics, computer science, mathematics, and biomedical engineering.'
      }
    ]
  },

  async generateQuiz(topicOrText) {
    const prompt = `Generate a 5-question multiple choice quiz on topic: "${topicOrText}". Return JSON array of objects with fields: question, options (array of 4 strings), answerIndex (0 to 3), explanation.`
    const apiResult = await callGeminiAPI(prompt)
    if (apiResult) {
      try {
        const jsonMatch = apiResult.match(/\[.*\]/s)
        if (jsonMatch) return JSON.parse(jsonMatch[0])
      } catch (e) {}
    }

    // Smart Local Fallback Quiz Generator
    return [
      {
        question: `Which of the following best describes the core principle of ${topicOrText || 'this subject'}?`,
        options: [
          'Static unchangeable state variables',
          'Dynamic state representation and systematic optimization',
          'Random uncoordinated observation',
          'Exclusively empirical qualitative measurement'
        ],
        answerIndex: 1,
        explanation: 'Dynamic state representation allows quantitative optimization and accurate predictions.'
      },
      {
        question: 'What happens when system parameters reach boundary constraints?',
        options: [
          'System collapses without error',
          'Boundary condition equations determine the allowable steady states',
          'Values become infinite in all dimensions',
          'Noise cancels all signals completely'
        ],
        answerIndex: 1,
        explanation: 'Boundary conditions restrict state functions to physically admissible solutions.'
      },
      {
        question: 'Which method is recommended for maximizing long-term memory retention?',
        options: [
          'Passive cramming 1 hour before exam',
          'Spaced Repetition paired with Active Recall',
          'Highlighting entire textbook chapters in bright yellow',
          'Re-reading passive notes 10 times in a row'
        ],
        answerIndex: 1,
        explanation: 'Cognitive science shows active recall and spaced repetition strengthen neural retrieval pathways.'
      },
      {
        question: 'What is the primary advantage of breaking study time into 25-minute Pomodoro intervals?',
        options: [
          'Eliminates the need for exams',
          'Maintains peak cognitive focus and prevents mental fatigue',
          'Doubles reading speed automatically',
          'Guarantees perfect grades without practice'
        ],
        answerIndex: 1,
        explanation: 'The Pomodoro technique prevents cognitive overload by giving the brain regular recovery micro-breaks.'
      },
      {
        question: 'In collaborative study clubs, what factor contributes most to collective learning speed?',
        options: [
          'Studying in complete silence without speaking',
          'Peer explaining, active discussion, and shared problem-solving',
          'Competing hostilely against teammates',
          'Only reading single-author textbooks'
        ],
        answerIndex: 1,
        explanation: 'Explaining concepts to peers (Feynman technique) solidifies understanding for both the teacher and learner.'
      }
    ]
  },

  async summarizeNote(noteText, meta = {}) {
    const cleanText = String(noteText || '').trim()
    const title = meta.title || 'Your Study Material'
    const prompt = meta.imageBase64
      ? `Summarize this uploaded study photo ("${title}") in very simple English: 1. Simple Summary (3-4 bullets), 2. Key Terms Explained Simply, 3. Simple Real-Life Example, 4. Actionable Review Steps.${cleanText ? `\nNotes: "${cleanText}"` : ''}`
      : `Summarize the following material ("${title}") in very simple English into: 1. Simple Summary (3-4 bullet points), 2. Key Terms Explained Simply, 3. Simple Real-Life Example, 4. Actionable Review Steps.\n\nContent:\n"${cleanText.slice(0, 14000)}"`

    const inlineImage = meta.imageBase64 && meta.mimeType ? { data: meta.imageBase64, mimeType: meta.mimeType } : null
    const apiResult = await callGeminiAPI(prompt, '', inlineImage)
    if (apiResult) return apiResult

    if (meta.fileType === 'image' && !cleanText) {
      return `### 📝 Summary of Photo: **${title}**

- You uploaded an image/photo (\`${title}\`).
- To summarize a photo without an external Vision API key, type a few words or key text from the photo into the box on the left and click **Summarize**.
- Or connect \`VITE_GEMINI_API_KEY\` for automatic image reading.`
    }

    // Real extractive summarizer on the actual content
    const plain = cleanText
      .replace(/\$\$[\s\S]*?\$\$/g, ' [formula] ')
      .replace(/\\\([\s\S]*?\\\)/g, ' [symbol] ')
      .replace(/[#>*_`]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    const sentences = plain
      .split(/\n+|(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 22)

    const stopWords = new Set([
      'about', 'after', 'again', 'against', 'among', 'because', 'before', 'being', 'between',
      'could', 'during', 'every', 'first', 'found', 'great', 'having', 'other', 'should',
      'since', 'small', 'still', 'study', 'their', 'there', 'these', 'thing', 'think',
      'those', 'through', 'under', 'using', 'where', 'which', 'while', 'would', 'yours'
    ])

    const wordFreq = {}
    for (const w of plain.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)) {
      if (w.length > 4 && !stopWords.has(w)) {
        wordFreq[w] = (wordFreq[w] || 0) + 1
      }
    }

    const topKeywords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1))

    const scoredSentences = sentences.map((s, idx) => {
      const words = s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
      let score = idx === 0 ? 4 : 0
      for (const w of words) {
        if (wordFreq[w]) score += wordFreq[w]
      }
      if (/\b(is|means|defined as|important|key|because|causes|results)\b/i.test(s)) score += 2
      return { s, idx, score: score / Math.max(6, Math.sqrt(words.length)) }
    })

    const bestBullets = scoredSentences
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .sort((a, b) => a.idx - b.idx)
      .map(item => item.s)

    return [
      `### 📝 Simple Summary: **${title}**`,
      '',
      `#### Key Takeaways (In Simple Words)`,
      ...(bestBullets.length > 0
        ? bestBullets.map(b => `- ${b}`)
        : [`- ${plain.slice(0, 260)}`]),
      '',
      `#### Main Topics & Terms Found`,
      topKeywords.length > 0
        ? `- **Focus Areas:** ${topKeywords.join(', ')}`
        : `- **Focus Area:** Core concepts from ${title}`,
      '',
      `#### Next Study Steps`,
      `1. Read the key takeaways above and explain them out loud in 2 simple sentences.`,
      `2. Ask any follow-up question in the box below to clarify any tricky part!`
    ].join('\n')
  },

  async generateStudyPlan(subject = 'General Exam', daysUntilExam = 7) {
    const cleanSubject = (subject || 'General Exam').trim()
    const days = Math.max(2, Math.min(30, Number(daysUntilExam) || 7))
    const prompt = `Create a practical, day-by-day ${days}-day study roadmap for a student preparing for "${cleanSubject}". For each day or phase, list specific ${cleanSubject} topics to cover, Pomodoro focus blocks, active recall tasks, and a final review day.`
    const apiResult = await callGeminiAPI(prompt)
    if (apiResult) return apiResult

    const lower = cleanSubject.toLowerCase()
    let topicBank = [
      `Core definitions, key concepts, and big-picture outline of ${cleanSubject}`,
      `Major theories, principles, and primary examples in ${cleanSubject}`,
      `Problem-solving methods, formulas, and worked examples for ${cleanSubject}`,
      `Tricky edge cases, common exam mistakes, and comparison tables`,
      `Mixed practice questions and timed self-testing on ${cleanSubject}`
    ]

    if (/(bio|anatomy|genetics|cell|ecology|mcat|med)/.test(lower)) {
      topicBank = [
        'Cell structure, organelles, membranes, and transport mechanisms',
        'Enzymes, metabolism, cellular respiration, and photosynthesis',
        'DNA replication, transcription, translation, and gene regulation',
        'Cell division (mitosis & meiosis), Mendelian genetics, and inheritance',
        'Evolution, ecology, and major human physiological systems'
      ]
    } else if (/(chem|organic|inorganic|biochem)/.test(lower)) {
      topicBank = [
        'Atomic structure, periodic trends, and chemical bonding',
        'Stoichiometry, thermodynamics, and reaction kinetics',
        'Chemical equilibrium, acids/bases, and pH calculations',
        'Functional groups, reaction mechanisms, and stereochemistry',
        'Spectroscopy, synthesis pathways, and multi-step problem solving'
      ]
    } else if (/(phys|quantum|mechanics|electro|optics)/.test(lower)) {
      topicBank = [
        'Kinematics, Newton’s laws, work, energy, and momentum',
        'Rotational motion, oscillations, and wave mechanics',
        'Electricity, magnetism, circuits, and Gauss/Faraday laws',
        'Thermodynamics, optics, and modern/quantum concepts',
        'Free-body diagrams, formula derivations, and numerical drills'
      ]
    } else if (/(math|calc|algebra|stat|prob|geom|trig)/.test(lower)) {
      topicBank = [
        'Core definitions, theorems, and foundational formulas',
        'Limits, derivatives, or linear transformations & core rules',
        'Integrals, applications, or probability distributions',
        'Word problems, proofs, and multi-step equation solving',
        'Mixed timed problem sets and formula sheet recall'
      ]
    } else if (/(cs|code|program|algo|data|python|java|web|react|db|sql)/.test(lower)) {
      topicBank = [
        'Core syntax, data types, and fundamental building blocks',
        'Data structures (arrays, stacks, queues, trees, hash maps)',
        'Algorithms, time/space complexity, and recursion',
        'System design, debugging, and hands-on coding exercises',
        'Timed coding problems, edge cases, and code walkthroughs'
      ]
    } else if (/(hist|econ|pol|psych|soc|law|eng|lit)/.test(lower)) {
      topicBank = [
        'Key timelines, foundational theories, and major figures',
        'Cause-and-effect relationships and primary case studies',
        'Comparing frameworks, arguments, and critical terminology',
        'Short-answer & essay outlines with supporting evidence',
        'Full practice questions and rapid concept recall'
      ]
    }

    const lines = [`### 📅 ${days}-Day Study Guide: **${cleanSubject}**`, '']

    if (days <= 10) {
      for (let d = 1; d <= days; d++) {
        if (d === days) {
          lines.push(`- **Day ${d} — Final Review & Exam Readiness**`)
          lines.push(`  - Take **1 timed practice test** in the morning and check every wrong answer.`)
          lines.push(`  - Review your summary notes & flashcards for **${cleanSubject}**, then get 8 hours of sleep.`)
        } else if (d === days - 1 && days >= 4) {
          lines.push(`- **Day ${d} — Mixed Practice & Weak-Spot Fix**`)
          lines.push(`  - Solve mixed exam-style questions across all **${cleanSubject}** chapters.`)
          lines.push(`  - Run a **5-question AI Quiz** and focus **2 × 25m Pomodoros** on your weakest topics.`)
        } else {
          const topic = topicBank[(d - 1) % topicBank.length]
          lines.push(`- **Day ${d} — ${topic}**`)
          lines.push(`  - Study this unit for **2 × 25m Pomodoro sessions** and write short summary notes in your own words.`)
          lines.push(`  - Create or review **10 flashcards** on key terms and test yourself without looking at notes.`)
        }
      }
    } else {
      const foundationEnd = Math.max(2, Math.floor(days * 0.5))
      const practiceEnd = Math.max(foundationEnd + 2, days - 2)
      lines.push(`- **Days 1–${foundationEnd} — Core Topic Coverage**`)
      topicBank.forEach((t, idx) => {
        lines.push(`  - **Unit ${idx + 1}:** ${t} (**2 × 25m Pomodoros** + summary notes).`)
      })
      lines.push(`- **Days ${foundationEnd + 1}–${practiceEnd} — Active Recall & Practice**`)
      lines.push(`  - Solve past papers and timed problem sets for **${cleanSubject}**.`)
      lines.push(`  - Review flashcards daily and practice explaining hard concepts in your **Study Club**.`)
      lines.push(`- **Days ${practiceEnd + 1}–${days - 1} — Mock Exams & Weak Areas**`)
      lines.push(`  - Take 2 full-length timed mocks and fix recurring mistakes.`)
      lines.push(`- **Day ${days} — Light Review & Rest**`)
      lines.push(`  - Skim key formulas/definitions only, pack for the exam, and rest early.`)
    }

    lines.push('')
    lines.push(`> 💡 **Next Step:** Add these daily goals to your **Planner & Tasks** tab and start a **25m Pomodoro** on Day 1!`)
    return lines.join('\n')
  },

  async analyzeStudyDocument({ title = 'Study Material', content = '', imageBase64 = null, mimeType = null, fileType = 'text' } = {}) {
    const cleanText = String(content || '').trim()
    const system = `You are a friendly teacher. Explain the uploaded study document, PDF, photo, or text in very simple, everyday English. Avoid complex jargon. Use short bullet points, explain any formulas in plain words, and always include 2 clear real-life examples and 2 quick self-check questions.`
    const prompt = imageBase64
      ? `Analyze this uploaded study photo ("${title}").${cleanText ? `\nStudent notes/question: "${cleanText}"` : ''}\nExplain what it shows in simple English with clear examples.`
      : `Analyze this study document ("${title}"):\n\n${cleanText.slice(0, 12000)}`

    const inlineImage = imageBase64 && mimeType ? { data: imageBase64, mimeType } : null
    const apiResult = await callGeminiAPI(prompt, system, inlineImage)
    if (apiResult) return apiResult

    // Smart Local Fallback in Simple English with Examples
    const plain = cleanText
      .replace(/\$\$[\s\S]*?\$\$/g, ' [formula] ')
      .replace(/\\\([\s\S]*?\\\)/g, ' [symbol] ')
      .replace(/[#>*_`]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    if (fileType === 'image' && !plain) {
      return `### 🖼️ Simple Guide for Your Photo: **${title}**

- **What was uploaded:** You added a study image/photo (\`${title}\`).
- **How to get the best breakdown:** Add a 1-line note or key text from the photo in the caption box on the left (for example: *"Diagram of photosynthesis"* or *"Quadratic formula problem"*), then click **Explain with AI** again.

#### Simple Study Examples:
1. **Example 1 (Diagram Photo):** If your photo shows a cycle or labeled diagram, cover the labels with your hand and try naming each part out loud from memory.
2. **Example 2 (Math / Problem Photo):** Copy the main equation or problem statement into the caption box so StudyClub can walk you through each step in simple English.

> 💡 **Tip:** Connect a \`VITE_GEMINI_API_KEY\` in your environment to enable direct AI vision reading of handwritten notes and textbook photos!`
    }

    const sentences = plain
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 20)

    const overview = sentences.slice(0, 2).join(' ') || `This material covers **${title}** and breaks down its core ideas and practical uses.`
    const keyPoints = sentences.slice(0, 4)
    const lower = `${title} ${plain}`.toLowerCase()

    let examples = [
      `**Everyday Example:** Think of **${title}** like learning to ride a bicycle — first you understand the basic balance (core rule), then you practice small turns (worked problems) until it becomes automatic.`,
      `**Exam Example:** When a question asks about **${title}**, start by writing down what is given, state the main rule in one simple line, and then plug in the values step by step.`
    ]

    if (/(quantum|tunnel|wave|schr|physics|force|energy)/.test(lower)) {
      examples = [
        `**Everyday Example (Quantum Tunneling):** Imagine throwing a ball at a hill. Normally, if the ball doesn't have enough energy to reach the top, it rolls back. In the tiny quantum world, particles act like waves and have a small chance of slipping right through the barrier anyway!`,
        `**Real-World Tech Example:** Your phone's **flash memory (USB / SSD)** and **Scanning Tunneling Microscopes** actually use this exact tunneling effect to move electrons across tiny barriers.`
      ]
    } else if (/(bio|cell|dna|enzyme|photo|mitosis|genetics|mcat)/.test(lower)) {
      examples = [
        `**Everyday Example (Enzymes / Cells):** Think of an **enzyme** like a matching key for a lock — it speeds up a reaction without getting used up itself, just like a key can open the same door again and again.`,
        `**Real-Life Example:** When you eat bread, the enzyme **amylase** in your saliva immediately starts breaking starch into simple sugars in seconds.`
      ]
    } else if (/(ai|neural|transformer|attention|machine|algorithm|code|python|data)/.test(lower)) {
      examples = [
        `**Everyday Example (Self-Attention):** When you read the sentence *"The trophy didn't fit in the suitcase because **it** was too big"*, your brain links **"it"** to **"trophy"** — that is exactly what Self-Attention does!`,
        `**Real-World Example:** Chatbots, language translators, and smart search tools use these patterns to understand context instead of reading words one by one.`
      ]
    } else if (/(chem|acid|reaction|mole|bond|organic)/.test(lower)) {
      examples = [
        `**Everyday Example:** A **chemical reaction** is like baking a cake — flour, eggs, and sugar (reactants) combine under heat to form something completely new (product).`,
        `**Lab Example:** Adding vinegar (acid) to baking soda (base) quickly releases carbon dioxide gas bubbles — showing how reactants rearrange into new products.`
      ]
    } else if (/(math|calc|derivative|integral|matrix|algebra|prob)/.test(lower)) {
      examples = [
        `**Everyday Example (Derivatives):** Your car's **speedometer** shows a derivative — it tells you how fast your position is changing *right at this instant*.`,
        `**Everyday Example (Integrals):** Adding up all those tiny distance steps over a 2-hour trip gives you the **total distance traveled** — that's what an integral does!`
      ]
    }

    const lines = [
      `### 📖 Simple English Explanation: **${title}**`,
      '',
      `#### 1. What This Means (In Simple Words)`,
      overview,
      '',
      `#### 2. Key Points from Your Material`,
      ...(keyPoints.length > 0
        ? keyPoints.map(pt => `- ${pt}`)
        : [`- Focus on the main definition, how the parts connect, and when to apply the rule.`]),
      '',
      `#### 3. Simple Real-Life Examples`,
      ...examples.map((ex, i) => `${i + 1}. ${ex}`),
      '',
      `#### 4. Quick Self-Check`,
      `- Can you explain **${title}** in 2 simple sentences without looking at the page?`,
      `- Which example above best helps you remember the main idea?`
    ]

    return lines.join('\n')
  },

  async answerDocumentQuestion({
    title = 'Study Material',
    content = '',
    question = 'Explain this in simple English with examples.',
    history = [],
    imageBase64 = null,
    mimeType = null,
    fileType = 'text'
  } = {}) {
    const cleanText = String(content || '').trim()
    const cleanQuestion = String(question || '').trim() || 'Explain this in simple English with examples.'
    const system = `You are a helpful, friendly AI tutor like ChatGPT. Answer the student's question directly and accurately based on their uploaded document, PDF, photo, or text. Use simple, everyday English, clear bullet points, and concrete examples.`

    const historyText = history
      .slice(-6)
      .map(m => `${m.role === 'user' ? 'Student' : 'AI'}: ${m.content}`)
      .join('\n\n')

    const prompt = imageBase64
      ? `Uploaded photo: "${title}"${cleanText ? `\nStudent notes on photo: "${cleanText}"` : ''}${historyText ? `\n\nRecent conversation:\n${historyText}` : ''}\n\nStudent question: "${cleanQuestion}"`
      : `Uploaded document ("${title}"):\n"""\n${cleanText.slice(0, 14000)}\n"""${historyText ? `\n\nRecent conversation:\n${historyText}` : ''}\n\nStudent question: "${cleanQuestion}"`

    const inlineImage = imageBase64 && mimeType ? { data: imageBase64, mimeType } : null
    const apiResult = await callGeminiAPI(prompt, system, inlineImage)
    if (apiResult) return apiResult

    // Smart Local Retrieval & Q&A Engine
    const plain = cleanText
      .replace(/\$\$[\s\S]*?\$\$/g, ' [formula] ')
      .replace(/\\\([\s\S]*?\\\)/g, ' [symbol] ')
      .replace(/[#>*_`]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    if (fileType === 'image' && !plain) {
      return `I can see you uploaded the photo **${title}**.\n\nRight now, pixel-level photo reading requires a Gemini API key (\`VITE_GEMINI_API_KEY\`). **Quick workaround:** type a short description or any text from the photo into the box on the left, and I will immediately answer *"${cleanQuestion}"* in simple English with examples!`
    }

    const rawUnits = cleanText
      .split(/\n+|(?<=[.!?])\s+/)
      .map(s => s.replace(/[#>*_`]/g, '').replace(/\s+/g, ' ').trim())
      .filter(s => s.length > 18)

    const stopWords = new Set([
      'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how',
      'is', 'are', 'was', 'were', 'be', 'been', 'being', 'am',
      'do', 'does', 'did', 'can', 'could', 'would', 'should', 'will', 'shall',
      'the', 'a', 'an', 'and', 'or', 'but', 'if', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'by', 'from', 'as', 'into', 'about', 'this', 'that', 'these',
      'those', 'it', 'its', 'they', 'them', 'we', 'you', 'me', 'my', 'your',
      'explain', 'simple', 'english', 'please', 'give', 'tell', 'make', 'examples', 'example'
    ])

    const qLower = cleanQuestion.toLowerCase()
    const keywords = qLower
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopWords.has(w))

    // Quiz generation from uploaded content
    if (/(quiz|mcq|test me|questions from|practice question)/.test(qLower)) {
      const sampleUnits = rawUnits.slice(0, 4)
      if (sampleUnits.length === 0) {
        return `Please add a bit more text from **${title}** so I can build quiz questions directly from it!`
      }
      const quizLines = [`### 📝 Quick Practice Questions from **${title}**`, '']
      sampleUnits.slice(0, 3).forEach((u, idx) => {
        const shortFact = u.length > 140 ? u.slice(0, 137) + '...' : u
        quizLines.push(`${idx + 1}. **In your own words, what does this mean?**`)
        quizLines.push(`   > "${shortFact}"`)
        quizLines.push(`   - *Hint:* Explain the main cause, rule, or outcome described here.`)
      })
      return quizLines.join('\n')
    }

    // Score sentences against the user's question
    const scored = rawUnits.map((unit, idx) => {
      const uLower = unit.toLowerCase()
      let score = 0
      for (const kw of keywords) {
        if (uLower.includes(kw)) score += 3
        else if (kw.length > 4 && uLower.includes(kw.slice(0, -1))) score += 1.5
      }
      if (keywords.length >= 2 && uLower.includes(keywords.slice(0, 2).join(' '))) score += 5
      if (/\b(is|means|refers to|defined as|causes|results in)\b|:|=/.test(uLower)) score += 1
      return { unit, idx, score }
    })

    scored.sort((a, b) => b.score - a.score || a.idx - b.idx)
    const bestMatches = scored.filter(s => s.score > 0).slice(0, 4)

    // Summary request
    if (/(summar|overview|main point|key point|tl;dr|bullet)/.test(qLower)) {
      const topUnits = rawUnits.slice(0, 5)
      return [
        `### 📌 Simple Summary of **${title}**`,
        '',
        topUnits.length > 0
          ? topUnits.map(u => `- ${u}`).join('\n')
          : `- ${plain.slice(0, 240)}`,
        '',
        `**In short:** Focus on how these main ideas connect, and test yourself by explaining the first two points in your own words.`
      ].join('\n')
    }

    // Specific Q&A response grounded in the uploaded content
    if (bestMatches.length > 0) {
      const answerLines = [
        `Here is what your uploaded material (**${title}**) says about **"${cleanQuestion}"**:`,
        '',
        `#### Key Answer from Your Material`,
        ...bestMatches.map(m => `- ${m.unit}`),
        '',
        `#### In Simple English`,
        `Put simply, this part of **${title}** explains ${bestMatches[0].unit.charAt(0).toLowerCase() + bestMatches[0].unit.slice(1)}`
      ]

      if (/(example|analogy|real life|how)/.test(qLower)) {
        answerLines.push('')
        answerLines.push(`#### Simple Example`)
        answerLines.push(`Think of this like following a recipe: each step in **${title}** depends on the step before it — understand the main rule first, then apply it one step at a time.`)
      }

      return answerLines.join('\n')
    }

    // Fallback when question keywords aren't literally in the text
    const previewTopics = rawUnits.slice(0, 3)
    return [
      `I checked **${title}**, and I didn't find an exact match for **"${cleanQuestion}"** in the uploaded text.`,
      '',
      `#### What Your Material Covers:`,
      ...(previewTopics.length > 0
        ? previewTopics.map(t => `- ${t}`)
        : [`- ${plain.slice(0, 220) || 'No readable text extracted yet.'}`]),
      '',
      `Try asking about one of the topics above, or ask **"Summarize this in simple English"**!`
    ].join('\n')
  }
}
