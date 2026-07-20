/* ResearchQuest — course assembly (loaded AFTER all data files).
 * Wraps the EE chapter into a course, registers the other courses, and
 * builds the cross-course indexes the app and tests rely on. */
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

  D.courses = [courseEE];
  if (D.courseWriting) D.courses.push(D.courseWriting);
  if (D.courseStartup) D.courses.push(D.courseStartup);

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

  /* Rebuild the concept→exercises index over ALL courses (lessons and
     non-exam practice nodes; exam/checkpoint questions stay out so reviews
     don't leak exam items). Info cards carry no concept and are skipped. */
  D.exercisesByConcept = (function () {
    var map = {};
    for (var i = 0; i < D.allNodes.length; i++) {
      var node = D.allNodes[i];
      if (node.kind === "exam") continue;
      for (var e = 0; e < node.exercises.length; e++) {
        var ex = node.exercises[e];
        if (!ex.concept || ex.type === "info" || (ex.type === "typein" && ex.open)) continue;
        if (!map[ex.concept]) map[ex.concept] = [];
        map[ex.concept].push(ex);
      }
    }
    return map;
  })();
})(typeof window !== "undefined" ? window : globalThis);
