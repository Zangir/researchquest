/* ResearchQuest — Chapter 1 assembly: terminology gate, applied tasks,
 * chapter exam, placement test, and the path node list. */
(function (global) {
  "use strict";

  global.RQ_DATA = global.RQ_DATA || {};

  /* ================================================================
     TERMINOLOGY GATE — "The Word Vault"
     Pure concept/terminology checking (user flow step 3).
     ================================================================ */
  var gate = {
    id: "gate1",
    icon: "🗝️",
    title: "The Word Vault",
    blurb: "Prove you own the language of research",
    exercises: [
      {
        id: "g1e1",
        type: "match",
        concept: "primary-source",
        lesson: "l3",
        prompt: "Unlock the vault: match term to definition.",
        pairs: [
          ["Primary source", "First-hand data you collected"],
          ["Secondary source", "Someone else's analysis of data"],
          ["Literature review", "Survey of existing writing on a topic"],
          ["RRS", "Your personal research log"]
        ],
        explain: "Source vocabulary is the bedrock of research talk."
      },
      {
        id: "g1e2",
        type: "match",
        concept: "research-question",
        lesson: "l2",
        prompt: "Match term to definition.",
        pairs: [
          ["Research question", "The focused question driving the essay"],
          ["Double-barrelled", "Two questions disguised as one"],
          ["Higher-order stem", "'To what extent…?' style opener"],
          ["Arguable", "No self-evident answer; needs argument"]
        ],
        explain: "Question vocabulary — know the difference between a question and a trap."
      },
      {
        id: "g1e3",
        type: "match",
        concept: "academic-integrity",
        lesson: "l4",
        prompt: "Match term to definition.",
        pairs: [
          ["Plagiarism", "Using others' work as your own"],
          ["Collusion", "Co-producing 'individual' assessed work"],
          ["Paraphrase", "Same idea, your words — still cite it"],
          ["Citation", "In-text pointer to a source"]
        ],
        explain: "Integrity vocabulary — these words appear in every school's academic honesty policy."
      },
      {
        id: "g1e4",
        type: "mcq",
        concept: "rpf",
        lesson: "l5",
        prompt: "Which document records your three reflection sessions AND your 500-word reflective statement?",
        choices: [
          "The Reflection and progress form (RPF)",
          "The researcher's reflection space (RRS)",
          "The bibliography",
          "The contents page"
        ],
        answer: 0,
        explain: "RPF = official, submitted, assessed (criterion E). RRS = personal, private, never submitted. Don't mix them up!"
      },
      {
        id: "g1e5",
        type: "mcq",
        concept: "quantitative",
        lesson: "l3",
        prompt: "Survey answers to 'Rate your stress from 1 to 10' are…",
        choices: [
          "Quantitative — numbers you can statistically analyse",
          "Qualitative — because every rating ultimately describes a personal feeling in disguise",
          "Neither — ratings are not data",
          "Both at once, always"
        ],
        answer: 0,
        explain: "Numeric ratings from closed questions are quantitative. The open follow-up 'describe why' would give you qualitative data."
      },
      {
        id: "g1e6",
        type: "match",
        concept: "criteria",
        lesson: "l5",
        prompt: "Final lock: match the number to the fact.",
        pairs: [
          ["4,000", "Essay word limit"],
          ["500", "Reflective statement limit"],
          ["3", "Mandatory reflection sessions"],
          ["30", "Total assessment marks"]
        ],
        explain: "Four numbers every EE student should recite in their sleep."
      }
    ]
  };

  /* ================================================================
     APPLIED TASKS — "Field Challenge"
     Scenario tasks not from the books, testing transfer (flow step 4).
     ================================================================ */
  var applied = {
    id: "applied1",
    icon: "🧪",
    title: "Field Challenge",
    blurb: "Real research dilemmas — apply what you've learned",
    exercises: [
      {
        id: "a1e1",
        type: "scenario",
        concept: "focused-rq",
        lesson: "l2",
        context: "Zara loves marine biology. Her draft RQ: \"How does pollution affect the ocean?\" Her supervisor smiles and says: \"Which pollution? Which ocean? Affect what, exactly?\"",
        prompt: "Which revision best fixes Zara's question?",
        choices: [
          "To what extent does microplastic concentration affect coral bleaching rates in the Gulf reef systems?",
          "How does everything humans do affect all the oceans?",
          "What is pollution?",
          "Is the ocean important for humanity, and also should single-use plastic be banned worldwide immediately?"
        ],
        answer: 0,
        explain: "It names the pollutant, the effect and the location — focused, measurable, arguable. The last option is also double-barrelled!"
      },
      {
        id: "a1e2",
        type: "scenario",
        concept: "source-evaluation",
        lesson: "l3",
        context: "Researching vaccine history, Marco has four sources and can only deep-read two tonight:\nA) 2023 peer-reviewed medical history journal\nB) A university library archive of 1950s clinical records\nC) An anonymous conspiracy forum thread\nD) A meme page about doctors",
        prompt: "Which two deserve his evening?",
        choices: [
          "A and B — one strong secondary source, one primary archive",
          "C and D — controversial and funny sources keep readers far more engaged than boring journals",
          "A and C — balance science with rumours",
          "B and D — old records plus fresh humour"
        ],
        answer: 0,
        explain: "A gives peer-reviewed interpretation; B gives original primary evidence. C and D fail every reliability test: no author, no review, no cross-checking."
      },
      {
        id: "a1e3",
        type: "scenario",
        concept: "ai-tools",
        lesson: "l4",
        context: "Nina used an AI chatbot while researching renewable energy. She kept a log of her prompts, verified each claim in real journals, and cited the AI (tool, prompt, date) where she used its ideas. Her classmate pasted AI text straight into his draft.",
        prompt: "What should Nina tell her classmate?",
        choices: [
          "\"Submitting AI text as your own is an integrity breach — cite tools and verify claims like I did.\"",
          "\"Nice shortcut — nobody checks anyway.\"",
          "\"Using AI at all was already cheating, we're both doomed.\"",
          "\"Just change a few of the words here and there, and then the whole text automatically becomes your own work.\""
        ],
        answer: 0,
        explain: "AI = a citable research resource, never a ghost-writer. And swapping words doesn't transfer ownership of an idea — that's still plagiarism."
      },
      {
        id: "a1e4",
        type: "scenario",
        concept: "quantitative",
        lesson: "l3",
        context: "Omar studies how study-break length affects concentration. He collects: (1) test scores after 5 vs 20-minute breaks across 40 students, and (2) interviews where students describe how each break felt.",
        prompt: "What kind of research design is this?",
        choices: [
          "Mixed: quantitative scores plus qualitative interviews — the numbers show the effect, the interviews explain it",
          "Purely qualitative — everything involving people is qualitative",
          "Purely quantitative — interview recordings are automatically converted into numerical data by transcription software anyway",
          "Neither — you may only ever collect one type of data"
        ],
        answer: 0,
        explain: "Scores = quantitative (measurable), interviews = qualitative (meaning). Combining both is a classic, powerful design."
      },
      {
        id: "a1e5",
        type: "scenario",
        concept: "collusion",
        lesson: "l4",
        context: "Best friends Ali and Ben both write EEs about football economics. They share library books, discuss ideas at lunch, and then… Ben asks to copy Ali's analysis section 'just to adapt it a little'.",
        prompt: "Where exactly is the line?",
        choices: [
          "Sharing books and discussing ideas is fine; copying assessed text — even 'to adapt' — is collusion",
          "Everything they did counts as collusion, including sharing library books and discussing ideas over lunch",
          "Nothing is collusion between best friends",
          "It's only collusion if the teacher finds out"
        ],
        answer: 0,
        explain: "Collaboration on ideas: encouraged. Cooperation on assessed text: collusion for both students — including the one who shares."
      },
      {
        id: "a1e6",
        type: "scenario",
        concept: "word-count",
        lesson: "l5",
        context: "Final format check! Sofia's draft: 3,950 words of prose, plus 3 data tables, 12 equations, 40 citations and a bibliography. Her word processor shows '4,610 words total' and she panics.",
        prompt: "Is Sofia over the limit?",
        choices: [
          "No — tables, equations, citations and bibliography don't count; her assessed text is 3,950",
          "Yes — the word processor's total is always the final, official number that examiners must use",
          "Yes — equations count double",
          "No — because word limits are just suggestions"
        ],
        answer: 0,
        explain: "Count what examiners count: her own prose and quotations. Excluded elements (tables, equations, citations, bibliography) don't touch the 4,000 cap."
      },
      {
        id: "a1e7",
        type: "scenario",
        concept: "reflection-sessions",
        lesson: "l5",
        context: "Leo finished his essay in a heroic final week and asks his supervisor to skip 'those reflection meetings' since the essay is done anyway.",
        prompt: "What is his supervisor's correct answer?",
        choices: [
          "The three sessions are mandatory and recorded on the RPF — and the final one (viva voce) still lies ahead",
          "Sure — reflection is optional homework",
          "They can easily be replaced by a short text message summarising what you would have said in each of the meetings",
          "Only students with bad grades reflect"
        ],
        answer: 0,
        explain: "Three mandatory sessions, recorded on the RPF. The viva voce happens after completion — perfect timing for Leo. Plus: a blank RPF means 0 marks on criterion E."
      },
      {
        id: "a1e8",
        type: "scenario",
        concept: "secondary-source",
        lesson: "l3",
        context: "Hana's EE is in psychology. She excitedly plans to run a memory experiment on her classmates — until she checks the subject rules.",
        prompt: "What will she discover?",
        choices: [
          "Psychology EEs must use secondary sources only — no collecting her own data",
          "Psychology EEs actually require at least three separate experiments on human participants",
          "She may experiment on classmates without any rules",
          "Psychology cannot be an EE subject at all"
        ],
        answer: 0,
        explain: "Some subjects restrict methods: psychology EEs are secondary-research only. Always check subject-specific rules before planning your method!"
      }
    ]
  };

  /* ================================================================
     CHAPTER EXAM — "The Chapter Trial"
     Mixed, harder; hearts on; no requeue (one shot per question).
     ================================================================ */
  var exam = {
    id: "exam1",
    icon: "🏆",
    title: "The Chapter Trial",
    blurb: "Everything from Chapter 1 — pass to earn your crown",
    passMark: 70,
    exercises: [
      {
        id: "x1e1",
        type: "mcq",
        concept: "research",
        lesson: "l1",
        prompt: "Research differs from everyday searching because research is…",
        choices: [
          "Systematic: evidence is gathered with a method to answer a focused question",
          "Faster than ordinary searching because it always happens online with modern digital tools",
          "Based on the first result you find",
          "Whatever takes more than one hour"
        ],
        answer: 0,
        explain: "Method + evidence + focused question = research."
      },
      {
        id: "x1e2",
        type: "scenario",
        concept: "higher-order",
        lesson: "l2",
        context: "Four students pitch their RQs at the whiteboard.",
        prompt: "Whose question will support genuine analysis?",
        choices: [
          "\"To what extent did the 2018 sugar tax reduce soft-drink consumption among UK teens?\"",
          "\"When was the sugar tax introduced?\"",
          "\"What is sugar?\"",
          "\"Who is the current UK health minister, and which political party do they belong to?\""
        ],
        answer: 0,
        explain: "Only the 'to what extent' question demands weighing evidence — the others are lookup facts."
      },
      {
        id: "x1e3",
        type: "fillblank",
        concept: "focused-rq",
        lesson: "l2",
        prompt: "Complete the principle.",
        text: "A research question must be answerable within ___ words — otherwise narrow it.",
        options: ["4,000", "400", "40,000", "unlimited"],
        answer: "4,000",
        explain: "Scope discipline: if the question can't be answered properly in 4,000 words, it's a topic, not a question."
      },
      {
        id: "x1e4",
        type: "match",
        concept: "primary-source",
        lesson: "l3",
        prompt: "Match each source to why it's primary or secondary:",
        pairs: [
          ["Your 60-person survey", "Primary — data you collected"],
          ["Meta-analysis of 40 studies", "Secondary — synthesises others' work"],
          ["Letters from a 1912 explorer", "Primary — original document"],
          ["Documentary about the explorer", "Secondary — retells and interprets"]
        ],
        explain: "Original material vs. interpretation — the distinction survives every subject."
      },
      {
        id: "x1e5",
        type: "mcq",
        concept: "source-evaluation",
        lesson: "l3",
        prompt: "Which combination makes a source MOST trustworthy?",
        choices: [
          "Named expert author + peer review + recent + verifiable references",
          "Anonymous author + massively viral + written in a very confident, persuasive tone",
          "Old + unreferenced + but beautifully designed",
          "Popular + funny + shared by friends"
        ],
        answer: 0,
        explain: "Authority, review, currency, verifiability — the four pillars of source reliability."
      },
      {
        id: "x1e6",
        type: "scenario",
        concept: "plagiarism",
        lesson: "l4",
        context: "Under deadline pressure, four students take shortcuts. Only ONE stays within the rules.",
        prompt: "Who is safe?",
        choices: [
          "Dana: quotes a paragraph with quotation marks and a full citation",
          "Eli: copies a whole paragraph from a website but carefully changes every third word of it",
          "Fay: submits an essay her cousin wrote last year",
          "Gus: pastes AI-generated analysis as his own"
        ],
        answer: 0,
        explain: "Quotation + attribution = honest. Word-swapping, recycled essays, and AI ghost-writing are all integrity breaches."
      },
      {
        id: "x1e7",
        type: "mcq",
        concept: "collusion",
        lesson: "l4",
        prompt: "Discussing ideas with a classmate is ___; writing your 'individual' analysis together is ___.",
        choices: [
          "encouraged … collusion",
          "collusion … encouraged",
          "banned … banned",
          "impossible … mandatory"
        ],
        answer: 0,
        explain: "Ideas may be shared; assessed work may not be co-produced."
      },
      {
        id: "x1e8",
        type: "order",
        concept: "essay-structure",
        lesson: "l5",
        prompt: "Rebuild the essay skeleton in order:",
        items: ["Title page", "Contents page", "Introduction", "Body", "Conclusion", "References"],
        correctOrder: [0, 1, 2, 3, 4, 5],
        explain: "Six elements, one fixed order — the examiner's mental checklist."
      },
      {
        id: "x1e9",
        type: "mcq",
        concept: "word-count",
        lesson: "l5",
        prompt: "Which list contains ONLY items excluded from the word count?",
        choices: [
          "Tables, equations, citations, bibliography",
          "Introduction, conclusion, quotations",
          "Body paragraphs and footnote commentary",
          "Everything that appears on the first three pages of the submitted document"
        ],
        answer: 0,
        explain: "Your prose and quotations count; the scaffolding (tables, equations, citations, bibliography) does not."
      },
      {
        id: "x1e10",
        type: "mcq",
        concept: "viva-voce",
        lesson: "l5",
        prompt: "The viva voce is best described as…",
        choices: [
          "A concluding 20–30 minute reflective interview after the essay is finished",
          "A written re-examination where you answer new questions about your essay under timed conditions",
          "The first meeting where you pick a topic",
          "An optional celebration party"
        ],
        answer: 0,
        explain: "It's the third mandatory reflection session — a conversation about how you grew as a researcher."
      },
      {
        id: "x1e11",
        type: "scenario",
        concept: "rrs",
        lesson: "l3",
        context: "Ravi found a perfect quote three weeks ago… on 'some website'. He never noted where. Now his draft is due.",
        prompt: "What habit would have saved Ravi?",
        choices: [
          "Recording every source's full details in his RRS the moment he found it",
          "Training himself to trust his own memory more confidently through daily practice",
          "Using the quote without a citation — it's only one quote",
          "Inventing a plausible-looking source"
        ],
        answer: 0,
        explain: "Log sources immediately in your researcher's reflection space: author, title, URL, date. Fabricating or omitting citations is an integrity breach."
      },
      {
        id: "x1e12",
        type: "mcq",
        concept: "criteria",
        lesson: "l5",
        prompt: "Your finished EE is graded out of…",
        choices: ["30 marks across five criteria (A–E)", "100 marks across ten detailed criteria with strict deductions", "10 marks, pass/fail", "No marks — only comments"],
        answer: 0,
        explain: "A (6) + B (6) + C (6) + D (8) + E (4) = 30 marks, converted to letter grades A–E."
      }
    ]
  };

  /* ================================================================
     PLACEMENT TEST — level check before the path (flow step 1)
     Questions span all lessons; result can skip up to 3 lessons.
     ================================================================ */
  var placement = {
    id: "placement",
    title: "Placement Quest",
    blurb: "12 questions to find your perfect starting point",
    exercises: [
      {
        id: "p1",
        type: "mcq",
        concept: "research",
        lesson: "l1",
        prompt: "Which activity counts as research?",
        choices: [
          "Systematically testing how light affects plant growth and analysing results",
          "Reading a single gardening blog post and trusting everything it says about all plants",
          "Watching a gardening video",
          "Buying a plant"
        ],
        answer: 0,
        explain: "Research is a systematic investigation to answer a focused question."
      },
      {
        id: "p2",
        type: "mcq",
        concept: "extended-essay",
        lesson: "l1",
        prompt: "The Extended Essay word limit is…",
        choices: ["4,000 words", "1,000 words", "10,000 words", "unlimited"],
        answer: 0,
        explain: "4,000 words — a hard cap."
      },
      {
        id: "p3",
        type: "truefalse",
        concept: "supervisor",
        lesson: "l1",
        statement: "Your supervisor may write parts of your essay if you're stuck.",
        answer: false,
        explain: "Supervisors guide with questions and comments — never write or edit your work."
      },
      {
        id: "p4",
        type: "mcq",
        concept: "higher-order",
        lesson: "l2",
        prompt: "Which is the strongest EE research question?",
        choices: [
          "To what extent did streaming services change album production length between 2010 and 2020?",
          "What is music streaming?",
          "When exactly was the music streaming service Spotify founded, and in which Scandinavian country?",
          "Is music good?"
        ],
        answer: 0,
        explain: "Analytical stem + focused scope = strong RQ."
      },
      {
        id: "p5",
        type: "mcq",
        concept: "double-barrelled",
        lesson: "l2",
        prompt: "\"How did the printing press change religion, and how does social media affect politics today?\" This question is…",
        choices: [
          "Double-barrelled — two investigations in one",
          "Perfectly focused and ready to research without any further changes at all",
          "Too narrow",
          "A hypothesis"
        ],
        answer: 0,
        explain: "The 'and' smuggles in a second question — pick one."
      },
      {
        id: "p6",
        type: "mcq",
        concept: "primary-source",
        lesson: "l3",
        prompt: "An interview YOU conduct with a local historian is a…",
        choices: ["Primary source", "Secondary source", "Tertiary source", "Bibliography"],
        answer: 0,
        explain: "You gathered it first-hand: primary."
      },
      {
        id: "p7",
        type: "mcq",
        concept: "literature-review",
        lesson: "l3",
        prompt: "A literature review is…",
        choices: [
          "A survey of existing writing on your topic",
          "A review of your favourite fiction book",
          "The list of quotes in your conclusion",
          "An optional extra activity reserved only for the keenest students with spare time"
        ],
        answer: 0,
        explain: "Required in every EE — it maps the existing conversation."
      },
      {
        id: "p8",
        type: "mcq",
        concept: "qualitative",
        lesson: "l3",
        prompt: "Open-ended interview answers describing how participants FELT are…",
        choices: ["Qualitative data", "Quantitative data", "Invalid data", "Statistical data"],
        answer: 0,
        explain: "Feelings and descriptions = qualitative."
      },
      {
        id: "p9",
        type: "mcq",
        concept: "paraphrase",
        lesson: "l4",
        prompt: "You rewrite a source's idea completely in your own words. You must…",
        choices: [
          "Still cite the source — the idea isn't yours",
          "Do nothing — once you change the words, the idea legally becomes your own work",
          "Add quotation marks around your own words",
          "Email the author for permission"
        ],
        answer: 0,
        explain: "Paraphrase = borrowed idea = citation required."
      },
      {
        id: "p10",
        type: "mcq",
        concept: "ai-tools",
        lesson: "l4",
        prompt: "Which AI use is acceptable in an EE?",
        choices: [
          "Using AI as one cited research resource, with claims verified elsewhere",
          "Having AI write your introduction and conclusion while you handle the middle sections yourself",
          "Pasting AI text and changing a few words",
          "Submitting AI analysis as your own thinking"
        ],
        answer: 0,
        explain: "AI can inform research when acknowledged; it may never author your essay."
      },
      {
        id: "p11",
        type: "mcq",
        concept: "reflection-sessions",
        lesson: "l5",
        prompt: "How many mandatory reflection sessions are there, and what is the last one called?",
        choices: [
          "Three; the viva voce",
          "One; the finale",
          "Five; the defence",
          "None; reflection is optional"
        ],
        answer: 0,
        explain: "Three sessions, ending with the viva voce interview."
      },
      {
        id: "p12",
        type: "mcq",
        concept: "word-count",
        lesson: "l5",
        prompt: "Which items are EXCLUDED from the 4,000-word count?",
        choices: [
          "Tables, equations, citations and the bibliography",
          "Quotations and the conclusion",
          "The introduction",
          "Nothing is excluded — every single word that appears in the file counts toward the limit"
        ],
        answer: 0,
        explain: "Scaffolding is free; your prose and quotations count."
      }
    ]
  };

  /* ================================================================
     CHAPTER + PATH ASSEMBLY
     ================================================================ */
  global.RQ_DATA.gate = gate;
  global.RQ_DATA.applied = applied;
  global.RQ_DATA.exam = exam;
  global.RQ_DATA.placement = placement;

  global.RQ_DATA.chapter = {
    id: "ch1",
    title: "Chapter 1 · Research Foundations",
    tagline: "What research is, how questions work, and how the Extended Essay journey unfolds",
    // Path order. kind: lesson | gate | applied | exam
    nodes: (function () {
      var lessons = global.RQ_DATA.lessons;
      function lessonNode(i) {
        return {
          kind: "lesson",
          id: lessons[i].id,
          icon: lessons[i].icon,
          title: lessons[i].title,
          blurb: lessons[i].blurb,
          exercises: lessons[i].exercises
        };
      }
      return [
        lessonNode(0),
        lessonNode(1),
        lessonNode(2),
        { kind: "gate", id: gate.id, icon: gate.icon, title: gate.title, blurb: gate.blurb, exercises: gate.exercises },
        lessonNode(3),
        lessonNode(4),
        { kind: "applied", id: applied.id, icon: applied.icon, title: applied.title, blurb: applied.blurb, exercises: applied.exercises },
        { kind: "exam", id: exam.id, icon: exam.icon, title: exam.title, blurb: exam.blurb, exercises: exam.exercises, passMark: exam.passMark }
      ];
    })()
  };

  /** Lesson ids in path order (used by placement outcome). */
  global.RQ_DATA.lessonOrder = ["l1", "l2", "l3", "l4", "l5"];

  /** Index exercises by concept for review generation. */
  global.RQ_DATA.exercisesByConcept = (function () {
    var map = {};
    function add(list) {
      for (var i = 0; i < list.length; i++) {
        var ex = list[i];
        if (!ex.concept) continue;
        if (!map[ex.concept]) map[ex.concept] = [];
        map[ex.concept].push(ex);
      }
    }
    var L = global.RQ_DATA.lessons;
    for (var i = 0; i < L.length; i++) add(L[i].exercises);
    add(gate.exercises);
    add(applied.exercises);
    return map;
  })();
})(typeof window !== "undefined" ? window : globalThis);
