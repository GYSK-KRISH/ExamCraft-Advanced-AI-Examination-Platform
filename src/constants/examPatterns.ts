export const EXAM_PATTERNS = {
  JEE_MAIN: {
    name: "JEE Main",
    time: 180,
    sections: [
      { name: "Physics", mcqCount: 20, numericalCount: 5, total: 25 },
      { name: "Chemistry", mcqCount: 20, numericalCount: 5, total: 25 },
      { name: "Mathematics", mcqCount: 20, numericalCount: 5, total: 25 }
    ],
    marking: { correct: 4, wrong: -1, numerical: { correct: 4, wrong: 0 } },
    syllabus: {
      Physics: ["Rotational Mechanics", "Thermodynamics", "Electrostatics", "Optics", "Modern Physics"],
      Chemistry: ["Organic Chemistry", "Atomic Structure", "Equilibrium", "Chemical Bonding"],
      Mathematics: ["Calculus", "Algebra", "Coordinate Geometry", "Trigonometry"]
    }
  },
  NEET: {
    name: "NEET UG",
    time: 200,
    sections: [
      { name: "Biology", total: 90 },
      { name: "Physics", total: 45 },
      { name: "Chemistry", total: 45 }
    ],
    marking: { correct: 4, wrong: -1 },
    syllabus: {
      Biology: ["Human Physiology", "Genetics & Evolution", "Ecology", "Plant Physiology"],
      Physics: ["Mechanics", "Electromagnetism", "Optics"],
      Chemistry: ["Inorganic", "Organic", "Physical"]
    }
  },
  NDA: {
    name: "NDA",
    time: 150,
    sections: [
      { name: "Mathematics", total: 120 },
      { name: "General Ability Test", total: 150 }
    ],
    marking: { correct: 2.5, wrong: -0.83 },
    syllabus: {
      Mathematics: ["Algebra", "Trigonometry", "Calculus", "Statistics"],
      "General Ability Test": ["English", "General Knowledge", "History", "Physics"]
    }
  },
  CUET: {
    name: "CUET UG",
    time: 45,
    sections: [
      { name: "General Test", total: 60 }
    ],
    marking: { correct: 5, wrong: -1 },
    syllabus: {
      "General Test": ["General Knowledge", "Current Affairs", "General Mental Ability", "Numerical Ability"]
    }
  }
};

export type ExamKey = keyof typeof EXAM_PATTERNS;
