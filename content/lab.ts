/** Lab experiments. Only finished ones are listed and routed. */
export type Experiment = { slug: string; title: string; summary: string; tags: string[] };

export const experiments: Experiment[] = [
  {
    slug: "order-within-chaos",
    title: "Order within chaos",
    summary: "Thirty scattered points and one slider. Somewhere between noise and order, a star appears.",
    tags: ["geometry", "interpolation"],
  },
  {
    slug: "cipher",
    title: "A small cipher",
    summary: "Two classic ciphers, a hint each, and a line at the end. A game, not a lock.",
    tags: ["cryptography", "puzzle"],
  },
  {
    slug: "harmonics",
    title: "Harmonic curves",
    summary: "Two frequencies drawn against each other. Simple ratios make simple shapes, and you can hear them too, if you ask.",
    tags: ["music", "mathematics", "audio optional"],
  },
];
