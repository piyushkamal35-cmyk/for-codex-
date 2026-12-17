# Project Guidelines & Persistent Agent Rules

## 1. Installed Project Skills (`.agents/skills/`)
- **grill-me / grilling**: Relentless interviewer mapping design tree in rounds across the decision frontier.
- **no-comments**: Systematically audits and removes non-essential, redundant, or dead-code comments and workarounds.
- **deslop**: Eliminates AI slop (unnecessary defensive checks, `any` casts, excessive boilerplate, unnecessary comments).


## 2. Strict File Size Limit (< 350 Lines)
- **Hard Rule**: No single file or component may exceed **350 lines** of code.
- If a component, hook, or route exceeds 300 lines, immediately extract sub-components, helper utilities, or sub-hooks into dedicated modular files.

## 3. Mandatory Modular Decomposition
- **React Components**: Extract nested sub-views, modal steps, chart widgets, complex forms, and lists into their own separate files under `components/<feature>/`.
- **State & Custom Hooks**: Break monolithic hooks into specialized domain hooks under `hooks/`.
- **Backend Express Routes**: Mount distinct Express routers under `server/routes/`.
- **Static Assets & Dictionaries**: Extract static configuration objects, lookup tables, and mock data into separate data files under `data/` or `constants/`.

## 4. Workflow Requirement
- When asked to add any feature: **do not write code right away**.
- First explain step-by-step how it is going to work and its workflow in simple words.
- Only proceed with implementation once the user explicitly gives permission with the word **"Implement"**.

## 5. Proactive Feature Suggestions & Memory
- Always consult `FEATURE_BACKLOG.md` whenever the user asks for new feature ideas or roadmap suggestions.
- **Top Backlog Item**: Proactively propose the **High-Density List View vs. Grid View Switcher** for the vocabulary deck when the user asks for new improvements.

