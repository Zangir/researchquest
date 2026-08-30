/* ResearchQuest — course assembly (loaded AFTER all data files).
 *
 * Builds the base course list from the static data files, then exposes
 * D.rebuild(override) so an admin content override (stored locally) can
 * replace courses/concepts at runtime — the whole app reads only the
 * derived indexes built here.
 */
(function (global) {
  "use strict";

  var D = global.RQ_DATA;

  /* ---- Course 1: IB Extended Essay (existing chapter 1, now with
     keywords + learning outcomes per the new chapter format) ---- */
  var courseEE = {
    id: "ee",
    icon: "📜",
    color: "#6d5ae6",
    title: "IB Extended Essay",
    tagline: "Master the research skills behind the IB's 4,000-word challenge",
    hasPlacement: true,
    chapters: [
      {
        id: "ch1",
        icon: "🔍",
        title: "Research Foundations",
        tagline: D.chapter.tagline,
        keywords: [
          "research question", "primary vs secondary", "literature review",
          "source evaluation", "academic integrity", "citation",
          "4,000 words", "RPF & viva voce", "criteria A–E"
        ],
        outcomes: {
          knowledge: [
            "What the Extended Essay is and how its journey unfolds",
            "What examiners reward: the five criteria worth 30 marks",
            "The difference between primary and secondary sources",
            "The integrity rules — including how to use AI honestly"
          ],
          skills: [
            "Turn a broad topic into a focused, arguable research question",
            "Judge whether a source deserves your trust",
            "Cite ideas so your voice and your sources' stay clearly separate"
          ]
        },
        nodes: D.chapter.nodes
      }
    ]
  };

  var baseCourses = [courseEE];
  if (D.courseWriting) baseCourses.push(D.courseWriting);
  if (D.courseStartup) baseCourses.push(D.courseStartup);

  D.baseCourses = baseCourses;
  D.baseConcepts = D.concepts;

  /**
   * (Re)build every derived index from a course list. Pass an admin
   * override {courses, concepts} to replace built-in content; pass null to
   * use the built-in files.
   */
  D.rebuild = function (override) {
    D.courses = override && override.courses ? override.courses : D.baseCourses;
    D.concepts = override && override.concepts ? override.concepts : D.baseConcepts;
    D.override = !!override;

    D.courseById = {};
    D.allNodes = [];
    var lessonsAll = [];

    for (var c = 0; c < D.courses.length; c++) {
      var course = D.courses[c];
      D.courseById[course.id] = course;
      for (var ch = 0; ch < course.chapters.length; ch++) {
        var chapter = course.chapters[ch];
        for (var n = 0; n < chapter.nodes.length; n++) {
          var node = chapter.nodes[n];
          node.course = course.id;
          node.chapter = chapter.id;
          D.allNodes.push(node);
          if (node.kind === "lesson") {
            lessonsAll.push({ id: node.id, title: node.title, courseIcon: course.icon, courseId: course.id });
          }
        }
      }
    }

    D.lessonsAll = lessonsAll;

    /* Concept→exercises index over lessons and non-exam practice nodes
       (exam questions stay out so reviews don't leak them). Info cards and
       open writing tasks are skipped. */
    var map = {};
    for (var i = 0; i < D.allNodes.length; i++) {
      var nd = D.allNodes[i];
      if (nd.kind === "exam") continue;
      for (var e = 0; e < nd.exercises.length; e++) {
        var ex = nd.exercises[e];
        if (!ex.concept || ex.type === "info" || (ex.type === "typein" && ex.open)) continue;
        if (!map[ex.concept]) map[ex.concept] = [];
        map[ex.concept].push(ex);
      }
    }
    D.exercisesByConcept = map;
  };

  /** Flat node list for one course (chapter order preserved). */
  D.courseNodes = function (courseId) {
    var course = D.courseById[courseId];
    if (!course) return [];
    var out = [];
    for (var i = 0; i < course.chapters.length; i++) {
      out = out.concat(course.chapters[i].nodes);
    }
    return out;
  };

  D.nodeById = function (nodeId) {
    for (var i = 0; i < D.allNodes.length; i++) {
      if (D.allNodes[i].id === nodeId) return D.allNodes[i];
    }
    return null;
  };

  D.rebuild(null);
})(typeof window !== "undefined" ? window : globalThis);
