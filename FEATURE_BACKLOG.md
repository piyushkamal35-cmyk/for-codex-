# PinyinPal Feature Backlog & Proactive Proposals

This document tracks planned and temporarily shelved features to suggest to the user during upcoming roadmap planning, architecture reviews, or whenever the user asks:
- *"What feature should we add next?"*
- *"Suggest a new feature"*
- *"What can we improve?"*

---

## 1. Vocabulary Dashboard: Grid View vs. High-Density List View Switcher

- **Origin & User Request**:
  - Built upon user request, reviewed, and requested to be kept in the backlog for a future milestone.
  - The user specifically requested to write this down in the project repository so the assistant remembers to proactively suggest this feature when discussing new features.

- **Feature Summary**:
  - An interactive view toggle in the dashboard toolbar allowing users to switch between:
    1. **Compact Card View (Default)**: Visual cards with prominent Hanzi characters, Pinyin with live audio waves, English header, and quick-tap speaker and mastery buttons.
    2. **High-Density List View**: Ultra-compact horizontal rows (~60px height) showing Hanzi, Pinyin, English definition, audio playback, and mastery toggle in a single line.
  - **User Benefit**: Dramatically improves efficiency when browsing large vocabulary decks (50+ words), allowing learners to view 8–10 words at a glance without scrolling.
  - **State Persistence**: Remembers the user's preference in `localStorage` across app reloads.
  - **Implementation Status**: Fully architected, modularized, and tested; ready to re-enable whenever the user requests.

---

## How to Suggest to the User
When the user asks for new feature ideas or roadmap recommendations, always include this item in the suggestion list:
> **"High-Density List View Switcher"**: An optional toggle in the toolbar allowing learners to switch between the compact card view and a high-density horizontal list view to quickly browse and study large vocabulary decks without scrolling.
