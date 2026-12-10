// -----------------------------------------------------------------------------
// Site identity.
// -----------------------------------------------------------------------------

export const site = {
  name: "Hemant Banke",
  
  handle: "hemant", // used in the terminal prompt: you@portfolio:~$
  
  tagline:
    "I like to work on exciting ideas and challenging problems, and grow a public notebook of what I learn along the way.",
  
    // Short hero intro shown under "Hi, I'm <name>". Edit freely. Supports
    // **bold**, *italic*, __underline__, [label](href), and \n for a line break.
  intro:
    "I have a background in **Computational Statistics** from Indian Statistical Institute, Kolkata (M.Stat., first division with distinction), and currently work as a Quantitative Strategist at Goldman Sachs (prev. Wells Fargo). \n\n \
    My research interests centre on **multi-agent systems**, **statistical inference** and **reinforcement learning**, specifically model-based multi-agent RL. I am interested in learning and planning with explicit beliefs about co-learning agents in learned world models, what makes the approximate beliefs sufficient for planning, and when does planning in learned models yield policies that remain good in the real game against real agents. \n\n \
    I believe **Intelligence is an emergent behavior** of complex adaptive systems. I want to understand how multiple intelligent agents interact with each other and the world, and can these interactions be approximated. Please find more on my research interests [[personal/research-interests|here]].  \n\n \
    ",
    // **Currently studying**: Graph Neural Networks, MARL, World Models, and Neural Rendering. \
    
  email: "hemantbanke5@gmail.com",

  // Small round photo before the name in the header, and the larger copy
  // shown on hover (desktop only). Both are downscales of
  // public/artifacts/profile.jpg.
  avatar: "/avatar.webp",
  avatarLarge: "/avatar-lg.webp",

  // PDFs are static files in public/artifacts/ and open in the browser's own viewer.
  resumePdf: "/artifacts/Hemant_Banke_Academic_CV.pdf",
};

export type Site = typeof site;
