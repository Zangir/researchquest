/* ResearchQuest — Research → Startup (DeepTech) course */
(function (global) {
  "use strict";
  var D = (global.RQ_DATA = global.RQ_DATA || {});
  D.concepts = D.concepts || {};
  Object.assign(D.concepts, {
    "st-deeptech": {
      term: "DeepTech",
      def: "A startup built on a scientific or engineering breakthrough that is genuinely hard to copy — not just a clever app idea"
    },
    "st-lab-to-market": {
      term: "Lab-to-market journey",
      def: "The long path a discovery travels from a one-off lab result to a product real customers can buy"
    },
    "st-trl": {
      term: "Technology readiness",
      def: "A simple maturity ladder for technology: lab demo → working prototype → reliable product"
    },
    "st-problem-first": {
      term: "Problem-first thinking",
      def: "Starting from a painful, real problem and only then designing a solution — never the other way round"
    },
    "st-customer-discovery": {
      term: "Customer discovery interview",
      def: "A conversation that probes what people actually did in the past, not what they politely promise to do"
    },
    "st-pain-metric": {
      term: "Pain frequency × intensity",
      def: "A quick score for a problem: how often it happens multiplied by how much it hurts each time"
    },
    "st-market-of-one": {
      term: "Market of one",
      def: "The trap of solving a problem so personal that you are the only customer"
    },
    "st-hypothesis": {
      term: "Startup hypothesis",
      def: "A testable belief written as 'We believe X — we'll know we're right if Y happens'"
    },
    "st-mvp": {
      term: "Minimum viable product (MVP)",
      def: "The smallest experiment that tests your riskiest assumption — an experiment, not a mini product"
    },
    "st-runway": {
      term: "Runway",
      def: "How many months your startup can survive: money in the bank divided by monthly net spending (burn)"
    },
    "st-pitch": {
      term: "Pitch",
      def: "A short, evidence-backed story of your startup: problem → solution → why us, why now → ask"
    },
    "st-tam": {
      term: "Total addressable market (TAM)",
      def: "The yearly value of everyone who could realistically buy your product — stated in one honest line"
    },
    "st-funding": {
      term: "Funding stages",
      def: "Where startup money comes from as you grow: contests and grants, then angel investors, then venture capital"
    },
    "st-ip": {
      term: "Intellectual property (IP)",
      def: "Protecting an invention by patenting it, keeping it a trade secret, or publishing it — each with trade-offs"
    }
  });

  D.courseStartup = {
    id: "startup",
    icon: "🚀",
    color: "#f97316",
    title: "Research → Startup",
    tagline: "Turn discoveries into companies — the deeptech way",
    chapters: [
      /* ================================================================
         CHAPTER ST1 — From Research to Idea
         ================================================================ */
      {
        id: "st1",
        icon: "🔬",
        title: "From Research to Idea",
        tagline: "Spot a breakthrough, then find the problem it deserves",
        keywords: [
          "deeptech",
          "lab-to-market",
          "prototype",
          "technology readiness",
          "problem-first",
          "customer discovery",
          "pain score",
          "market of one"
        ],
        outcomes: {
          knowledge: [
            "You will know what makes a startup 'deeptech' and how it differs from an app startup",
            "You will know the lab-to-market ladder: lab demo → prototype → product",
            "You will know why problems, not solutions, are a founder's starting point",
            "You will know how to score a problem by pain frequency × intensity"
          ],
          skills: [
            "You will be able to place a technology on the readiness ladder",
            "You will be able to design interview questions that ask about past behaviour",
            "You will be able to state a real problem in one clear sentence"
          ]
        },
        nodes: [
          /* ---------------- LESSON ST1L1 ---------------- */
          {
            kind: "lesson",
            id: "st1l1",
            icon: "🔬",
            title: "What is a DeepTech Startup?",
            blurb: "Science becomes a company — and why researchers make great founders",
            exercises: [
              {
                id: "st1l1e1",
                type: "info",
                lesson: "st1l1",
                icon: "🔬",
                title: "DeepTech: science becomes a company",
                text: "Most startups you hear about are app startups: a clever idea, some code, lots of marketing. A deeptech startup is different — it is built on a scientific or engineering breakthrough that took years of research.\nThink new medicines, reusable rockets, or chips designed for AI. The technology itself is the moat: it is genuinely hard for competitors to copy.\nThat is why research skills are a founder's superpower here — the company IS the research, grown up."
              },
              {
                id: "st1l1e2",
                type: "mcq",
                concept: "st-deeptech",
                lesson: "st1l1",
                prompt: "Which of these is a deeptech startup?",
                choices: [
                  "A company turning a new lab-grown enzyme into biodegradable plastic",
                  "A social app that lets friends rate each other's breakfast photos every single morning",
                  "An online shop reselling ordinary phone cases with faster delivery",
                  "A newsletter about science news"
                ],
                answer: 0,
                explain: "Deeptech means the core advantage is a scientific breakthrough — like a new enzyme. Apps, shops and newsletters can be great businesses, but anyone can copy them."
              },
              {
                id: "st1l1e3",
                type: "truefalse",
                concept: "st-deeptech",
                lesson: "st1l1",
                statement: "A deeptech startup's main advantage is that its technology is genuinely hard for competitors to copy.",
                answer: true,
                explain: "True. Years of research create a moat: a rival can clone an app over a weekend, but not a new battery chemistry or a drug molecule."
              },
              {
                id: "st1l1e4",
                type: "info",
                lesson: "st1l1",
                icon: "🧗",
                title: "From lab bench to market",
                text: "A discovery is not a product. It travels a long road called the lab-to-market journey, and engineers track it with a simple readiness ladder.\nStep 1: lab demo — it worked once, under perfect conditions. Step 2: prototype — it works outside the lab, but it's still fragile. Step 3: product — it works reliably, for paying customers, at scale.\nMost deeptech startups spend years climbing between these steps."
              },
              {
                id: "st1l1e5",
                type: "order",
                concept: "st-lab-to-market",
                lesson: "st1l1",
                prompt: "Put the lab-to-market journey in order:",
                items: [
                  "A discovery works once in the lab",
                  "A prototype works outside the lab",
                  "A pilot customer tests it in real life",
                  "A product is sold reliably at scale"
                ],
                correctOrder: [0, 1, 2, 3],
                explain: "Lab result → prototype → pilot → product. Each step is a bigger, messier test of the same idea in the real world."
              },
              {
                id: "st1l1e6",
                type: "match",
                concept: "st-trl",
                lesson: "st1l1",
                prompt: "Match each readiness stage to its reality:",
                pairs: [
                  ["Lab demo", "Works once, under perfect conditions"],
                  ["Prototype", "Works outside the lab, still fragile"],
                  ["Product", "Works reliably for paying customers"]
                ],
                explain: "The readiness ladder in one line: demo proves possible, prototype proves practical, product proves dependable."
              },
              {
                id: "st1l1e7",
                type: "fillblank",
                concept: "st-trl",
                lesson: "st1l1",
                prompt: "Complete the ladder rule.",
                text: "A lab demo proves an idea is possible; a ___ proves it works outside the lab.",
                options: ["prototype", "patent", "pitch", "poster"],
                answer: "prototype",
                explain: "The prototype is the bridge between science and product — the first version that survives the messy real world."
              },
              {
                id: "st1l1e8",
                type: "scenario",
                concept: "st-lab-to-market",
                lesson: "st1l1",
                context: "Aruzhan's lab found a coating that makes solar panels 8% more efficient — measured on one tiny test cell, once. Her friend says: \"Amazing, start selling to power plants next month!\"",
                prompt: "What does Aruzhan actually have?",
                choices: [
                  "A lab demo — prototyping still separates it from a product",
                  "A finished product, since the physics clearly already works",
                  "Nothing of value, because tiny test cells can never tell you anything about real panels",
                  "A patent, granted automatically by the discovery"
                ],
                answer: 0,
                explain: "One perfect result in the lab is step one of the ladder. The result is real and valuable — but panels, pilots and reliability tests still lie ahead."
              },
              {
                id: "st1l1e9",
                type: "mcq",
                concept: "research",
                lesson: "st1l1",
                prompt: "Why are research skills a founder's superpower in deeptech?",
                choices: [
                  "Founders must gather evidence and test hypotheses, like researchers",
                  "Investors require founders to publish peer-reviewed papers before agreeing to fund them",
                  "Research skills let you skip talking to customers entirely",
                  "They guarantee the technology can never fail"
                ],
                answer: 0,
                explain: "Building a startup is a series of systematic investigations: ask a focused question, gather evidence, analyse, decide. That is literally the definition of research."
              },
              {
                id: "st1l1e10",
                type: "typein",
                concept: "st-trl",
                lesson: "st1l1",
                context: "Dias built a delivery drone that flies well in outdoor tests, but it is not yet reliable enough to sell.",
                prompt: "On the ladder lab demo → prototype → product, which stage is his drone at?",
                answer: "prototype",
                accept: ["a prototype", "prototype stage", "the prototype"],
                placeholder: "one word",
                explain: "It works outside the lab but isn't dependable for customers yet — the textbook definition of a prototype."
              }
            ]
          },

          /* ---------------- LESSON ST1L2 ---------------- */
          {
            kind: "lesson",
            id: "st1l2",
            icon: "🕵️",
            title: "Problems Worth Solving",
            blurb: "Hunt for pain like a detective — and validate it like a researcher",
            exercises: [
              {
                id: "st1l2e1",
                type: "info",
                lesson: "st1l2",
                icon: "🩹",
                title: "Fall in love with the problem",
                text: "Weak founders start with a solution: \"I built a cool laser — who needs a laser?\" Strong founders start with a problem: \"Farmers lose 30% of their harvest to weeds — what would fix that?\"\nThis is problem-first thinking. The technology is a means; the pain is the point.\nOne warning: if a problem is so personal that only YOU have it, you've found a 'market of one' — a hobby, not a company."
              },
              {
                id: "st1l2e2",
                type: "mcq",
                concept: "st-problem-first",
                lesson: "st1l2",
                prompt: "What does 'problem-first' thinking mean?",
                choices: [
                  "Start from a painful real problem, then design a solution for it",
                  "Build the most impressive technology first, then search for a problem it might solve somewhere",
                  "List every problem in the world before choosing your favourite",
                  "Start by choosing a dramatic company name"
                ],
                answer: 0,
                explain: "Problem-first founders hunt for pain, then design the cure. Solution-first founders own a hammer and wander around hoping to meet a nail."
              },
              {
                id: "st1l2e3",
                type: "scenario",
                concept: "st-market-of-one",
                lesson: "st1l2",
                context: "Timur, a chess prodigy, built an app that trains one extremely rare endgame he personally struggles with. Three months after launch he has exactly one devoted user: Timur.",
                prompt: "Which trap has Timur fallen into?",
                choices: [
                  "The market of one — a real problem almost nobody else has",
                  "Solution-first thinking — he built technology without having any problem in mind at all",
                  "The market of one billion",
                  "Collusion with himself"
                ],
                answer: 0,
                explain: "His problem is real — but it's his alone. Before building, check that many other people share the pain, or you're coding a personal hobby."
              },
              {
                id: "st1l2e4",
                type: "info",
                lesson: "st1l2",
                icon: "🎙️",
                title: "Interview like a detective",
                text: "To check a problem is real, run customer discovery interviews. Golden rule: ask about past behaviour, never future promises. \"Would you buy this?\" produces polite lies; \"Tell me about the last time this happened\" produces evidence.\nThen score the problem: pain frequency × intensity. A pain that strikes daily and hurts badly is startup gold. A pain that is rare and mild is a shrug.\nIn short: validate a problem the way a researcher validates a claim — with evidence."
              },
              {
                id: "st1l2e5",
                type: "mcq",
                concept: "st-customer-discovery",
                lesson: "st1l2",
                prompt: "Which interview question gives you trustworthy evidence?",
                choices: [
                  "\"Tell me about the last time you missed a bus. What did you do?\"",
                  "\"If we built this app, do you promise you would pay ten dollars a month for it forever?\"",
                  "\"Would you use an app that shows live bus locations?\"",
                  "\"Don't you agree that buses are annoying?\""
                ],
                answer: 0,
                explain: "Past behaviour is a fact; future promises are politeness. Ask what people actually did — that's the primary data a researcher would want."
              },
              {
                id: "st1l2e6",
                type: "truefalse",
                concept: "st-customer-discovery",
                lesson: "st1l2",
                statement: "\"Would you buy this?\" is a reliable interview question, because people accurately predict their own future purchases.",
                answer: false,
                explain: "False. People say yes to be nice, then never buy. Interviews should dig into real past behaviour, not hypothetical promises."
              },
              {
                id: "st1l2e7",
                type: "fillblank",
                concept: "st-pain-metric",
                lesson: "st1l2",
                prompt: "Complete the scoring formula.",
                text: "A problem's score = pain ___ × pain intensity.",
                options: ["frequency", "funding", "flavour", "forecast"],
                answer: "frequency",
                explain: "Frequency (how often it strikes) times intensity (how much it hurts). Both high? That problem is worth your next two years."
              },
              {
                id: "st1l2e8",
                type: "match",
                concept: "st-pain-metric",
                lesson: "st1l2",
                prompt: "Rate these problems: match each to its pain profile.",
                pairs: [
                  ["Daily commute takes two hours", "High frequency, high intensity — gold"],
                  ["Printer jams once a year", "Rare and mild — ignore it"],
                  ["Passport renewal chaos", "Rare but very painful — maybe"],
                  ["Slightly boring lock screen", "Frequent but painless — weak"]
                ],
                explain: "Multiply frequency by intensity and the map draws itself: chase the daily, burning pains first."
              },
              {
                id: "st1l2e9",
                type: "scenario",
                concept: "quantitative",
                lesson: "st1l2",
                context: "Aigerim suspects students waste food in the school canteen. Before building anything, she weighs the canteen's food waste for two weeks AND interviews twelve students about what they did with yesterday's lunch.",
                prompt: "What is Aigerim doing well?",
                choices: [
                  "Combining numbers and interviews to check the problem is real",
                  "Wasting precious time — real founders skip research and start building the product immediately",
                  "Collecting only opinions about the canteen",
                  "Proving that her solution already works"
                ],
                answer: 0,
                explain: "Kilograms of waste = quantitative data; interviews = qualitative data. Validating a problem with both is researcher-grade founding."
              },
              {
                id: "st1l2e10",
                type: "typein",
                open: true,
                concept: "st-problem-first",
                lesson: "st1l2",
                prompt: "Your turn, founder: describe ONE real problem you've noticed, in one sentence.",
                context: "Think about your school, your city, or your daily routine. Who has the problem, and what makes it painful?",
                checks: [
                  { kind: "minWords", n: 6, hint: "Write a full sentence — at least six words." },
                  { kind: "maxWords", n: 40, hint: "Keep it to one sentence — under 40 words." },
                  {
                    kind: "regex",
                    pattern: "hard|difficult|slow|expensive|annoying|waste|wastes|struggl|can.?t|cannot|takes|frustrat|painful|lose|loses|miss|misses|no way",
                    flags: "i",
                    hint: "Name the pain: what is hard, slow, expensive, wasteful, or frustrating?"
                  }
                ],
                explain: "That's a founder's first artefact: a problem stated in plain words. Next step — interview five people who might share it."
              }
            ]
          },

          /* ---------------- CHECKPOINT ST1X ---------------- */
          {
            kind: "exam",
            id: "st1x",
            icon: "🏁",
            title: "Checkpoint: Research to Idea",
            blurb: "Prove you can tell a lab demo from a product and a real problem from a polite lie",
            passMark: 70,
            exercises: [
              {
                id: "st1xe1",
                type: "mcq",
                concept: "st-deeptech",
                lesson: "st1l1",
                prompt: "A deeptech startup differs from a typical app startup mainly because…",
                choices: [
                  "its core advantage is a scientific breakthrough that is hard to copy",
                  "its founders are required by law to hold physics doctorates before registering the company",
                  "it always earns money faster than any app could",
                  "it never needs any customers"
                ],
                answer: 0,
                explain: "The defining feature is the moat: research-based technology competitors can't quickly clone. Everything else varies from startup to startup."
              },
              {
                id: "st1xe2",
                type: "order",
                concept: "st-lab-to-market",
                lesson: "st1l1",
                prompt: "Order these milestones of the lab-to-market journey:",
                items: [
                  "A publish-worthy result under perfect lab conditions",
                  "A fragile prototype demonstrated outside the lab",
                  "A pilot with one real customer in the field",
                  "A reliable product sold at scale"
                ],
                correctOrder: [0, 1, 2, 3],
                explain: "Lab demo → prototype → pilot → product: every step trades perfect conditions for messy reality."
              },
              {
                id: "st1xe3",
                type: "truefalse",
                concept: "st-trl",
                lesson: "st1l1",
                statement: "A working lab demo means the technology is ready to sell.",
                answer: false,
                explain: "False. A demo works once, under perfect conditions. Prototyping, piloting and reliability testing still stand between it and a sellable product."
              },
              {
                id: "st1xe4",
                type: "scenario",
                concept: "st-customer-discovery",
                lesson: "st1l2",
                context: "Dias interviews shoppers at a mall: \"Would you pay for a robot that carries your bags?\" Everyone smiles and says yes. He spends his savings building it. Nobody buys.",
                prompt: "What went wrong?",
                choices: [
                  "He trusted polite promises instead of asking about past behaviour",
                  "His robot was simply unlucky — with answers like those, most robots would have sold very well",
                  "He interviewed far too many people",
                  "Robots can never be a startup"
                ],
                answer: 0,
                explain: "\"Would you pay?\" collects politeness, not evidence. He should have asked what shoppers actually did about heavy bags last week."
              },
              {
                id: "st1xe5",
                type: "fillblank",
                concept: "st-market-of-one",
                lesson: "st1l2",
                prompt: "Complete the warning.",
                text: "If you are the only person with the problem, you have a market of ___.",
                options: ["one", "millions", "ideas", "niches"],
                answer: "one",
                explain: "A market of one makes a lovely hobby and a terrible company. Check that many others share the pain before you build."
              },
              {
                id: "st1xe6",
                type: "match",
                concept: "st-problem-first",
                lesson: "st1l2",
                prompt: "Match each idea to its meaning:",
                pairs: [
                  ["Problem-first founder", "Hunts for pain, then designs the cure"],
                  ["Solution-first founder", "Owns a hammer, wanders looking for nails"],
                  ["Customer discovery", "Evidence about real past behaviour"],
                  ["Market of one", "A problem only you actually have"]
                ],
                explain: "Four ideas, one lesson: start from validated pain, not from your favourite technology."
              },
              {
                id: "st1xe7",
                type: "typein",
                concept: "st-pain-metric",
                lesson: "st1l2",
                context: "Aruzhan scores problems as frequency (times per week) × intensity (1–10). Missing the school bus happens 3 times a week with intensity 6.",
                prompt: "What is the problem's pain score?",
                answer: "18",
                accept: ["18 points", "eighteen"],
                placeholder: "a number",
                explain: "3 × 6 = 18. A quick, honest number beats a long, vague feeling — that's why founders score their problem lists."
              },
              {
                id: "st1xe8",
                type: "mcq",
                concept: "source-evaluation",
                lesson: "st1l2",
                prompt: "Which is the STRONGEST evidence that a problem is worth solving?",
                choices: [
                  "Forty canteen users independently describe the same struggle from last week",
                  "Your best friend says the idea sounds really cool and promises he would definitely download it",
                  "A meme about the problem got many likes",
                  "You personally feel the problem deeply"
                ],
                answer: 0,
                explain: "Independent, first-hand, recent accounts of real behaviour — that's evidence a researcher (and an investor) can trust."
              },
              {
                id: "st1xe9",
                type: "truefalse",
                concept: "st-deeptech",
                lesson: "st1l1",
                statement: "New medicines, reusable rockets and AI chips are classic deeptech territory.",
                answer: true,
                explain: "True. Each rests on years of scientific and engineering research — exactly what makes a startup 'deep'."
              }
            ]
          }
        ]
      },

      /* ================================================================
         CHAPTER ST2 — Building & Testing
         ================================================================ */
      {
        id: "st2",
        icon: "🧪",
        title: "Building & Testing",
        tagline: "Run your startup like an experiment — then tell its story",
        keywords: [
          "hypothesis",
          "MVP",
          "landing page",
          "metric",
          "runway",
          "pitch",
          "TAM",
          "grants",
          "venture capital",
          "patent"
        ],
        outcomes: {
          knowledge: [
            "You will know how to phrase a startup hypothesis: 'We believe X — we'll know if Y'",
            "You will know that an MVP is the smallest experiment, not the smallest product",
            "You will know the pitch skeleton: problem → solution → why us, why now → ask",
            "You will know the funding ladder (contests, grants, angels, VC) and the main IP options"
          ],
          skills: [
            "You will be able to compute a startup's runway from bank balance and burn",
            "You will be able to choose the cheapest MVP that tests a given assumption",
            "You will be able to write a one-sentence pitch that names the customer"
          ]
        },
        nodes: [
          /* ---------------- LESSON ST2L1 ---------------- */
          {
            kind: "lesson",
            id: "st2l1",
            icon: "🧪",
            title: "MVP & Experiments",
            blurb: "Hypotheses, tiny experiments, and the maths of staying alive",
            exercises: [
              {
                id: "st2l1e1",
                type: "info",
                lesson: "st2l1",
                icon: "🧪",
                title: "Think like a scientist, build like a founder",
                text: "A startup is a stack of unproven beliefs. Great founders turn each belief into a hypothesis, exactly like scientists: \"We believe X — we'll know we're right if Y happens.\"\nThe Y must be measurable and have a deadline. \"We believe students want tutoring — we'll know if 30 of 200 flyer readers sign up this month.\"\nNo measurable Y? Then it's a wish, not a hypothesis."
              },
              {
                id: "st2l1e2",
                type: "mcq",
                concept: "st-hypothesis",
                lesson: "st2l1",
                prompt: "Which of these is a proper startup hypothesis?",
                choices: [
                  "\"We believe nurses want shift-swap software — we'll know if 30 sign up this month.\"",
                  "\"We believe our app is so beautiful that everyone on the planet will download it the moment it launches.\"",
                  "\"We will build first and measure later, once real users appear.\"",
                  "\"Our idea is great.\""
                ],
                answer: 0,
                explain: "A real hypothesis names a belief (X) and a measurable, dated test (Y). The others are wishes wearing lab coats."
              },
              {
                id: "st2l1e3",
                type: "fillblank",
                concept: "st-hypothesis",
                lesson: "st2l1",
                prompt: "Complete the formula.",
                text: "A startup hypothesis has two parts: \"We believe X — we'll know if ___ happens.\"",
                options: ["Y", "X", "nothing", "funding"],
                answer: "Y",
                explain: "X is the belief; Y is the observable result that would confirm it. Without a Y, the belief can never be tested."
              },
              {
                id: "st2l1e4",
                type: "info",
                lesson: "st2l1",
                icon: "📦",
                title: "MVP: the smallest experiment",
                text: "An MVP (minimum viable product) is NOT a smaller, cheaper copy of your product. It is the smallest experiment that tests your riskiest assumption.\nClassic MVP types: a landing page (a web page that counts who clicks 'sign up'), a concierge MVP (you deliver the service by hand for a few users), and a prototype (a rough working version of the tech).\nOne iron rule: choose your success metric BEFORE you build. Otherwise every result feels like a win."
              },
              {
                id: "st2l1e5",
                type: "mcq",
                concept: "st-mvp",
                lesson: "st2l1",
                prompt: "What is an MVP really?",
                choices: [
                  "The smallest experiment that tests your riskiest assumption",
                  "The cheapest possible version of the final product with most of its features removed to save money",
                  "A product built only for very important people",
                  "The final product's public beta release"
                ],
                answer: 0,
                explain: "MVP = experiment, not mini product. Its job is to produce evidence about your riskiest assumption as cheaply and quickly as possible."
              },
              {
                id: "st2l1e6",
                type: "match",
                concept: "st-mvp",
                lesson: "st2l1",
                prompt: "Match each MVP type to how it works:",
                pairs: [
                  ["Landing page", "A web page counting who clicks 'sign up'"],
                  ["Concierge MVP", "You deliver the service by hand for a few users"],
                  ["Prototype", "A rough working version of the technology"]
                ],
                explain: "Three shapes of the same idea: spend the minimum needed to make your riskiest assumption face reality."
              },
              {
                id: "st2l1e7",
                type: "scenario",
                concept: "st-mvp",
                lesson: "st2l1",
                context: "Amina wants to build an AI essay-feedback tool. Before writing a single line of code she decides: \"Success = 20 of the 100 students who see my demo page leave their email.\"",
                prompt: "What has Amina done right?",
                choices: [
                  "Chosen her success metric before building anything",
                  "Nothing — she should have started coding the AI immediately instead of playing with little numbers",
                  "Guaranteed that her startup will succeed",
                  "Skipped the hypothesis step entirely"
                ],
                answer: 0,
                explain: "Metric before building: 20 of 100 is a clear pass mark set in advance, so the result of her experiment can't be argued away later."
              },
              {
                id: "st2l1e8",
                type: "truefalse",
                concept: "st-mvp",
                lesson: "st2l1",
                statement: "An MVP is simply a smaller, cheaper copy of your final product.",
                answer: false,
                explain: "False. An MVP is an experiment designed to test an assumption — sometimes it's just a web page or you doing the service by hand."
              },
              {
                id: "st2l1e9",
                type: "order",
                concept: "st-hypothesis",
                lesson: "st2l1",
                prompt: "Order the experiment loop:",
                items: [
                  "Write the hypothesis: we believe X",
                  "Choose the metric: we'll know if Y",
                  "Run the smallest test that can measure Y",
                  "Read the data and decide: continue or change course"
                ],
                correctOrder: [0, 1, 2, 3],
                explain: "Believe → define the test → run it small → decide from data. It's the scientific method with a bank account."
              },
              {
                id: "st2l1e10",
                type: "typein",
                concept: "st-runway",
                lesson: "st2l1",
                context: "Your startup has $20,000 in the bank and spends $4,000 per month.",
                prompt: "How many months of runway do you have?",
                answer: "5",
                accept: ["5 months", "five"],
                placeholder: "number of months",
                explain: "Runway = bank ÷ monthly burn = 20,000 ÷ 4,000 = 5 months. Every founder should know this number without opening a spreadsheet."
              }
            ]
          },

          /* ---------------- LESSON ST2L2 ---------------- */
          {
            kind: "lesson",
            id: "st2l2",
            icon: "🎤",
            title: "Pitch & Next Steps",
            blurb: "Tell the story, size the market, protect the invention, find the money",
            exercises: [
              {
                id: "st2l2e1",
                type: "info",
                lesson: "st2l2",
                icon: "🎤",
                title: "The pitch skeleton",
                text: "A pitch is a short story with a fixed skeleton: problem → solution → why us, why now → ask.\nOpen with the pain and who feels it. Show your fix. Explain why YOUR team, and why NOW is the moment. End with a specific ask: what you need and what it unlocks.\nGreat pitches are storytelling with evidence — every claim carries a number or a real user story. And market size fits in one honest line, called TAM."
              },
              {
                id: "st2l2e2",
                type: "order",
                concept: "st-pitch",
                lesson: "st2l2",
                prompt: "Order the parts of a pitch:",
                items: [
                  "Problem: the pain and who feels it",
                  "Solution: how you fix it",
                  "Why us, why now: your unfair edge",
                  "The ask: what you need next"
                ],
                correctOrder: [0, 1, 2, 3],
                explain: "Problem → solution → why us, why now → ask. Hook with the pain first; nobody cares about a solution to a problem they haven't felt."
              },
              {
                id: "st2l2e3",
                type: "mcq",
                concept: "st-pitch",
                lesson: "st2l2",
                prompt: "What makes a pitch story convincing?",
                choices: [
                  "Evidence — real numbers and user stories behind every claim",
                  "Loud confidence, because investors mainly reward whoever talks fastest and uses the most buzzwords",
                  "Keeping the problem secret until the very end",
                  "Reading every slide aloud, word for word"
                ],
                answer: 0,
                explain: "Storytelling with evidence: the narrative makes people care, the numbers make them believe. You need both."
              },
              {
                id: "st2l2e4",
                type: "fillblank",
                concept: "st-tam",
                lesson: "st2l2",
                prompt: "Complete the definition.",
                text: "TAM answers one investor question: how ___ could this market possibly be?",
                options: ["big", "old", "far", "loud"],
                answer: "big",
                explain: "Total addressable market = the yearly value of everyone who could realistically buy. One honest line beats ten hopeful slides."
              },
              {
                id: "st2l2e5",
                type: "info",
                lesson: "st2l2",
                icon: "💰",
                title: "Money and secrets",
                text: "Startup money comes in stages. Students usually start with contests and grants — free money that takes no ownership. Later come angels (wealthy individuals betting early) and venture capital (firms investing big for a share).\nYour invention also needs a plan. A patent makes it public but legally protected for about 20 years. A trade secret keeps it hidden, but protection ends the day someone figures it out. Publishing gifts it to everyone — great for science, no monopoly for you."
              },
              {
                id: "st2l2e6",
                type: "match",
                concept: "st-funding",
                lesson: "st2l2",
                prompt: "Match each money source to what it gives you:",
                pairs: [
                  ["Student contest", "Prize money, no ownership given away"],
                  ["Grant", "Public money for research, not repaid"],
                  ["Angel investor", "A wealthy individual backing you early"],
                  ["Venture capital", "A firm investing big for a share of the company"]
                ],
                explain: "The funding ladder: contests and grants first (free and student-friendly), angels next, VC when you're ready to grow fast."
              },
              {
                id: "st2l2e7",
                type: "scenario",
                concept: "st-ip",
                lesson: "st2l2",
                context: "Timur invented a cheap water-filter membrane and is about to raise money. He must choose: patent it, keep it a trade secret, or publish it openly.",
                prompt: "Timur wants investors AND legal protection. Which route fits best?",
                choices: [
                  "Patent — public but legally protected, which investors like",
                  "Trade secret — because membranes are completely impossible for competitors to reverse-engineer",
                  "Publish it in a journal immediately",
                  "Tell no one at all, including his own future employees"
                ],
                answer: 0,
                explain: "A patent trades secrecy for ~20 years of legal protection — and gives investors a defensible asset. Trade secrets die the day someone reverse-engineers them."
              },
              {
                id: "st2l2e8",
                type: "truefalse",
                concept: "st-funding",
                lesson: "st2l2",
                statement: "As a student, contests and grants are a realistic first source of startup money — you don't have to wait for venture capital.",
                answer: true,
                explain: "True. Contests and grants give money without taking ownership, and they're built for early-stage student teams. VC comes much later, if ever."
              },
              {
                id: "st2l2e9",
                type: "mcq",
                concept: "st-tam",
                lesson: "st2l2",
                prompt: "Which is the most honest one-line TAM statement?",
                choices: [
                  "\"About 2 million students in our country pay for tutoring — roughly $600M a year.\"",
                  "\"Everyone on Earth eats food, so our snack app's market is eight billion people and basically infinite money.\"",
                  "\"Our market is literally everybody.\"",
                  "\"Our TAM is confidential.\""
                ],
                answer: 0,
                explain: "A credible TAM names who could realistically buy and what that's worth per year. 'Everyone on Earth' is the fastest way to lose an investor's trust."
              },
              {
                id: "st2l2e10",
                type: "typein",
                open: true,
                concept: "st-pitch",
                lesson: "st2l2",
                prompt: "Write your one-sentence pitch: what do you offer, and who is it for?",
                context: "Pattern: \"[Product] helps [who] do [what] by [how].\" Example: \"LabLoop helps student scientists find internships by matching them with local university labs.\"",
                checks: [
                  { kind: "minWords", n: 8, hint: "A full pitch sentence needs at least eight words." },
                  { kind: "maxWords", n: 35, hint: "One sentence only — keep it under 35 words." },
                  {
                    kind: "regex",
                    pattern: "\\bfor\\b|\\bhelps?\\b",
                    flags: "i",
                    hint: "Say who it's for — use 'for' or 'helps'."
                  }
                ],
                explain: "One sentence, a named customer, a clear value — you've just written the hardest slide of every pitch deck. Keep refining it as you learn."
              }
            ]
          },

          /* ---------------- CHECKPOINT ST2X ---------------- */
          {
            kind: "exam",
            id: "st2x",
            icon: "🏁",
            title: "Checkpoint: Building & Testing",
            blurb: "Runway maths, sharp hypotheses and pitch instincts — all under exam lights",
            passMark: 70,
            exercises: [
              {
                id: "st2xe1",
                type: "typein",
                concept: "st-runway",
                lesson: "st2l1",
                context: "Dana's startup has $36,000 in the bank. It spends $9,000 per month and earns $3,000 per month from early customers.",
                prompt: "How many months of runway does Dana have?",
                answer: "6",
                accept: ["6 months", "six"],
                placeholder: "number of months",
                explain: "Net burn = 9,000 − 3,000 = $6,000 a month. Runway = 36,000 ÷ 6,000 = 6 months. Revenue stretches the runway."
              },
              {
                id: "st2xe2",
                type: "scenario",
                concept: "st-hypothesis",
                lesson: "st2l1",
                context: "Kanat writes: \"We believe drivers will pay for smart parking — we'll know if 40 of the 500 drivers we flyer buy a day pass within two weeks.\"",
                prompt: "What makes Kanat's hypothesis strong?",
                choices: [
                  "It names a measurable result and a deadline",
                  "It uses the word 'believe', which automatically makes any sentence properly scientific",
                  "It cannot possibly fail",
                  "It avoids numbers completely"
                ],
                answer: 0,
                explain: "40 of 500, within two weeks: measurable, dated, falsifiable. In science and in startups, a claim you can't fail isn't a claim at all."
              },
              {
                id: "st2xe3",
                type: "mcq",
                concept: "st-mvp",
                lesson: "st2l1",
                prompt: "Which MVP tests demand for a dog-walking service most cheaply?",
                choices: [
                  "A landing page counting sign-ups",
                  "A full app with GPS tracking, payments and a loyalty programme built over six months",
                  "Walking dogs herself for five neighbours to learn what they value",
                  "Hiring ten walkers before the first customer appears"
                ],
                answer: 0,
                explain: "For pure demand, a landing page is the cheapest test. (The concierge option is great too — but for learning what users value, not for cheap demand-counting.)"
              },
              {
                id: "st2xe4",
                type: "truefalse",
                concept: "st-mvp",
                lesson: "st2l1",
                statement: "You should choose your success metric before you build your MVP.",
                answer: true,
                explain: "True. A metric set in advance keeps you honest — pick it afterwards and every result magically looks like success."
              },
              {
                id: "st2xe5",
                type: "fillblank",
                concept: "st-runway",
                lesson: "st2l1",
                prompt: "Complete the survival formula.",
                text: "Runway in months = money in the bank ÷ monthly ___.",
                options: ["burn", "salary", "revenue", "rent"],
                answer: "burn",
                explain: "Burn is your net monthly spending (costs minus income). Bank ÷ burn tells you how many months you have to reach the next milestone."
              },
              {
                id: "st2xe6",
                type: "match",
                concept: "st-ip",
                lesson: "st2l2",
                prompt: "Match each IP route to its trade-off:",
                pairs: [
                  ["Patent", "Public invention, about 20 years of legal protection"],
                  ["Trade secret", "Hidden recipe, protected only while it stays secret"],
                  ["Publishing", "Everyone may use it — great for science, no monopoly"]
                ],
                explain: "Patent = protected but public. Trade secret = hidden but fragile. Publish = generous but unprotected. Choose deliberately."
              },
              {
                id: "st2xe7",
                type: "scenario",
                concept: "st-funding",
                lesson: "st2l2",
                context: "Aruzhan's team of three students has a promising solar-coating lab result and zero money. A classmate insists they must fly to Silicon Valley and pitch the biggest VC firms this month.",
                prompt: "What is the wiser first step?",
                choices: [
                  "Enter student contests and apply for research grants",
                  "Take a huge bank loan, since debt is the traditional first funding step for laboratory startups",
                  "Wait quietly for VCs to discover them",
                  "Sell the future patent immediately"
                ],
                answer: 0,
                explain: "Contests and grants fund early deeptech without taking ownership — and they're designed for exactly this stage. VC comes after the prototype proves itself."
              },
              {
                id: "st2xe8",
                type: "mcq",
                concept: "st-pitch",
                lesson: "st2l2",
                prompt: "The 'ask' at the end of your pitch should be…",
                choices: [
                  "specific: exactly what you need and what it unlocks",
                  "left out, so the audience can generously decide by themselves what they want to give you",
                  "as vague as possible, to stay flexible",
                  "always exactly one million dollars"
                ],
                answer: 0,
                explain: "\"We need $15k for a 3-month pilot with two schools\" gives people a way to help. A vague or missing ask wastes the whole pitch."
              },
              {
                id: "st2xe9",
                type: "truefalse",
                concept: "st-tam",
                lesson: "st2l2",
                statement: "Claiming 'our market is everyone on Earth' makes a TAM estimate stronger.",
                answer: false,
                explain: "False. Investors read 'everyone' as 'we haven't done the homework'. A narrower, evidenced TAM is far more convincing."
              }
            ]
          }
        ]
      }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
