/* ResearchQuest — Chapter 1 lessons
 *
 * Exercise fields:
 *  id       unique
 *  type     mcq | truefalse | fillblank | match | order | scenario
 *  concept  glossary id (drives SRS + teacher analytics)
 *  lesson   owning lesson id (drives placement mapping)
 *  tip      optional mascot intro shown above the exercise (first exposure)
 *  context  optional story/definition box
 *  explain  shown in the feedback banner after answering
 */
(function (global) {
  "use strict";

  global.RQ_DATA = global.RQ_DATA || {};

  global.RQ_DATA.lessons = [
    /* ================================================================
       LESSON 1 — What is research?
       ================================================================ */
    {
      id: "l1",
      icon: "🔍",
      title: "What is Research?",
      blurb: "Searching vs researching, and what the Extended Essay really is",
      exercises: [
        {
          id: "l1i1",
          type: "info",
          lesson: "l1",
          icon: "🔍",
          title: "Searching vs researching",
          text: "Typing a question into Google and reading one answer — that's searching. Research is different: you ask ONE focused question, gather evidence from several sources, and build your own answer step by step.\nThat's why research is called systematic — it follows a plan, not luck."
        },
        {
          id: "l1e1",
          type: "mcq",
          concept: "research",
          lesson: "l1",
          tip: "Research is more than looking things up. It's a systematic investigation built to answer one focused question.",
          prompt: "Which of these is actually research?",
          choices: [
            "Investigating how caffeine affects reaction time by testing 30 volunteers and analysing the results",
            "Googling 'does caffeine wake you up' and reading the first result",
            "Asking a friend what they think about coffee",
            "Copying an entire Wikipedia paragraph about caffeine into your notes and highlighting it in three colours"
          ],
          answer: 0,
          explain: "Research is systematic: you gather evidence with a method and analyse it to answer a focused question. Quick look-ups and copied paragraphs are just searching."
        },
        {
          id: "l1e2",
          type: "fillblank",
          concept: "research",
          lesson: "l1",
          prompt: "Complete the definition.",
          text: "Research is a ___ investigation that gathers and analyses evidence to answer a focused question.",
          options: ["systematic", "random", "quick", "secret"],
          answer: "systematic",
          explain: "The magic word is systematic — research follows a deliberate method, step by step."
        },
        {
          id: "l1i2",
          type: "info",
          lesson: "l1",
          icon: "📜",
          title: "Meet the Extended Essay",
          text: "The Extended Essay (EE) is a mini-university project every IB Diploma student completes: an independent research paper of up to 4,000 words, on a topic YOU choose.\nIt takes about 40 hours, and a teacher called a supervisor guides you — but never writes a word for you."
        },
        {
          id: "l1e3",
          type: "mcq",
          concept: "extended-essay",
          lesson: "l1",
          tip: "The Extended Essay (EE) is the IB's independent research project — your first taste of university-style work.",
          prompt: "What is the maximum length of an Extended Essay?",
          choices: ["4,000 words", "400 words", "40,000 words", "There is no limit"],
          answer: 0,
          explain: "The EE has a hard cap of 4,000 words — examiners stop reading at that point, so every word must earn its place."
        },
        {
          id: "l1e4",
          type: "truefalse",
          concept: "extended-essay",
          lesson: "l1",
          statement: "In the Extended Essay, your teacher chooses the topic for you.",
          answer: false,
          explain: "False! The EE is student-led: you choose a topic you genuinely care about. That independence is the whole point."
        },
        {
          id: "l1e5",
          type: "order",
          concept: "inquiry-cycle",
          lesson: "l1",
          tip: "Good research moves in a loop called the inquiry cycle — and the loop never really ends.",
          prompt: "Put the inquiry cycle in order:",
          items: ["Ask a question", "Investigate and gather evidence", "Reflect on what you found", "Ask new, deeper questions"],
          correctOrder: [0, 1, 2, 3],
          explain: "Question → investigate → reflect → new questions. Each answer you find opens the next question — that's why it's a cycle."
        },
        {
          id: "l1e6",
          type: "mcq",
          concept: "supervisor",
          lesson: "l1",
          tip: "You won't be alone: every EE student gets a supervisor — a mentor, not a co-author.",
          prompt: "What is the role of your EE supervisor?",
          choices: [
            "To guide you with questions and advice for about 3–5 hours",
            "To write difficult sections of the essay for you",
            "To choose your topic and sources",
            "To carefully correct your spelling, grammar and punctuation just before the final submission"
          ],
          answer: 0,
          explain: "A supervisor mentors you with questions and feedback for roughly 3–5 hours in total. They may never write, edit or proofread your essay."
        },
        {
          id: "l1e7",
          type: "match",
          concept: "extended-essay",
          lesson: "l1",
          prompt: "Match each term to its meaning:",
          pairs: [
            ["Extended Essay", "4,000-word independent research paper"],
            ["Supervisor", "Your research mentor and guide"],
            ["Inquiry cycle", "Question → investigate → reflect → repeat"],
            ["Evidence", "Information used to support an answer"]
          ],
          explain: "These four words will follow you through the whole chapter."
        },
        {
          id: "l1i3",
          type: "info",
          lesson: "l1",
          icon: "🛤️",
          title: "Two pathways",
          text: "Every EE follows one of two pathways. Subject-focused: you explore one IB subject deeply. Interdisciplinary: two subjects team up on one question — like psychology + global politics studying social media.\nYou pick the pathway that fits your question, not the other way round."
        },
        {
          id: "l1e8",
          type: "mcq",
          concept: "pathways",
          lesson: "l1",
          tip: "Every EE takes one of two pathways.",
          prompt: "What are the two Extended Essay pathways?",
          choices: [
            "Subject-focused and interdisciplinary",
            "Easy and difficult",
            "Written coursework and an oral examination in front of a panel",
            "Individual and group"
          ],
          answer: 0,
          explain: "Subject-focused = one IB subject's lens. Interdisciplinary = two subjects working together on one question."
        },
        {
          id: "l1e9",
          type: "scenario",
          concept: "pathways",
          lesson: "l1",
          context: "Amina wants to investigate how social media algorithms affect teenagers' political opinions. She thinks it needs both psychology AND global politics to answer properly.",
          prompt: "Which pathway fits Amina's idea?",
          choices: [
            "Interdisciplinary — her question genuinely needs two subjects",
            "Subject-focused — you can never mix subjects",
            "Neither — social media cannot be researched",
            "Both pathways at once — she should write two separate essays and submit whichever scores higher"
          ],
          answer: 0,
          explain: "When one question truly needs the concepts and methods of two subjects, the interdisciplinary pathway is designed exactly for that."
        },
        {
          id: "l1t1",
          type: "typein",
          concept: "extended-essay",
          lesson: "l1",
          prompt: "Type the number: the Extended Essay's word limit is…",
          placeholder: "e.g. 2500",
          answer: "4000",
          accept: ["4,000", "4 000"],
          explain: "4,000 words — a hard cap. Examiners stop reading there, so every word must earn its place."
        },
        {
          id: "l1e10",
          type: "truefalse",
          concept: "research",
          lesson: "l1",
          statement: "Reading one website and summarising it counts as research for the EE.",
          answer: false,
          explain: "False. Research means gathering a range of evidence systematically and analysing it — one summarised website is just searching."
        }
      ]
    },

    /* ================================================================
       LESSON 2 — The research question
       ================================================================ */
    {
      id: "l2",
      icon: "❓",
      title: "The Research Question",
      blurb: "Craft the one question your whole essay will answer",
      exercises: [
        {
          id: "l2i1",
          type: "info",
          lesson: "l2",
          icon: "❓",
          title: "One engine, one question",
          text: "Every strong essay runs on a single engine: the research question (RQ). It decides what belongs in your essay, what stays out, and when you are finished.\nWeak essays usually start with a weak question — which makes this the most important lesson in the chapter."
        },
        {
          id: "l2e1",
          type: "mcq",
          concept: "research-question",
          lesson: "l2",
          tip: "Everything in your essay exists to answer ONE question: the research question (RQ). Choosing it well is half the battle.",
          prompt: "What is a research question?",
          choices: [
            "The single focused question that drives your whole investigation",
            "Any question a teacher asks in class",
            "The title you write on the cover page after finishing",
            "A complete list of everything you might possibly want to talk about in your essay"
          ],
          answer: 0,
          explain: "The RQ is your essay's engine — it defines what's in, what's out, and what 'done' looks like."
        },
        {
          id: "l2e2",
          type: "mcq",
          concept: "higher-order",
          lesson: "l2",
          tip: "Strong RQs start with stems that force analysis: 'To what extent…?', 'How significant…?', 'How successful…?'",
          prompt: "Which question stem pushes you towards analysis instead of description?",
          choices: ["To what extent…?", "What is the official definition of…?", "When did…?", "Who was…?"],
          answer: 0,
          explain: "'To what extent' demands you weigh evidence and argue a position. 'What/when/who' can be answered by copying facts."
        },
        {
          id: "l2e3",
          type: "scenario",
          concept: "focused-rq",
          lesson: "l2",
          context: "Karim's draft question: \"How does music affect people?\"",
          prompt: "What is the main problem with Karim's question?",
          choices: [
            "It is far too broad to answer in 4,000 words",
            "It is too narrow and specific",
            "Music is unfortunately not allowed as an Extended Essay topic under current IB rules",
            "It is too focused on one genre"
          ],
          answer: 0,
          explain: "'Music', 'affect' and 'people' are all huge. A focused version names the effect, the group and the context — e.g. how film scores shape tension perception in horror movie audiences."
        },
        {
          id: "l2e4",
          type: "mcq",
          concept: "focused-rq",
          lesson: "l2",
          prompt: "Which revision of Karim's question is properly focused?",
          choices: [
            "To what extent does tempo in workout playlists affect running endurance in amateur athletes?",
            "How does music affect the world and everyone in it?",
            "What is music?",
            "How does absolutely everything about music affect absolutely everything about human health and emotions?"
          ],
          answer: 0,
          explain: "It names a variable (tempo), a group (amateur athletes) and a measurable outcome (endurance) — answerable within 4,000 words."
        },
        {
          id: "l2i2",
          type: "info",
          lesson: "l2",
          icon: "🪤",
          title: "Traps to avoid",
          text: "Two classic traps catch young researchers. The double-barrelled trap: hiding two questions inside one (\"How did X change, and what about Y?\"). The obvious-answer trap: asking something everyone already agrees on.\nA great RQ is ONE question, with room for real argument."
        },
        {
          id: "l2e5",
          type: "mcq",
          concept: "double-barrelled",
          lesson: "l2",
          tip: "Watch out for the double-barrelled trap: two questions wearing one question mark.",
          prompt: "Which question is double-barrelled?",
          choices: [
            "How did rationing affect British diets in WWII, and how does modern food marketing target children?",
            "To what extent did wartime rationing change everyday home cooking across Britain during the whole of WWII?",
            "How successful was the UK's 2018 sugar tax at reducing soft-drink sales?",
            "To what extent does packaging colour influence cereal choices by children?"
          ],
          answer: 0,
          explain: "That 'and' joins two separate investigations. One essay, one question — pick the one you actually care about."
        },
        {
          id: "l2e6",
          type: "truefalse",
          concept: "arguable",
          lesson: "l2",
          statement: "A good research question should have an obvious answer you already know before starting.",
          answer: false,
          explain: "False! If the answer is self-evident, there's nothing to argue. A good RQ leaves genuine room for investigation."
        },
        {
          id: "l2e7",
          type: "fillblank",
          concept: "research-question",
          lesson: "l2",
          prompt: "Complete the golden rule.",
          text: "A good research question is framed as a genuine question — not a ___ or a statement of intent.",
          options: ["hypothesis", "paragraph", "quotation", "bibliography"],
          answer: "hypothesis",
          explain: "'I will show that X is true' locks you in. A real question keeps you honestly weighing the evidence."
        },
        {
          id: "l2e8",
          type: "match",
          concept: "higher-order",
          lesson: "l2",
          prompt: "Match each question stem to what it makes you do:",
          pairs: [
            ["To what extent…?", "Weigh evidence for and against"],
            ["How significant…?", "Judge importance with criteria"],
            ["What is…?", "Merely define (too descriptive!)"],
            ["When did…?", "Merely recall a fact (too shallow!)"]
          ],
          explain: "Stems decide the ceiling of your essay: analytical stems allow argument; factual stems trap you in description."
        },
        {
          id: "l2e9",
          type: "scenario",
          concept: "arguable",
          lesson: "l2",
          context: "Two draft questions about the same topic:\nA) \"To what extent was Gorbachev's reform policy the main cause of the Soviet Union's collapse?\"\nB) \"When did the Soviet Union collapse?\"",
          prompt: "Why is question A better for an EE?",
          choices: [
            "It is arguable — historians genuinely disagree, so evidence must be weighed",
            "It is longer, and examiners always award higher marks to longer and more complicated questions",
            "It contains a politician's name",
            "Question B is better — simple questions are safer"
          ],
          answer: 0,
          explain: "B has one factual answer (1991). A forces you to evaluate competing causes and defend a position — that's analysis."
        },
        {
          id: "l2e10",
          type: "order",
          concept: "research-question",
          lesson: "l2",
          prompt: "Order the four steps of developing a research question:",
          items: [
            "Confirm a focused topic you care about",
            "Do a preliminary investigation of available sources",
            "Brainstorm and evaluate emerging questions",
            "Choose one question and refine its wording"
          ],
          correctOrder: [0, 1, 2, 3],
          explain: "Topic → scout the sources → generate candidate questions → refine the winner. Skipping the scouting step is how questions die later."
        },
        {
          id: "l2t1",
          type: "typein",
          open: true,
          concept: "higher-order",
          lesson: "l2",
          prompt: "Your turn! Write your own higher-order research question about school lunches.",
          placeholder: "To what extent does…?",
          checks: [
            { kind: "regex", pattern: "^(to what extent|how|why|what)", flags: "i", hint: "Start with a stem like 'To what extent' or 'How'" },
            { kind: "includes", s: "?", hint: "End with a question mark" },
            { kind: "minWords", n: 6, hint: "A focused question needs at least 6 words" }
          ],
          explain: "Look at you — asking questions like a real researcher! Notice how the stem forces analysis instead of a one-word fact."
        },
        {
          id: "l2e11",
          type: "truefalse",
          concept: "research-question",
          lesson: "l2",
          statement: "You are allowed to refine — or even completely change — your research question as your research progresses.",
          answer: true,
          explain: "True! RQs evolve as research progresses — refining or changing your question is a normal, accepted part of the process."
        }
      ]
    },

    /* ================================================================
       LESSON 3 — Sources & evidence
       ================================================================ */
    {
      id: "l3",
      icon: "📚",
      title: "Sources & Evidence",
      blurb: "Find, judge and record the evidence your argument stands on",
      exercises: [
        {
          id: "l3i1",
          type: "info",
          lesson: "l3",
          icon: "📚",
          title: "Two flavours of evidence",
          text: "Evidence comes in two flavours. Primary sources are original materials — the survey YOU run, a 1943 diary, raw experiment data. Secondary sources interpret those originals — textbooks, journal articles, documentaries.\nStrong research usually mixes both."
        },
        {
          id: "l3e1",
          type: "mcq",
          concept: "primary-source",
          lesson: "l3",
          tip: "Evidence comes in two flavours: primary (you collect it) and secondary (someone else did).",
          prompt: "Which of these is a PRIMARY source?",
          choices: [
            "A survey you designed and ran with 50 students",
            "A textbook chapter summarising other people's surveys",
            "A blog post reviewing a scientific study",
            "A documentary narrating historical events"
          ],
          answer: 0,
          explain: "Primary = original, first-hand data or material. You collected the survey data yourself, so it's primary."
        },
        {
          id: "l3e2",
          type: "match",
          concept: "secondary-source",
          lesson: "l3",
          prompt: "Sort these: match each source with its type.",
          pairs: [
            ["Interview you conducted", "Primary source"],
            ["Journal article analysing data", "Secondary source"],
            ["1943 wartime diary", "Primary source (original document)"],
            ["Textbook summary of the war", "Secondary source (interpretation)"]
          ],
          explain: "Ask: is this the original material/data, or someone's interpretation of it?"
        },
        {
          id: "l3e3",
          type: "mcq",
          concept: "literature-review",
          lesson: "l3",
          tip: "Before adding your voice, you must know the conversation. That's the literature review.",
          prompt: "What is a literature review?",
          choices: [
            "A survey of what has already been written about your topic",
            "A book report on your favourite novel",
            "A carefully numbered list of every quotation you are planning to use in the essay",
            "A review you write for a literary magazine"
          ],
          answer: 0,
          explain: "Every EE needs one, whatever the subject: it maps existing knowledge so your question adds something new."
        },
        {
          id: "l3e4",
          type: "scenario",
          concept: "source-evaluation",
          lesson: "l3",
          context: "Layla found two sources about sleep and memory:\nA) A 2024 peer-reviewed study in a neuroscience journal\nB) An anonymous blog post with no references, last updated in 2011",
          prompt: "Which source should carry more weight, and why?",
          choices: [
            "A — peer-reviewed, recent, and checkable against other studies",
            "B — blogs are more honest than journals",
            "Both equally — in truly fair research, every source must be treated as exactly equal",
            "Neither — she should only trust her own opinion"
          ],
          answer: 0,
          explain: "Reliability checklist: Who wrote it? Is it reviewed? How recent? Can you cross-check it? Source A wins on every count."
        },
        {
          id: "l3e5",
          type: "mcq",
          concept: "source-evaluation",
          lesson: "l3",
          prompt: "A website makes bold claims but cites no references and can't be cross-checked anywhere. What should you do?",
          choices: [
            "Look for a more reliable source that can be verified",
            "Use it anyway — it sounds convincing",
            "Cite it twice so it looks stronger",
            "Copy it without citing, since it has no author anyway"
          ],
          answer: 0,
          explain: "If you can't verify a source's claims or authority, treat it as a lead, not as evidence — and find something checkable."
        },
        {
          id: "l3i2",
          type: "info",
          lesson: "l3",
          icon: "🧮",
          title: "Numbers and meanings",
          text: "Collected evidence becomes data. Quantitative data = numbers you can count and compare (test scores, survey tallies). Qualitative data = words and meanings (interviews, diaries).\nAnd smart researchers keep every fact with its source in one place — a personal research log called the RRS."
        },
        {
          id: "l3e6",
          type: "fillblank",
          concept: "rrs",
          lesson: "l3",
          tip: "Great researchers write everything down. Your researcher's reflection space (RRS) is your thinking's home.",
          prompt: "Complete the sentence.",
          text: "The researcher's reflection space (RRS) is your personal research ___ — it is never submitted to the IB.",
          options: ["log", "essay", "exam", "grade"],
          answer: "log",
          explain: "The RRS is where notes, sources, dead ends and ideas live. Recording sources immediately saves you hours later."
        },
        {
          id: "l3e7",
          type: "mcq",
          concept: "quantitative",
          lesson: "l3",
          tip: "Data also comes in two flavours: numbers you can compute with, and meanings you interpret.",
          prompt: "Which of these is QUANTITATIVE data?",
          choices: [
            "Reaction times in milliseconds from 30 trials",
            "A participant's feeling that mornings are 'foggy'",
            "An interviewee's opinion of their commute",
            "A student's description of exam stress"
          ],
          answer: 0,
          explain: "Quantitative = measurable numbers you can statistically analyse. Opinions and descriptions are qualitative."
        },
        {
          id: "l3e8",
          type: "match",
          concept: "qualitative",
          lesson: "l3",
          prompt: "Match each item to what it produces:",
          pairs: [
            ["Quantitative data", "Numbers you can statistically analyse"],
            ["Qualitative data", "Opinions and meanings, not numbers"],
            ["Closed survey question", "Countable multiple-choice tallies"],
            ["Open interview question", "Rich descriptive answers"]
          ],
          explain: "Closed questions and measurements → quantitative. Open questions and descriptions → qualitative. Strong research often uses both."
        },
        {
          id: "l3e9",
          type: "scenario",
          concept: "primary-source",
          lesson: "l3",
          context: "Tom surveyed 12 friends from his class and wrote: \"Teenagers worldwide prefer studying after midnight.\"",
          prompt: "What's wrong with Tom's conclusion?",
          choices: [
            "He generalised far beyond his tiny, local sample",
            "Nothing is wrong — twelve people is easily enough evidence for a claim about the whole world",
            "He should have asked even fewer people",
            "Surveys can never be used in research"
          ],
          answer: 0,
          explain: "A sample only tells you about the group it represents. Twelve classmates can't speak for the world's teenagers — never extrapolate beyond your sample."
        },
        {
          id: "l3t1",
          type: "typein",
          concept: "primary-source",
          lesson: "l3",
          prompt: "An interview you conduct yourself is a ___ source. Type the word.",
          placeholder: "type one word",
          answer: "primary",
          explain: "Primary — you gathered it first-hand. A documentary ABOUT those interviews would be secondary."
        },
        {
          id: "l3e10",
          type: "order",
          concept: "literature-review",
          lesson: "l3",
          prompt: "Order these research moves from first to last:",
          items: [
            "Skim secondary sources for a quick overview",
            "Follow their references to key original sources",
            "Take structured notes with full source details",
            "Identify the gap your question will fill"
          ],
          correctOrder: [0, 1, 2, 3],
          explain: "Skim wide → chase the good references → record as you read → find your gap. Deep reading comes after scouting, not before."
        }
      ]
    },

    /* ================================================================
       LESSON 4 — Academic integrity
       ================================================================ */
    {
      id: "l4",
      icon: "🛡️",
      title: "Academic Integrity",
      blurb: "Cite it right — your ideas, clearly separated from everyone else's",
      exercises: [
        {
          id: "l4i1",
          type: "info",
          lesson: "l4",
          icon: "🛡️",
          title: "The golden rule",
          text: "Academic integrity sounds scary, but it is one simple rule: readers must always know which words and ideas are yours, and which you borrowed.\nBorrowing is welcome — great essays stand on other people's research. Hiding the borrowing is the crime."
        },
        {
          id: "l4e1",
          type: "mcq",
          concept: "academic-integrity",
          lesson: "l4",
          tip: "One rule underlies everything: readers must always know which words and ideas are yours, and which came from a source.",
          prompt: "What is academic integrity fundamentally about?",
          choices: [
            "Producing authentic work and acknowledging every source of help",
            "Never reading other people's work",
            "Writing without any sources at all",
            "Keeping your best sources carefully secret so rival students cannot benefit from them"
          ],
          answer: 0,
          explain: "Using sources is expected and good — hiding where ideas came from is the offence."
        },
        {
          id: "l4e2",
          type: "mcq",
          concept: "plagiarism",
          lesson: "l4",
          prompt: "Which of these is plagiarism?",
          choices: [
            "Copying two sentences from a website into your essay without quotation marks or citation",
            "Quoting a printed book with proper quotation marks and a complete, accurate citation underneath",
            "Paraphrasing an idea and citing its source",
            "Describing your own experiment results"
          ],
          answer: 0,
          explain: "Uncredited copying = presenting someone else's words as yours = plagiarism, even if it's 'only' two sentences."
        },
        {
          id: "l4e3",
          type: "scenario",
          concept: "paraphrase",
          lesson: "l4",
          context: "Maria read: \"Sleep deprivation significantly impairs working memory.\" She wrote: \"Lack of sleep strongly weakens short-term memory processing.\" and did NOT cite the source.",
          prompt: "Is Maria in trouble?",
          choices: [
            "Yes — a paraphrase still needs a citation because the idea isn't hers",
            "No — she changed all of the words, so the idea now officially counts as her own",
            "No — citations are only for direct quotes",
            "Yes — paraphrasing is always banned"
          ],
          answer: 0,
          explain: "Paraphrasing is a skill, not a loophole: new words, same borrowed idea — so the citation stays."
        },
        {
          id: "l4e4",
          type: "fillblank",
          concept: "citation",
          lesson: "l4",
          prompt: "Complete the rule.",
          text: "Every direct quotation must appear in quotation marks with a ___ pointing to its source.",
          options: ["citation", "photo", "password", "summary"],
          answer: "citation",
          explain: "Quotation marks show the words aren't yours; the citation shows exactly whose they are."
        },
        {
          id: "l4e5",
          type: "mcq",
          concept: "collusion",
          lesson: "l4",
          tip: "Discussing ideas with friends is healthy. Producing assessed work together when it must be individual is collusion.",
          prompt: "Which situation is collusion?",
          choices: [
            "Two students write their 'individual' essay analysis together and both submit it",
            "Two students discuss their different topics over lunch",
            "A student asks a librarian how to find journal articles",
            "A student attends a study-skills workshop organised by the school library over the weekend"
          ],
          answer: 0,
          explain: "Collusion = unpermitted cooperation on individually assessed work. Talking about ideas is fine; co-writing assessed text is not."
        },
        {
          id: "l4i2",
          type: "info",
          lesson: "l4",
          icon: "🤖",
          title: "Robots and receipts",
          text: "AI tools are allowed in research — with receipts. You may use AI as one source among many: log your prompts, verify claims in real sources, and cite the tool with the date.\nBut if AI writes your essay, that is not your essay — and it breaks the integrity rules."
        },
        {
          id: "l4e6",
          type: "scenario",
          concept: "ai-tools",
          lesson: "l4",
          context: "Daniel is tempted to ask an AI chatbot to write his EE introduction. His friend Sara instead used AI to find counter-arguments, checked them against real sources, and cited the AI tool with her prompt and the date.",
          prompt: "Who used AI acceptably?",
          choices: [
            "Sara — AI as a cited research resource is allowed; AI-written essays are not",
            "Daniel — introductions don't count as real writing",
            "Both — anything goes with AI",
            "Neither of them — merely mentioning that AI tools exist already counts as an integrity violation"
          ],
          answer: 0,
          explain: "AI may serve as one research resource among many — always acknowledged and verified. Presenting AI-written text as your own breaks integrity rules."
        },
        {
          id: "l4e7",
          type: "mcq",
          concept: "bibliography",
          lesson: "l4",
          prompt: "What's the difference between a reference list and a bibliography?",
          choices: [
            "Reference list = only sources you cited; bibliography = everything you consulted",
            "They are two names for the same thing",
            "A bibliography lists only printed books, while websites and articles are never allowed in it",
            "A reference list is written by your supervisor"
          ],
          answer: 0,
          explain: "Cited-only → reference list. Everything consulted, cited or not → bibliography."
        },
        {
          id: "l4e8",
          type: "truefalse",
          concept: "academic-integrity",
          lesson: "l4",
          statement: "Your supervisor may give written comments on one full draft — but may never rewrite or correct your text.",
          answer: true,
          explain: "True! Supervisors comment in writing on exactly one draft; editing, correcting or rewriting is forbidden. The work must stay authentically yours."
        },
        {
          id: "l4t1",
          type: "typein",
          concept: "paraphrase",
          lesson: "l4",
          prompt: "Restating someone's idea completely in your own words is called a ___. Type it.",
          placeholder: "type one word",
          answer: "paraphrase",
          accept: ["paraphrasing", "a paraphrase"],
          explain: "Paraphrase — new words, same borrowed idea. That's why it still needs a citation."
        },
        {
          id: "l4e9",
          type: "match",
          concept: "plagiarism",
          lesson: "l4",
          prompt: "Match each action to its verdict:",
          pairs: [
            ["Quote + marks + citation", "Fine — honest quoting"],
            ["Paraphrase + citation", "Fine — honest rewording"],
            ["Copy text, no citation", "Plagiarism"],
            ["Submit AI-written text as yours", "Integrity breach"]
          ],
          explain: "The pattern: borrowed words or ideas + honest labelling = fine. Borrowed anything + hidden origin = breach."
        },
        {
          id: "l4e10",
          type: "mcq",
          concept: "citation",
          lesson: "l4",
          prompt: "Which details belong in a full citation of a web source?",
          choices: [
            "Author, date, title, URL, and the date you accessed it",
            "Just the website's homepage address, since readers can easily search for the exact page themselves",
            "Only the author's name",
            "Your own rating of the source out of ten"
          ],
          answer: 0,
          explain: "Whatever citation style your school uses, the minimum is: author, date, title, page/URL, and access date for online sources."
        }
      ]
    },

    /* ================================================================
       LESSON 5 — Structure & the journey
       ================================================================ */
    {
      id: "l5",
      icon: "🗺️",
      title: "Structure & the Journey",
      blurb: "The shape of the essay and the milestones of the process",
      exercises: [
        {
          id: "l5i1",
          type: "info",
          lesson: "l5",
          icon: "🗺️",
          title: "The skeleton",
          text: "Every EE has the same skeleton: title page → contents → introduction → body → conclusion → references. Examiners expect each bone in place.\nAnd the fine print: your own text and quotations count toward 4,000 words; tables, equations, citations and the bibliography don't."
        },
        {
          id: "l5e1",
          type: "order",
          concept: "essay-structure",
          lesson: "l5",
          tip: "Every EE has the same skeleton. Examiners expect to find each bone in place.",
          prompt: "Put the required parts of an EE in order:",
          items: ["Title page", "Contents page", "Introduction", "Body", "Conclusion", "References"],
          correctOrder: [0, 1, 2, 3, 4, 5],
          explain: "Title page → contents → introduction → body → conclusion → references. Missing elements cost structure marks."
        },
        {
          id: "l5e2",
          type: "mcq",
          concept: "word-count",
          lesson: "l5",
          tip: "The 4,000-word cap has fine print — some things count, some don't.",
          prompt: "Which of these is NOT counted in the 4,000-word limit?",
          choices: ["Tables, charts and equations", "The introduction", "Any quotations you include from your sources", "The conclusion"],
          answer: 0,
          explain: "Tables, charts, equations, citations and the bibliography don't count. Your own prose and any quotations do."
        },
        {
          id: "l5e3",
          type: "scenario",
          concept: "word-count",
          lesson: "l5",
          context: "Ben's essay is 4,350 words. He figures examiners won't mind a little extra effort.",
          prompt: "What actually happens?",
          choices: [
            "Examiners stop reading at word 4,000 — his conclusion may never be read",
            "He gets bonus marks for extra work",
            "Nothing — the limit is only a suggestion",
            "The essay is automatically failed and scored zero marks across all five criteria"
          ],
          answer: 0,
          explain: "Examiners are instructed not to read past 4,000 words. If your conclusion lives beyond the cap, for the examiner it doesn't exist."
        },
        {
          id: "l5i2",
          type: "info",
          lesson: "l5",
          icon: "🧭",
          title: "Three meetings and a form",
          text: "Your EE journey includes three official reflection meetings with your supervisor. The last one — the viva voce — is a short, friendly interview after your essay is done.\nAll three are recorded on the RPF form, where your 500-word reflective statement earns criterion E's 4 marks."
        },
        {
          id: "l5e4",
          type: "mcq",
          concept: "reflection-sessions",
          lesson: "l5",
          tip: "The EE journey has three official checkpoints with your supervisor.",
          prompt: "How many mandatory reflection sessions does the EE process include?",
          choices: ["Three", "One", "Ten", "None — reflection is optional"],
          answer: 0,
          explain: "Three: an initial session, an interim session, and a final one. Each is recorded on your RPF."
        },
        {
          id: "l5e5",
          type: "mcq",
          concept: "viva-voce",
          lesson: "l5",
          prompt: "What is the viva voce?",
          choices: [
            "The final reflection session — a short interview after your essay is complete",
            "A Latin poem you must recite from memory",
            "The first brainstorming meeting",
            "A formal oral examination that completely replaces the written essay for shy students"
          ],
          answer: 0,
          explain: "Viva voce ('with living voice') is the concluding 20–30 minute conversation celebrating and reflecting on your finished research."
        },
        {
          id: "l5e6",
          type: "fillblank",
          concept: "rpf",
          lesson: "l5",
          prompt: "Complete the fact.",
          text: "On the Reflection and progress form (RPF), your reflective statement may use at most ___ words.",
          options: ["500", "5,000", "50", "4,000"],
          answer: "500",
          explain: "500 words maximum — and it's the only thing criterion E assesses, worth 4 of the 30 marks. Never leave it blank!"
        },
        {
          id: "l5e7",
          type: "match",
          concept: "criteria",
          lesson: "l5",
          tip: "Five criteria, 30 marks. Know where the marks live.",
          prompt: "Match each assessment criterion to its focus:",
          pairs: [
            ["Criterion A", "Framework: question, methods, structure"],
            ["Criterion B", "Knowledge, terminology, concepts"],
            ["Criterion C", "Analysis and line of argument"],
            ["Criterion E", "Reflection on your growth"]
          ],
          explain: "A: framework (6). B: knowledge (6). C: analysis & argument (6). D: discussion & evaluation (8 — the biggest!). E: reflection (4)."
        },
        {
          id: "l5e8",
          type: "mcq",
          concept: "criteria",
          lesson: "l5",
          prompt: "Which criterion is worth the MOST marks?",
          choices: [
            "Criterion D — discussion and evaluation (8 marks)",
            "Criterion A — framework (6 marks)",
            "Criterion E — reflection (4 marks)",
            "They are all worth exactly the same number of marks to keep grading perfectly fair"
          ],
          answer: 0,
          explain: "D carries 8 of 30 marks — discussing the significance of findings and evaluating your own essay pays more than anything else."
        },
        {
          id: "l5e9",
          type: "order",
          concept: "reflection-sessions",
          lesson: "l5",
          prompt: "Order the milestones of the EE journey:",
          items: [
            "Choose subject and topic",
            "First reflection session — early ideas and draft RQ",
            "Interim reflection — progress and challenges",
            "Submit full draft for written comments",
            "Viva voce — final reflection on the finished essay"
          ],
          correctOrder: [0, 1, 2, 3, 4],
          explain: "Topic → initial session → interim session → one commented draft → viva voce. Your supervisor may comment on only ONE full draft."
        },
        {
          id: "l5t1",
          type: "typein",
          concept: "criteria",
          lesson: "l5",
          prompt: "The whole EE is graded out of how many marks? Type the number.",
          placeholder: "type a number",
          answer: "30",
          explain: "30 marks: A(6) + B(6) + C(6) + D(8) + E(4). Criterion D — discussion and evaluation — is the biggest prize."
        },
        {
          id: "l5e10",
          type: "truefalse",
          concept: "rpf",
          lesson: "l5",
          statement: "If the RPF is left blank, criterion E scores zero — even if the essay itself is brilliant.",
          answer: true,
          explain: "True. The reflective statement is the only evidence criterion E can assess. Blank form = 0 of those 4 marks, guaranteed."
        },
        {
          id: "l5e11",
          type: "scenario",
          concept: "essay-structure",
          lesson: "l5",
          context: "Priya hid her most important data analysis in Appendix C to save words, mentioning it only as \"see appendix\".",
          prompt: "Why is this risky?",
          choices: [
            "Examiners aren't required to read appendices — essential analysis may go unseen",
            "Appendices are illegal in the EE",
            "Appendix letters must be numbers instead",
            "It isn't risky at all — appendices are always read carefully and count fully toward marks"
          ],
          answer: 0,
          explain: "Anything essential to your argument must live in the body. Appendices are for supplementary material examiners may never open."
        }
      ]
    }
  ];
})(typeof window !== "undefined" ? window : globalThis);
