/* ResearchQuest — Academic Writing course */
(function (global) {
  "use strict";
  var D = (global.RQ_DATA = global.RQ_DATA || {});
  D.concepts = D.concepts || {};
  Object.assign(D.concepts, {
    "aw-topic-funnel": {
      term: "Topic funnel",
      def: "The narrowing move from a broad area of interest down to one specific angle you can actually cover"
    },
    "aw-feasibility": {
      term: "Feasibility",
      def: "Whether a topic can really be done: sources exist and it fits your time, tools and word limit"
    },
    "aw-research-gap": {
      term: "Research gap",
      def: "A question the existing sources haven't properly answered yet — the space your paper can fill"
    },
    "aw-source-check": {
      term: "Source check",
      def: "A quick search to confirm enough usable sources exist before you commit to a topic"
    },
    "aw-working-thesis": {
      term: "Working thesis",
      def: "A one-sentence draft answer to your question that you expect to sharpen as research develops"
    },
    "aw-thesis-anatomy": {
      term: "Thesis anatomy",
      def: "The two parts every thesis needs: an arguable claim plus the reason that supports it"
    },
    "aw-scope": {
      term: "Scope",
      def: "How much ground your thesis promises to cover — it must shrink to fit your word count"
    },
    "aw-outline": {
      term: "Outline",
      def: "The skeleton of the essay written before drafting, with one point per body section"
    },
    "aw-peell": {
      term: "PEELL paragraph",
      def: "A five-part body paragraph: Point, Evidence, Explain, Link to thesis, Link to the next paragraph"
    },
    "aw-signposting": {
      term: "Signposting",
      def: "Words like 'however' and 'therefore' that show the reader where the argument is heading"
    },
    "aw-intro-conclusion": {
      term: "Intro & conclusion jobs",
      def: "The intro sets up question, thesis and route map; the conclusion delivers the answer and its significance"
    },
    "aw-register": {
      term: "Formal register",
      def: "The professional tone of academic writing: precise words, no slang or contractions — formal, not fancy"
    },
    "aw-clarity": {
      term: "Clarity",
      def: "Writing the reader understands on first pass: short sentences, active voice, one idea at a time"
    },
    "aw-revision": {
      term: "Revision vs proofreading",
      def: "Revising makes big changes to structure and argument; proofreading fixes surface errors last"
    }
  });

  D.courseWriting = {
    id: "writing",
    icon: "✍️",
    color: "#0ea5e9",
    title: "Academic Writing",
    tagline: "From blank page to polished paper, step by step",
    chapters: [
      /* ================================================================
         CHAPTER AW1 — Choosing Your Topic
         ================================================================ */
      {
        id: "aw1",
        icon: "🎯",
        title: "Choosing Your Topic",
        tagline: "Find a topic you love, funnel it down, and turn it into a thesis",
        keywords: [
          "topic funnel",
          "feasibility",
          "research gap",
          "source check",
          "working thesis",
          "arguable claim",
          "claim + reason",
          "scope"
        ],
        outcomes: {
          knowledge: [
            "What makes a topic both interesting and feasible",
            "How the topic funnel narrows a broad area to one specific angle",
            "What a research gap is and why filling one matters",
            "The anatomy of a thesis: an arguable claim plus a reason"
          ],
          skills: [
            "Narrow a broad interest into a topic you can actually cover",
            "Run a quick source check before committing to a topic",
            "Draft a working thesis with a claim and a 'because' reason"
          ]
        },
        nodes: [
          /* ---------------- LESSON aw1l1 ---------------- */
          {
            kind: "lesson",
            id: "aw1l1",
            icon: "🧭",
            title: "Finding a Topic Worth Writing About",
            blurb: "Interest × feasibility, the funnel, and spotting your gap",
            exercises: [
              {
                id: "aw1l1e1",
                type: "info",
                lesson: "aw1l1",
                icon: "💡",
                title: "Interest × Feasibility",
                text: "A great topic passes two tests at once. Interest: you genuinely want to spend weeks with it. Feasibility: you can actually finish it — sources exist, and it fits your time and word limit.\nA fascinating topic you can't research is a trap. A doable topic you find boring is a slow punishment. You need both."
              },
              {
                id: "aw1l1e2",
                type: "mcq",
                concept: "aw-feasibility",
                lesson: "aw1l1",
                prompt: "A topic passes the feasibility test when…",
                choices: [
                  "It sounds impressive when you announce it to the class",
                  "Nobody in history has ever written about it before",
                  "Sources exist and it fits your time and word limit",
                  "Your best friend has already agreed to help you write it"
                ],
                answer: 2,
                explain: "Feasible = finishable. If the sources, time and word count line up, the topic can actually become a paper."
              },
              {
                id: "aw1l1e3",
                type: "scenario",
                concept: "aw-feasibility",
                lesson: "aw1l1",
                context: "Jonas picks 'maritime insurance law' purely because it sounds impressive. Two weeks in, he dreads every reading session and has taken almost no notes.",
                prompt: "What should Jonas do?",
                choices: [
                  "Switch to a topic he is genuinely curious about",
                  "Push on — impressive-sounding topics automatically earn better grades",
                  "Stop taking notes so the reading feels less boring",
                  "Copy a classmate's topic since theirs looks more fun"
                ],
                answer: 0,
                explain: "Interest is fuel. A topic you dread produces shallow reading and a flat paper — curiosity is what keeps research going for weeks."
              },
              {
                id: "aw1l1e4",
                type: "info",
                lesson: "aw1l1",
                icon: "🔽",
                title: "The Topic Funnel",
                text: "Start broad, then narrow in steps: a big area, then a slice of it, then one specific angle.\nExample: Sport → sports injuries → knee injuries in female footballers → why their injury rates differ from men's.\nWhile funnelling, hunt for a research gap: a question the existing sources haven't properly answered yet. That gap is where your paper earns its place."
              },
              {
                id: "aw1l1e5",
                type: "order",
                concept: "aw-topic-funnel",
                lesson: "aw1l1",
                prompt: "Arrange these from broadest to narrowest, like a topic funnel:",
                items: [
                  "Food",
                  "Food marketing",
                  "Junk-food adverts aimed at children",
                  "How cartoon mascots on cereal boxes sway children's snack choices"
                ],
                correctOrder: [0, 1, 2, 3],
                explain: "Broad area → slice → specific angle → one researchable question. Each funnel step cuts what you must cover."
              },
              {
                id: "aw1l1e6",
                type: "fillblank",
                concept: "aw-topic-funnel",
                lesson: "aw1l1",
                prompt: "Complete the rule.",
                text: "The topic funnel moves from a broad area of interest down to one ___ angle you can actually cover.",
                options: ["specific", "vague", "popular", "expensive"],
                answer: "specific",
                explain: "Broad topics drown you in material. A specific angle is small enough to cover deeply — that's the whole point of the funnel."
              },
              {
                id: "aw1l1e7",
                type: "mcq",
                concept: "aw-research-gap",
                lesson: "aw1l1",
                prompt: "What is a research gap?",
                choices: [
                  "The pause you take between reading two sources",
                  "A question the existing sources haven't properly answered yet",
                  "A topic so popular that thousands of papers already cover every angle of it",
                  "A missing chapter in a library book"
                ],
                answer: 1,
                explain: "A gap is unanswered space in the existing writing. Filling one means your paper adds something instead of repeating what's known."
              },
              {
                id: "aw1l1e8",
                type: "typein",
                concept: "aw-research-gap",
                lesson: "aw1l1",
                prompt: "Sources cover ocean plastic, and sources cover fishing nets — but nobody has studied nets as a plastic source in your region. This unanswered space is called a research ___.",
                answer: "gap",
                placeholder: "one word",
                explain: "That's a research gap — a question the current sources leave open. Spotting one turns a decent topic into a valuable one."
              },
              {
                id: "aw1l1e9",
                type: "scenario",
                concept: "aw-source-check",
                lesson: "aw1l1",
                context: "Chen shortlists two topics. Before choosing, he spends one evening searching the library database: twelve solid sources for topic A — and only one blog post for topic B.",
                prompt: "What has Chen just done right?",
                choices: [
                  "He waited until his supervisor could tell him which topic he should pick",
                  "A source check — confirming evidence exists before committing",
                  "Nothing — checking sources before choosing wastes valuable writing time",
                  "He proved topic B is better because rare topics are more original"
                ],
                answer: 1,
                explain: "A quick source check before committing saves weeks. A topic with no findable sources is a dead end, however exciting it sounds."
              },
              {
                id: "aw1l1e10",
                type: "typein",
                open: true,
                concept: "aw-topic-funnel",
                lesson: "aw1l1",
                context: "Example funnel: Space → satellites → space junk → how one megaconstellation adds to collision risk.",
                prompt: "Your turn! Pick a broad area you genuinely like (sport, games, food, music…) and funnel it down. Type ONE narrowed topic — specific enough for a short paper.",
                checks: [
                  { kind: "minWords", n: 5, hint: "Give at least 5 words — name the specific angle, not just the area" },
                  { kind: "maxWords", n: 30, hint: "Keep it under 30 words — a topic is a phrase, not a paragraph" }
                ],
                explain: "Nice narrowing! If your topic names a specific group, place or effect, the funnel did its job. Next step: check sources exist for it."
              }
            ]
          },

          /* ---------------- LESSON aw1l2 ---------------- */
          {
            kind: "lesson",
            id: "aw1l2",
            icon: "🎯",
            title: "From Topic to Thesis",
            blurb: "Turn your narrowed topic into a claim worth defending",
            exercises: [
              {
                id: "aw1l2e1",
                type: "info",
                lesson: "aw1l2",
                icon: "🧪",
                title: "The Working Thesis",
                text: "A thesis is the one-sentence answer your paper defends. A WORKING thesis is your first draft of it — a best guess you write early so your research has a target.\nIt's called 'working' because it's allowed to change. As evidence comes in, you sharpen it, bend it, or replace it. That's not failure; that's the method."
              },
              {
                id: "aw1l2e2",
                type: "mcq",
                concept: "aw-working-thesis",
                lesson: "aw1l2",
                prompt: "What makes a thesis a 'working' thesis?",
                choices: [
                  "It only works if you never show it to anyone before the deadline",
                  "It has already been approved and can no longer be edited",
                  "It's a draft answer you expect to sharpen as you research",
                  "It contains at least three quotations from famous scholars"
                ],
                answer: 2,
                explain: "'Working' means in progress. You write it early to aim your research, then revise it as the evidence teaches you more."
              },
              {
                id: "aw1l2e3",
                type: "truefalse",
                concept: "aw-working-thesis",
                lesson: "aw1l2",
                statement: "Once written, a working thesis is locked in and can never be changed.",
                answer: false,
                explain: "False! Changing your working thesis when the evidence demands it is exactly how it's supposed to work."
              },
              {
                id: "aw1l2e4",
                type: "mcq",
                concept: "arguable",
                lesson: "aw1l2",
                prompt: "A thesis must be arguable. Which of these is an arguable claim — not just a fact?",
                choices: [
                  "The Great Wall of China took many centuries and several dynasties to build",
                  "Water boils at 100°C at sea level",
                  "The Berlin Wall fell in 1989",
                  "Homework does more harm than good for primary pupils"
                ],
                answer: 3,
                explain: "A fact can be checked and closed; a claim can be reasonably disputed. Only a disputable claim gives your paper something to argue."
              },
              {
                id: "aw1l2e5",
                type: "info",
                lesson: "aw1l2",
                icon: "🧩",
                title: "Claim + Reason, Sized to Fit",
                text: "Thesis anatomy is simple: an arguable CLAIM plus a REASON. 'School should start later' is a claim; add 'because sleep-deprived teenagers learn less' and you have a thesis.\nOne more check: scope. A 1,500-word paper cannot defend a claim about 'the whole world'. Shrink the claim until your word count can actually carry it."
              },
              {
                id: "aw1l2e6",
                type: "match",
                concept: "aw-thesis-anatomy",
                lesson: "aw1l2",
                prompt: "Match each term to its meaning:",
                pairs: [
                  ["Claim", "The position your essay defends"],
                  ["Reason", "The 'because…' that props up the claim"],
                  ["Fact", "A true statement nobody can argue with"],
                  ["Working thesis", "Claim + reason, still open to change"]
                ],
                explain: "Claim + reason = thesis. A fact alone can't be a thesis because there's nothing left to argue."
              },
              {
                id: "aw1l2e7",
                type: "typein",
                concept: "aw-thesis-anatomy",
                lesson: "aw1l2",
                prompt: "Complete the anatomy: a thesis = an arguable ___ plus a reason.",
                answer: "claim",
                accept: ["position"],
                placeholder: "one word",
                explain: "Claim + reason. The claim states your position; the reason tells the reader why they should take it seriously."
              },
              {
                id: "aw1l2e8",
                type: "scenario",
                concept: "aw-scope",
                lesson: "aw1l2",
                context: "Fatima's essay limit is 1,500 words. Her working thesis: 'Social media reshapes democracy across the entire world because it changes how all citizens get news.'",
                prompt: "What's the smartest fix?",
                choices: [
                  "Narrow the scope — one platform, one country, one effect",
                  "Keep the thesis and simply write shorter paragraphs about each of the world's regions",
                  "Ask for a higher word limit so the thesis can stay global",
                  "Delete the 'because' clause to save a few words"
                ],
                answer: 0,
                explain: "Scope must fit the word count. 'The entire world' needs a book; 1,500 words can honestly defend one platform, one place, one effect."
              },
              {
                id: "aw1l2e9",
                type: "fillblank",
                concept: "aw-scope",
                lesson: "aw1l2",
                prompt: "Complete the scoping rule.",
                text: "A small word count needs a ___ thesis — less ground, covered more deeply.",
                options: ["narrower", "broader", "vaguer", "longer"],
                answer: "narrower",
                explain: "Depth beats coverage. Shrinking the claim is how a short paper stays convincing instead of skimming everything thinly."
              },
              {
                id: "aw1l2e10",
                type: "typein",
                open: true,
                concept: "aw-working-thesis",
                lesson: "aw1l2",
                context: "Shape: '<Your claim>, because <your reason>.' Example: 'School should start later, because sleep-deprived teenagers learn less.'",
                prompt: "Draft a working thesis for a topic you care about: one sentence with a claim AND a reason.",
                checks: [
                  { kind: "minWords", n: 8, hint: "Write at least 8 words — a claim plus a reason" },
                  { kind: "regex", pattern: "\\b(because|since|as)\\b", flags: "i", hint: "Include your reason with 'because', 'since' or 'as'" }
                ],
                explain: "That's a working thesis — a claim carrying its reason. Expect to sharpen it as your evidence comes in; that's the 'working' part."
              }
            ]
          },

          /* ---------------- CHECKPOINT aw1x ---------------- */
          {
            kind: "exam",
            id: "aw1x",
            icon: "🏁",
            title: "Checkpoint: Topic & Thesis",
            blurb: "Prove you can funnel a topic and build a thesis",
            passMark: 70,
            exercises: [
              {
                id: "aw1xe1",
                type: "order",
                concept: "aw-topic-funnel",
                lesson: "aw1l1",
                prompt: "Run the topic funnel: order these from broadest to narrowest.",
                items: [
                  "Music",
                  "Music streaming",
                  "Streaming royalties for small artists",
                  "How one platform's royalty model affects new artists' income"
                ],
                correctOrder: [0, 1, 2, 3],
                explain: "Area → slice → angle → researchable question. Every step down the funnel makes the paper more finishable."
              },
              {
                id: "aw1xe2",
                type: "scenario",
                concept: "aw-feasibility",
                lesson: "aw1l1",
                context: "Leo has two weeks left and picks a topic that needs a gas chromatography machine. His school doesn't own one, and no lab nearby will lend it.",
                prompt: "What's the verdict on Leo's topic?",
                choices: [
                  "Feasible — enthusiasm can substitute for missing equipment",
                  "Not feasible — he can't actually gather the evidence",
                  "Feasible — he can simply invent plausible readings to fill the table",
                  "Not a problem — essays never really need evidence anyway"
                ],
                answer: 1,
                explain: "Feasibility means the evidence is gatherable with your time and tools. No access to the method = no data = no paper."
              },
              {
                id: "aw1xe3",
                type: "truefalse",
                concept: "aw-research-gap",
                lesson: "aw1l1",
                statement: "A research gap is a question that existing sources have not yet properly answered.",
                answer: true,
                explain: "True — and it's precious: a gap is the space where your paper contributes something instead of repeating what's already written."
              },
              {
                id: "aw1xe4",
                type: "mcq",
                concept: "aw-source-check",
                lesson: "aw1l1",
                prompt: "When is the right moment to check that good sources actually exist?",
                choices: [
                  "Before committing to the topic",
                  "After the essay is fully written, while building the bibliography",
                  "Only if your supervisor specifically asks to see your source list",
                  "Never — strong writing makes sources unnecessary"
                ],
                answer: 0,
                explain: "The source check comes before commitment. Discovering there are no sources in week five is the most expensive mistake in research."
              },
              {
                id: "aw1xe5",
                type: "fillblank",
                concept: "aw-working-thesis",
                lesson: "aw1l2",
                prompt: "Complete the definition.",
                text: "A ___ thesis is a draft answer you keep refining as the research develops.",
                options: ["working", "final", "secret", "quoted"],
                answer: "working",
                explain: "The working thesis aims your research early and bends to the evidence later. It's a compass, not a contract."
              },
              {
                id: "aw1xe6",
                type: "mcq",
                concept: "arguable",
                lesson: "aw1l2",
                prompt: "Which of these is a plain fact — and therefore CANNOT work as a thesis?",
                choices: [
                  "School uniforms do more good than harm in primary classrooms",
                  "Mount Everest is Earth's highest mountain above sea level",
                  "Streaming has improved music more than it has damaged it",
                  "Homework should be banned on weekends"
                ],
                answer: 1,
                explain: "Everest's height is settled — there is nothing to argue. A thesis needs a claim reasonable people could dispute."
              },
              {
                id: "aw1xe7",
                type: "match",
                concept: "aw-thesis-anatomy",
                lesson: "aw1l2",
                prompt: "Match each thesis part to its job:",
                pairs: [
                  ["Claim", "What you argue"],
                  ["Reason", "Why your claim holds"],
                  ["Scope", "How much ground the thesis covers"],
                  ["Fact", "True, but nothing left to argue about"]
                ],
                explain: "Claim + reason make the thesis; scope sizes it to the word count; a bare fact can never be one."
              },
              {
                id: "aw1xe8",
                type: "typein",
                concept: "aw-scope",
                lesson: "aw1l2",
                prompt: "Trimming a thesis so it fits the word count means adjusting its ___.",
                answer: "scope",
                placeholder: "one word",
                explain: "Scope is the ground your thesis promises to cover. Small word count → narrow scope → deep, convincing coverage."
              },
              {
                id: "aw1xe9",
                type: "scenario",
                concept: "aw-thesis-anatomy",
                lesson: "aw1l2",
                context: "Priya proudly shows her thesis: 'Fast fashion is bad.'",
                prompt: "What is her thesis missing?",
                choices: [
                  "A reason — there is no 'because' backing the claim",
                  "A quotation from at least one famous fashion designer",
                  "Nothing — short theses are automatically strong theses",
                  "More adjectives to make 'bad' sound more dramatic"
                ],
                answer: 0,
                explain: "'Fast fashion is bad' is a claim without a reason (and 'bad' is vague). Add 'because…' and name the specific harm."
              }
            ]
          }
        ]
      },

      /* ================================================================
         CHAPTER AW2 — Writing the Paper
         ================================================================ */
      {
        id: "aw2",
        icon: "📝",
        title: "Writing the Paper",
        tagline: "Build strong paragraphs, sound scholarly, and polish in the right order",
        keywords: [
          "outline",
          "PEELL paragraph",
          "signposting",
          "introduction",
          "conclusion",
          "formal register",
          "active voice",
          "revision",
          "proofreading"
        ],
        outcomes: {
          knowledge: [
            "Why an outline comes before a draft",
            "The five parts of a PEELL paragraph and the job of each",
            "The different jobs of the introduction and the conclusion",
            "The difference between revising and proofreading"
          ],
          skills: [
            "Build paragraphs that state, prove, explain and link one point",
            "Rewrite casual sentences in clear, formal academic register",
            "Revise for structure first, then proofread the surface"
          ]
        },
        nodes: [
          /* ---------------- LESSON aw2l1 ---------------- */
          {
            kind: "lesson",
            id: "aw2l1",
            icon: "🧱",
            title: "Structure & Paragraph Craft",
            blurb: "Outlines, PEELL paragraphs and signposts that guide the reader",
            exercises: [
              {
                id: "aw2l1e1",
                type: "info",
                lesson: "aw2l1",
                icon: "🗂️",
                title: "Outline Before You Write",
                text: "Never start a paper by typing the first sentence. Build an outline first: the skeleton of your argument, one bullet per body section, each bullet one point that serves the thesis.\nMoving a bullet takes two seconds. Moving a finished section means rewriting for an hour. Outlines make structure problems cheap to fix."
              },
              {
                id: "aw2l1e2",
                type: "mcq",
                concept: "aw-outline",
                lesson: "aw2l1",
                prompt: "Why build an outline before drafting?",
                choices: [
                  "Structure problems show up while they're still cheap to fix",
                  "Examiners award a separate grade for the outline document itself",
                  "It removes the need to write an introduction later",
                  "It guarantees the essay will need no revision at all afterwards"
                ],
                answer: 0,
                explain: "An outline exposes duplicate points, missing steps and bad order before any prose exists — when fixing them costs seconds."
              },
              {
                id: "aw2l1e3",
                type: "info",
                lesson: "aw2l1",
                icon: "🧱",
                title: "The PEELL Paragraph",
                text: "Strong body paragraphs follow PEELL: Point (state the paragraph's one idea), Evidence (data or a quote that backs it), Explain (how the evidence proves the point), Link (tie it back to your thesis), Link (hand over to the next paragraph).\nOne paragraph, one point. If a paragraph makes two points, it's two paragraphs in a trench coat."
              },
              {
                id: "aw2l1e4",
                type: "order",
                concept: "aw-peell",
                lesson: "aw2l1",
                prompt: "Put the PEELL paragraph moves in order:",
                items: [
                  "State the point",
                  "Present the evidence",
                  "Explain how the evidence proves the point",
                  "Link back to the thesis",
                  "Link forward to the next paragraph"
                ],
                correctOrder: [0, 1, 2, 3, 4],
                explain: "Point → Evidence → Explain → Link to thesis → Link onward. Evidence without the Explain step is just decoration."
              },
              {
                id: "aw2l1e5",
                type: "match",
                concept: "aw-peell",
                lesson: "aw2l1",
                prompt: "Match each sentence to its PEELL stage:",
                pairs: [
                  ["'Uniforms reduce visible income differences.'", "Point"],
                  ["'In a survey of 200 pupils, 68% said clothing pressure fell.'", "Evidence"],
                  ["'This suggests attention shifts from wardrobe to work.'", "Explain"],
                  ["'So uniforms support the wider case that they help more than harm.'", "Link"]
                ],
                explain: "Point states, Evidence backs, Explain interprets, Link connects to the thesis. Each sentence has a distinct job."
              },
              {
                id: "aw2l1e6",
                type: "typein",
                concept: "aw-peell",
                lesson: "aw2l1",
                prompt: "How many parts does a PEELL paragraph have? (Type the number.)",
                answer: "5",
                accept: ["five"],
                placeholder: "a number",
                explain: "Five: Point, Evidence, Explain, Link to thesis, Link to the next paragraph — two E's and two L's."
              },
              {
                id: "aw2l1e7",
                type: "typein",
                open: true,
                concept: "aw-peell",
                lesson: "aw2l1",
                context: "Remember: the Point is one clear sentence stating the paragraph's single idea — no evidence yet, no 'because' chains.",
                prompt: "Write the POINT sentence of a paragraph arguing that school homework should be limited.",
                checks: [
                  { kind: "minWords", n: 6, hint: "Write a full sentence — at least 6 words" },
                  { kind: "maxWords", n: 25, hint: "One idea, one sentence — stay under 25 words" }
                ],
                explain: "A strong Point tells the reader exactly what the paragraph will prove. Evidence and explanation come next."
              },
              {
                id: "aw2l1e8",
                type: "info",
                lesson: "aw2l1",
                icon: "🧭",
                title: "Signposts, Intros and Conclusions",
                text: "Signposts are words like 'however', 'therefore' and 'in contrast' — they tell the reader where the argument is turning, before it turns.\nThe introduction's job: pose the question, state your thesis, and sketch the route map. The conclusion's job: deliver the final answer and say why it matters. One ban: no new evidence in the conclusion."
              },
              {
                id: "aw2l1e9",
                type: "fillblank",
                concept: "aw-signposting",
                lesson: "aw2l1",
                prompt: "Complete the sentence.",
                text: "Words like 'however' and 'therefore' are ___ that show the reader where the argument turns.",
                options: ["signposts", "citations", "theses", "appendices"],
                answer: "signposts",
                explain: "Signposting words steer the reader: 'however' warns of a turn, 'therefore' announces an arrival. Without them, readers get lost."
              },
              {
                id: "aw2l1e10",
                type: "mcq",
                concept: "aw-intro-conclusion",
                lesson: "aw2l1",
                prompt: "Which of these jobs belongs to the conclusion?",
                choices: [
                  "Introducing one final brand-new piece of evidence as a surprise ending",
                  "Delivering the final answer and saying why it matters",
                  "Repeating the introduction word for word so the reader remembers it",
                  "Listing every source you read"
                ],
                answer: 1,
                explain: "The conclusion answers the question and shows its significance. New evidence is banned there — anything essential belongs in the body."
              }
            ]
          },

          /* ---------------- LESSON aw2l2 ---------------- */
          {
            kind: "lesson",
            id: "aw2l2",
            icon: "🪄",
            title: "Style, Citation & Revision",
            blurb: "Sound scholarly, credit your sources, and polish in the right order",
            exercises: [
              {
                id: "aw2l2e1",
                type: "info",
                lesson: "aw2l2",
                icon: "🎩",
                title: "Formal Register",
                text: "Academic writing uses formal register: no slang, no contractions, precise words instead of vague ones. 'Kids basically hate it' becomes 'many students report disliking it'.\nWarning: formal does not mean fancy. Swapping every word for a longer one makes writing worse, not smarter. Formal + simple is the target."
              },
              {
                id: "aw2l2e2",
                type: "mcq",
                concept: "aw-register",
                lesson: "aw2l2",
                prompt: "Which sentence hits the right academic register?",
                choices: [
                  "The results totally show that sleep is a mega deal for memory, no cap",
                  "It is hereby posited that somnolent restoration modalities potentiate mnemonic consolidation",
                  "The results suggest a strong link between sleep and recall",
                  "Sleep helps memory. Facts."
                ],
                answer: 2,
                explain: "Formal register is precise and plain: no slang, no showing off. The overblown version is as wrong as the slangy ones."
              },
              {
                id: "aw2l2e3",
                type: "typein",
                open: true,
                concept: "aw-register",
                lesson: "aw2l2",
                context: "Casual draft: 'Loads of kids basically hate homework cause it eats their whole evening.'",
                prompt: "Rewrite the sentence in formal academic register. Keep the meaning; lose the slang.",
                checks: [
                  { kind: "minWords", n: 8, hint: "Write a complete sentence of at least 8 words" },
                  { kind: "maxWords", n: 25, hint: "Formal doesn't mean long — stay under 25 words" }
                ],
                explain: "Well rewritten! Something like 'Many students dislike homework because it consumes much of their evening' keeps the meaning and drops the slang."
              },
              {
                id: "aw2l2e4",
                type: "info",
                lesson: "aw2l2",
                icon: "✂️",
                title: "Clarity: Short and Active",
                text: "Clear academic writing prefers short sentences, one idea each. And it prefers the active voice: 'The students measured the temperature' — the doer does the deed.\nPassive voice ('the temperature was measured') hides who acted and pads the sentence. Use it only when the doer truly doesn't matter."
              },
              {
                id: "aw2l2e5",
                type: "mcq",
                concept: "aw-clarity",
                lesson: "aw2l2",
                prompt: "Which sentence is in the active voice?",
                choices: [
                  "The temperature was measured every hour by the students",
                  "Measurements of the temperature were being taken on an hourly basis",
                  "It was decided that the temperature would be measured",
                  "The students measured the temperature every hour"
                ],
                answer: 3,
                explain: "Active voice puts the doer first: the students measured. The other three bury or delete the actor and stretch the sentence."
              },
              {
                id: "aw2l2e6",
                type: "truefalse",
                concept: "aw-clarity",
                lesson: "aw2l2",
                statement: "Long, winding sentences make writing sound more academic, so they should be preferred.",
                answer: false,
                explain: "False. Clarity is the academic virtue: short sentences and active voice let the reader grasp each idea on first pass."
              },
              {
                id: "aw2l2e7",
                type: "mcq",
                concept: "citation",
                lesson: "aw2l2",
                prompt: "What's the minimum a citation must tell the reader?",
                choices: [
                  "Author, date, title, and where to find the source",
                  "Just the URL — the rest is optional decoration",
                  "The author's name plus your personal star-rating of the source",
                  "Only the title, since search engines can find the rest"
                ],
                answer: 0,
                explain: "Whatever the style, the core fields are who (author), when (date), what (title) and where to find it. Enough to relocate the source."
              },
              {
                id: "aw2l2e8",
                type: "info",
                lesson: "aw2l2",
                icon: "🔁",
                title: "Revise, Then Proofread",
                text: "Revising means big changes: reordering sections, cutting paragraphs, rewriting weak arguments. Proofreading means surface fixes: typos, commas, spelling. Always revise first — no point polishing a paragraph you might delete.\nSecret weapon: read your draft aloud. Your ears catch clunky sentences your eyes skim past."
              },
              {
                id: "aw2l2e9",
                type: "scenario",
                concept: "aw-revision",
                lesson: "aw2l2",
                context: "Omar spends his whole 'revision' session fixing typos and comma splices, then submits. The feedback comes back: 'Argument wanders; sections feel out of order.'",
                prompt: "What did Omar actually do?",
                choices: [
                  "He revised thoroughly — a wandering argument is really just a spelling problem",
                  "He proofread only — revising means reworking structure and argument",
                  "He did both — typo fixes count as structural changes",
                  "Nothing wrong — examiners only ever read the first paragraph"
                ],
                answer: 1,
                explain: "Typos and commas are proofreading. Revision works at the level of structure and argument — exactly what Omar's draft needed first."
              },
              {
                id: "aw2l2e10",
                type: "typein",
                concept: "aw-peell",
                lesson: "aw2l2",
                prompt: "Point, Evidence, Explain, Link, Link — what is this paragraph model called?",
                answer: "PEELL",
                accept: ["peell"],
                placeholder: "5 letters",
                explain: "PEELL — the five-move body paragraph. If a paragraph feels flabby, check which of the five moves is missing."
              }
            ]
          },

          /* ---------------- CHECKPOINT aw2x ---------------- */
          {
            kind: "exam",
            id: "aw2x",
            icon: "🏁",
            title: "Checkpoint: Writing the Paper",
            blurb: "Show you can structure, style and revise like a pro",
            passMark: 70,
            exercises: [
              {
                id: "aw2xe1",
                type: "scenario",
                concept: "aw-outline",
                lesson: "aw2l1",
                context: "Zara opens a blank document and starts typing her essay with no plan. Halfway through, she realises sections three and four make the same point — and rewrites the entire middle twice.",
                prompt: "What would have prevented this?",
                choices: [
                  "Typing even faster so the duplicated sections could be finished and fixed sooner",
                  "An outline — the duplicate would appear as two matching bullets",
                  "Skipping the middle of the essay entirely",
                  "Writing the conclusion first and working backwards from there"
                ],
                answer: 1,
                explain: "In an outline, two sections making one point show up as two identical bullets — a two-second fix instead of a double rewrite."
              },
              {
                id: "aw2xe2",
                type: "order",
                concept: "aw-peell",
                lesson: "aw2l1",
                prompt: "Order the five moves of a PEELL paragraph:",
                items: [
                  "Point — the paragraph's one idea",
                  "Evidence — data or quote that backs it",
                  "Explain — how the evidence proves the point",
                  "Link — back to the thesis",
                  "Link — forward to the next paragraph"
                ],
                correctOrder: [0, 1, 2, 3, 4],
                explain: "P-E-E-L-L: state, back, interpret, tie to thesis, hand over. Skipping Explain leaves evidence doing nothing."
              },
              {
                id: "aw2xe3",
                type: "fillblank",
                concept: "aw-signposting",
                lesson: "aw2l1",
                prompt: "Complete the sentence.",
                text: "Opening a paragraph with 'In contrast' plants a ___ that tells the reader the argument is turning.",
                options: ["signpost", "citation", "gap", "thesis"],
                answer: "signpost",
                explain: "Signposts announce turns before they happen, so the reader never has to reread to follow your argument."
              },
              {
                id: "aw2xe4",
                type: "mcq",
                concept: "aw-intro-conclusion",
                lesson: "aw2l1",
                prompt: "Which of these is the introduction's job?",
                choices: [
                  "Proving every point in full detail before the body even begins",
                  "Thanking everyone who helped you write the essay",
                  "Stating the question, your thesis, and the essay's route map",
                  "Summarising the conclusion word for word"
                ],
                answer: 2,
                explain: "The intro sets up: question, thesis, route map. The proving happens in the body; the final verdict lives in the conclusion."
              },
              {
                id: "aw2xe5",
                type: "truefalse",
                concept: "aw-register",
                lesson: "aw2l2",
                statement: "Formal register means choosing the longest, fanciest words available.",
                answer: false,
                explain: "False. Formal register means precise, professional and slang-free — plain words used exactly. Fancy-for-fancy's-sake hurts clarity."
              },
              {
                id: "aw2xe6",
                type: "mcq",
                concept: "aw-clarity",
                lesson: "aw2l2",
                prompt: "Which version of the sentence is clearest?",
                choices: [
                  "A reduction in soft-drink sales of 10% was caused to occur by the tax",
                  "The tax cut soft-drink sales by 10%",
                  "It can be said that the tax was a thing that had an effect on sales",
                  "Sales, which were of soft drinks, were, on account of the tax, lower"
                ],
                answer: 1,
                explain: "Short and active wins: doer (the tax), deed (cut), result (10%). The others bury the same fact under padding."
              },
              {
                id: "aw2xe7",
                type: "match",
                concept: "aw-revision",
                lesson: "aw2l2",
                prompt: "Match each fix to what it is:",
                pairs: [
                  ["Reordering two body sections", "Revising — big change"],
                  ["Fixing a comma splice", "Proofreading — surface fix"],
                  ["Cutting a paragraph that ignores the thesis", "Revising the argument"],
                  ["Correcting 'recieve' to 'receive'", "Proofreading a typo"]
                ],
                explain: "Structure and argument changes are revision; typos and punctuation are proofreading. Revision always comes first."
              },
              {
                id: "aw2xe8",
                type: "typein",
                concept: "citation",
                lesson: "aw2l2",
                prompt: "A citation's first field names WHO gets the credit: the ___.",
                answer: "author",
                accept: ["writer"],
                placeholder: "one word",
                explain: "Author first — then date, title, and where to find it. Those four fields let any reader relocate and verify your source."
              },
              {
                id: "aw2xe9",
                type: "truefalse",
                concept: "aw-revision",
                lesson: "aw2l2",
                statement: "Reading your draft aloud helps you catch clunky sentences your eyes skim past.",
                answer: true,
                explain: "True! Your ears refuse the awkward rhythms your eyes forgive — the read-aloud trick is the cheapest editor you'll ever hire."
              }
            ]
          }
        ]
      }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
