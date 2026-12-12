/** The six constellation topics. */
export type InterestId = "engineering" | "deduction" | "human-nature" | "music" | "discovery" | "purpose";

export type Interest = { id: InterestId; label: string; line: string; body: string };

export const interests: Interest[] = [
  {
    id: "engineering",
    label: "Engineering",
    line: "Architecture, software, infrastructure",
    body: "The day job and the hobby. I like tracing a request from the browser to the database and back, and asking what happens when there are a thousand of them at once.",
  },
  {
    id: "deduction",
    label: "Deduction",
    line: "Logic, cryptography, root causes",
    body: "Bugs and ciphers are the same game: collect the clues, ignore the noise, find the one cause that explains everything. I also enjoy making and breaking codes for fun.",
  },
  {
    id: "human-nature",
    label: "Human nature",
    line: "Psychology, philosophy, history",
    body: "Why people decide the way they do, and what history repeats. Most software problems turn out to be people problems in disguise.",
  },
  {
    id: "music",
    label: "Music",
    line: "Guitar, jazz to EDM, piano and violin next",
    body: "I play guitar and listen widely: pop rock, R&B, jazz, indie, electronic. Piano and violin are next on the list. Harmony is just mathematics you can hear.",
  },
  {
    id: "discovery",
    label: "Discovery",
    line: "Languages, mathematics, science",
    body: "Learning German, reading about science, following a maths idea until it clicks. Curiosity is the thread through all of it.",
  },
  {
    id: "purpose",
    label: "Purpose",
    line: "Build, connect, travel",
    body: "Build things that are actually useful, meet people worth knowing, and see as much of the world as I can.",
  },
];
