---
title: Multi-Agent RL for Optimizing Defensive Plays against Co-optimizing Attackers in Soccer
date: 2026-09-01
tags: [reinforcement-learning, MARL, statistics]
dropcap: false
summary: An offline-to-online learning approach to find human-plausible policies for the defending team, that reach epsilon-Nash equilibrium against responsive attackers. 
byline: with Soham Majumder, Leuphana University of Lüneburg
status: ongoing
links:
  - label: Draft Paper
    href: /artifacts/project_reports/MARL_Hybrid/draft_paper.pdf
---

**The linked paper is a working copy. I am actively editing and adding sections to the draft. Please expect a copy synced with the current progress by 20 December 2026. Thankyou!**

**Summary**: An offline-to-online learning approach to find human-plausible policies for the defending team, that reach epsilon-Nash equilibrium against responsive attackers.

**Description**: The existing work in Soccer analytics involving optimizing positions/plays treats the opponents as part of the environment, which is not realistic. We aim to optimize defensive plays in presence of co-optimizing attackers. We have formulated the play as a two-team zero-sum Markov game with a physics-based reward (Off-ball scoring opportunity). Our architecture uses Graph Transformer blocks with divided space-time attention over play graphs, pooled critic heads, and actor heads for the two teams, keeping the architecture aligned with CTDE. We propose a hybrid offline-to-online learning method, training offline using Implicit Q-Learning (IQL) to avoid out of data actions. For the online phase, we are experimenting with PSRO-based adversarial self-play with MAPPO oracles, anchored towards the offline policy. This hybrid learning ensures our policies stay human-plausible while also benefiting from self-play methods to converge to an epsilon-Nash equilibrium. We use the estimated Nash gap as metric for progress.

This work evolved from [[Ensemble Methods for Expected Goals (xG) Modeling|my xG project]].

**Outcome (Ongoing)**: Policies for optimal soccer plays for both teams. We are currently experimenting with the online phase.

**Role**: Working with Soham Majumder; Equal Contribution. I worked on formulating the problem, coding the architecture and RL methods. We consult and make design decisions together.

**Tools Used**: Reinforcement Learning, MARL, Offline and Online learning, Graph Attention Networks (GATs), Attention and Transformers, Python
