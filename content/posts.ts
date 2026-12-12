/**
 * Marginalia: article metadata. Bodies live in
 * content/posts/<slug>.mdx.
 *
 * Articles cite their sources and are reviewed before anything is published.
 * A post goes public only when its status is "published" and it has a
 * publishedAt date. Drafts render in `next dev` and
 * in preview builds (SHOW_DRAFTS=1, noindex), never in production.
 */
export const CATEGORIES = ["Engineering", "Human nature", "Cryptography", "Music & mathematics", "Personal observations"] as const;
export type Category = (typeof CATEGORIES)[number];

export type PostStatus = "draft" | "verified" | "published";

export type Reference = { label: string; url: string };

export type PostMeta = {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  tags: string[];
  status: PostStatus;
  /** ISO date (YYYY-MM-DD). Required to publish. */
  publishedAt?: string;
  updatedAt?: string;
  references: Reference[];
};

export const posts: PostMeta[] = [
  {
    slug: "encoding-encryption-hashing",
    title: "Encoding, Encryption and Hashing",
    summary: "Three words that get swapped all the time. One is for transport, one is for secrets, one is for proof. Mixing them up is how passwords leak.",
    category: "Cryptography",
    tags: ["security", "base64", "aes", "sha-256", "passwords"],
    status: "published",
    publishedAt: "2026-12-11",
    references: [
      { label: "RFC 4648: The Base16, Base32, and Base64 Data Encodings", url: "https://www.rfc-editor.org/rfc/rfc4648" },
      { label: "NIST FIPS 197: Advanced Encryption Standard (AES)", url: "https://csrc.nist.gov/pubs/fips/197/final" },
      { label: "NIST SP 800-38D: Galois/Counter Mode (GCM)", url: "https://csrc.nist.gov/pubs/sp/800/38/d/final" },
      { label: "NIST FIPS 180-4: Secure Hash Standard", url: "https://csrc.nist.gov/pubs/fips/180-4/upd1/final" },
      { label: "OWASP Password Storage Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" },
      { label: "RFC 7519: JSON Web Token (JWT)", url: "https://www.rfc-editor.org/rfc/rfc7519" },
      { label: "Node.js documentation: crypto", url: "https://nodejs.org/api/crypto.html" },
    ],
  },
  {
    slug: "what-production-taught-me-about-failure",
    title: "What Production Taught Me About Failure",
    summary: "Nothing in production fails for one reason. Notes on retries, duplicate webhooks, missing timeouts and asking better questions after something breaks.",
    category: "Engineering",
    tags: ["reliability", "incidents", "idempotency", "postmortems"],
    status: "published",
    publishedAt: "2026-12-11",
    references: [
      { label: "Richard I. Cook, How Complex Systems Fail (1998)", url: "https://how.complexsystems.fail/" },
      { label: "Site Reliability Engineering, ch. 15: Postmortem Culture: Learning from Failure", url: "https://sre.google/sre-book/postmortem-culture/" },
      { label: "Stripe API reference: Idempotent requests", url: "https://docs.stripe.com/api/idempotent_requests" },
    ],
  },
  {
    slug: "why-developers-overengineer",
    title: "Why Developers Overengineer",
    summary: "Overengineering is rarely vanity. It is usually fear wearing a design pattern. Where it comes from, and a few questions that keep it in check.",
    category: "Engineering",
    tags: ["architecture", "simplicity", "yagni", "abstraction"],
    status: "published",
    publishedAt: "2026-12-11",
    references: [
      { label: "Martin Fowler, Yagni (bliki)", url: "https://martinfowler.com/bliki/Yagni.html" },
      { label: "Donald E. Knuth, Structured Programming with go to Statements, ACM Computing Surveys 6(4), 1974", url: "https://doi.org/10.1145/356635.356640" },
      { label: "Sandi Metz, The Wrong Abstraction (2016)", url: "https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction" },
    ],
  },
  {
    slug: "what-learning-music-teaches-me-about-software",
    title: "What Learning Music Teaches Me About Software",
    summary: "Slow practice, small feedback loops, and a tuning system that is wrong on purpose. What a guitar keeps teaching me about writing code.",
    category: "Music & mathematics",
    tags: ["music", "learning", "mathematics", "practice"],
    status: "published",
    publishedAt: "2026-12-11",
    references: [
      { label: "Ericsson, Krampe & Tesch-Römer, The Role of Deliberate Practice in the Acquisition of Expert Performance, Psychological Review 100(3), 1993", url: "https://doi.org/10.1037/0033-295X.100.3.363" },
      { label: "Wikipedia: Equal temperament", url: "https://en.wikipedia.org/wiki/Equal_temperament" },
      { label: "Wikipedia: Cent (music)", url: "https://en.wikipedia.org/wiki/Cent_(music)" },
    ],
  },
  {
    slug: "debugging-like-a-detective",
    title: "Debugging Like a Detective",
    summary: "Data before theories, observing instead of seeing, and the test that could prove you wrong. What Holmes and a 1960 experiment teach about finding bugs.",
    category: "Human nature",
    tags: ["debugging", "reasoning", "confirmation bias", "sherlock holmes"],
    status: "published",
    publishedAt: "2026-12-11",
    references: [
      { label: "Arthur Conan Doyle, A Scandal in Bohemia, in The Adventures of Sherlock Holmes (1892), Project Gutenberg", url: "https://www.gutenberg.org/ebooks/1661" },
      { label: "Arthur Conan Doyle, The Sign of the Four (1890), Project Gutenberg", url: "https://www.gutenberg.org/ebooks/2097" },
      { label: "P. C. Wason, On the Failure to Eliminate Hypotheses in a Conceptual Task, Quarterly Journal of Experimental Psychology 12(3), 1960", url: "https://doi.org/10.1080/17470216008416717" },
    ],
  },
];
