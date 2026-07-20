/* ResearchQuest — Quest system data: guided project wizards, contests,
 * portfolio slots.
 *
 * Wizards are data-driven step sequences. Step kinds:
 *  choice   — pick one option (any option is valid; each carries a tip)
 *  text     — free writing, validated by rubric checks (Engine.evaluateChecks)
 *  checklist— self-check rubric: student must consciously confirm each item
 * Every answer is saved into the user's portfolio artifact.
 */
(function (global) {
  "use strict";

  var D = (global.RQ_DATA = global.RQ_DATA || {});

  D.wizards = [
    {
      id: "project1",
      icon: "🧪",
      title: "My First Research Project",
      tagline: "A real mini-research project, one small step at a time — with Pip as your tutor",
      badge: "scientist",
      crystals: 50,
      artifactTitle: "Mini Research Project",
      steps: [
        {
          id: "area",
          kind: "choice",
          title: "Pick your territory",
          prompt: "Every researcher starts with curiosity. Which area pulls you in most?",
          tip: "There is no wrong answer — great research grows from genuine interest.",
          options: [
            { icon: "🌊", label: "Environment & nature" },
            { icon: "🧠", label: "Health & mind" },
            { icon: "🤖", label: "Technology & AI" },
            { icon: "🎭", label: "Culture & society" },
            { icon: "💸", label: "Money & economics" },
            { icon: "🪐", label: "Space & physics" }
          ]
        },
        {
          id: "topic",
          kind: "text",
          title: "Zoom in",
          prompt: "Name one SPECIFIC thing inside your area that you find interesting. Not 'the ocean' — 'microplastics on Caspian beaches'.",
          tip: "Use the topic funnel: broad area → specific thing → one aspect of it.",
          placeholder: "e.g. how short videos affect my classmates' sleep",
          checks: [
            { kind: "minWords", n: 3, hint: "Give at least 3 words — be specific" },
            { kind: "maxWords", n: 25, hint: "Keep it under 25 words — this is a focus, not an essay" }
          ]
        },
        {
          id: "rq",
          kind: "text",
          title: "Draft your research question",
          prompt: "Turn your topic into ONE focused, arguable question.",
          tip: "Start with a higher-order stem: 'To what extent…?', 'How does…?', 'Why do…?' — and end with a question mark.",
          placeholder: "To what extent does …?",
          checks: [
            { kind: "regex", pattern: "^(to what extent|how|why|what|does|do|is|are|can)\\b", flags: "i", hint: "Start with a question stem like 'To what extent' or 'How'" },
            { kind: "includes", s: "?", hint: "End with a question mark" },
            { kind: "minWords", n: 6, hint: "A focused RQ usually needs at least 6 words" }
          ]
        },
        {
          id: "rubric",
          kind: "checklist",
          title: "Test your question like an examiner",
          prompt: "Be honest — tap each check only if your question truly passes it. If one fails, go back and refine.",
          tip: "Real researchers revise their question many times. That's the process working, not failing.",
          items: [
            { icon: "🎯", label: "Focused — it names a specific thing, group or place" },
            { icon: "⚖️", label: "Arguable — the answer is not obvious in advance" },
            { icon: "🧰", label: "Feasible — I could actually find sources or collect data" }
          ]
        },
        {
          id: "sources",
          kind: "choice",
          title: "Plan your first source",
          prompt: "Where will you look FIRST for evidence?",
          tip: "Skim secondary sources first for the big picture — then follow their references to the strong originals.",
          options: [
            { icon: "📰", label: "News & articles — quick overview" },
            { icon: "📚", label: "Books & encyclopedias — solid background" },
            { icon: "🎓", label: "Academic papers — deep and reliable" },
            { icon: "🗣️", label: "Ask people — surveys & interviews" }
          ]
        },
        {
          id: "evidence1",
          kind: "text",
          title: "Collect evidence #1",
          prompt: "Go find ONE real fact, number or quote related to your question. Write it down AND say where it came from.",
          tip: "Researcher's habit: never note a fact without its source. 'Fact — source' — always together.",
          placeholder: "e.g. Teens who use phones after 22:00 sleep 40 min less — sleepfoundation.org",
          checks: [
            { kind: "minWords", n: 8, hint: "Write the fact and its source — at least 8 words" }
          ]
        },
        {
          id: "evidence2",
          kind: "text",
          title: "Collect evidence #2",
          prompt: "Now find a SECOND piece of evidence — ideally from a different type of source.",
          tip: "Two independent sources agreeing is the start of reliability. One source is an anecdote.",
          placeholder: "Another fact — and its source",
          checks: [
            { kind: "minWords", n: 8, hint: "Write the fact and its source — at least 8 words" }
          ]
        },
        {
          id: "conclusion",
          kind: "text",
          title: "Answer your question",
          prompt: "Based on your two pieces of evidence, write a first mini-answer to your research question. It's fine if it's cautious.",
          tip: "Link evidence to answer: 'Based on X and Y, it seems that…'. Cautious and supported beats bold and empty.",
          placeholder: "Based on my evidence, it seems that…",
          checks: [
            { kind: "minWords", n: 12, hint: "A real conclusion needs at least 12 words" }
          ]
        },
        {
          id: "reflect",
          kind: "text",
          title: "Reflect like a researcher",
          prompt: "What surprised you? What would you do differently next time?",
          tip: "Reflection is worth real marks in the IB Extended Essay — and it's how skills become permanent.",
          placeholder: "I was surprised that… Next time I would…",
          checks: [
            { kind: "minWords", n: 8, hint: "At least 8 honest words" }
          ]
        }
      ]
    },
    {
      id: "onepager1",
      icon: "🚀",
      title: "Startup One-Pager",
      tagline: "Turn a problem you noticed into a one-page startup pitch",
      badge: "founder",
      crystals: 50,
      unlockNode: "st1x",
      unlockLabel: "Finish 'From Research to Idea' checkpoint in the Research → Startup course",
      artifactTitle: "Startup One-Pager",
      steps: [
        {
          id: "problem",
          kind: "text",
          title: "The problem",
          prompt: "Describe a real problem you have personally seen. One or two sentences.",
          tip: "The best startup ideas start with a problem you've watched happen — not one you imagined.",
          placeholder: "e.g. Students in my school waste 30 minutes a day queuing for lunch",
          checks: [{ kind: "minWords", n: 8, hint: "Describe it properly — at least 8 words" }]
        },
        {
          id: "who",
          kind: "text",
          title: "Who hurts?",
          prompt: "Who exactly has this problem, and how often?",
          tip: "Pain = frequency × intensity. Daily small pain often beats rare big pain.",
          placeholder: "e.g. ~600 students, every school day",
          checks: [{ kind: "minWords", n: 5, hint: "Name the group and the frequency — at least 5 words" }]
        },
        {
          id: "solution",
          kind: "text",
          title: "Your solution",
          prompt: "What would you build? One clear sentence.",
          tip: "Describe what it DOES for the user, not the technology behind it.",
          placeholder: "e.g. A pre-order app so food is ready when you arrive",
          checks: [{ kind: "minWords", n: 6, hint: "One real sentence — at least 6 words" }]
        },
        {
          id: "edge",
          kind: "text",
          title: "Why you? Why now?",
          prompt: "What do you know, have or can research that others can't easily copy?",
          tip: "In deeptech this is the science. In school startups it can be access, data, or insight from your own research.",
          placeholder: "e.g. I surveyed 80 students and know exactly which foods sell out",
          checks: [{ kind: "minWords", n: 6, hint: "At least 6 words — your unfair advantage" }]
        },
        {
          id: "experiment",
          kind: "text",
          title: "First experiment",
          prompt: "What is the SMALLEST test that would prove people want this? What will you measure?",
          tip: "Think like a scientist: 'We believe X. We'll run Y. We'll know we're right if Z happens.'",
          placeholder: "e.g. Paper sign-up sheet for pre-orders; success = 50 sign-ups in a week",
          checks: [{ kind: "minWords", n: 8, hint: "Describe the test AND the success metric — 8+ words" }]
        },
        {
          id: "pitch",
          kind: "text",
          title: "The one-liner",
          prompt: "Finish with a single pitch sentence: '[Product] helps [who] to [benefit].'",
          tip: "If you can't say it in one sentence, investors assume you can't build it either.",
          placeholder: "LunchDash helps busy students skip the queue and eat on time.",
          checks: [
            { kind: "includes", s: "help", hint: "Use the pattern '… helps … to …'" },
            { kind: "minWords", n: 6, hint: "At least 6 words" }
          ]
        }
      ]
    }
  ];

  /* Student research contests — Kazakhstan focus + international.
   * Dates/rules change yearly: the UI must tell users to verify on the
   * official site / with their teacher. */
  D.contests = [
    {
      id: "zerde",
      icon: "🌱",
      name: "«Зерде» — Republican contest of research projects",
      scope: "Kazakhstan · grades 1–7",
      season: "School round in autumn, republican final in spring (verify current dates)",
      desc: "Kazakhstan's national research competition for younger students — the perfect first contest. A mini-project like the one you build in ResearchQuest fits the format."
    },
    {
      id: "daryn",
      icon: "🔬",
      name: "Republican competition of scientific projects (Daryn)",
      scope: "Kazakhstan · grades 8–11",
      season: "School/city rounds autumn–winter, republican stage in spring (verify current dates)",
      desc: "The main national science-project competition for senior students. Strong results carry serious weight — including benefits for university admission in Kazakhstan."
    },
    {
      id: "isef",
      icon: "🌍",
      name: "Regeneron ISEF (via national affiliate fairs)",
      scope: "International · usually grades 9–12",
      season: "Qualify through national fairs during the school year (verify current dates)",
      desc: "The world's largest pre-university science fair. Kazakhstani students qualify through affiliated national competitions — a Daryn-level project can travel far."
    },
    {
      id: "man",
      icon: "🎓",
      name: "Small Academy of Sciences (МАН) events",
      scope: "Kazakhstan · various ages",
      season: "Year-round programmes and readings (verify current dates)",
      desc: "Research readings, project schools and competitions across regions — a friendly ladder of stages to practise presenting your research."
    },
    {
      id: "school",
      icon: "🏫",
      name: "Your school's science fair",
      scope: "Your school",
      season: "Ask your teacher",
      desc: "The closest stage of all. Present your ResearchQuest project at school first — feedback there makes every later contest easier."
    }
  ];

  /* Portfolio slots — the placeholders a student gradually fills.
   * kind: wizard (filled by completing a wizard) · contest (filled by
   * tracking a contest goal) · auto (filled by course milestones) */
  D.portfolioSlots = [
    { id: "slot-project", kind: "wizard", wizard: "project1", icon: "🧪", title: "Research Project", hint: "Complete the guided mini-research quest" },
    { id: "slot-onepager", kind: "wizard", wizard: "onepager1", icon: "🚀", title: "Startup One-Pager", hint: "Unlock via the Research → Startup course" },
    { id: "slot-contest", kind: "contest", icon: "🏆", title: "Contest Entry", hint: "Pick a real competition and track your journey" },
    { id: "slot-ee", kind: "auto", node: "exam1", icon: "📜", title: "EE Foundations Certificate", hint: "Pass The Chapter Trial in the IB Extended Essay course" },
    { id: "slot-writing", kind: "auto", node: "aw2x", icon: "✍️", title: "Academic Writing Certificate", hint: "Finish the Academic Writing course" },
    { id: "slot-startup", kind: "auto", node: "st2x", icon: "💼", title: "Startup Foundations Certificate", hint: "Finish the Research → Startup course" }
  ];
})(typeof window !== "undefined" ? window : globalThis);
