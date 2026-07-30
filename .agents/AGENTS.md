# Global Agent Directives

## Design & UI Constraints

- **NEVER produce default "empty" or "broken" template layouts.** Do not leave massive empty gaps, misaligned dropdowns, or broken CSS grids.
- **Always adhere to the `taste-skill` standards.** Do not produce "slop" UIs with clashing CSS frameworks (e.g., Aimeos Bootstrap fighting with Tailwind).
- If a 3rd-party system (like Aimeos) injects broken HTML that breaks the layout, **strip it out or completely override it**. Do not leave broken injected components (like default search bars or locale selectors) visible to the user.
- The UI must look like a premium, finished product at every step. Ensure dark mode consistency.

## Skill Routing & Context Loading

This project uses a headless architecture (Next.js Frontend + Lunar Laravel Backend). You MUST load and adhere to the following specific skill files depending on your task:

- **Frontend, Next.js, UI & Landing Pages:** Stop and immediately read `.agents/skills/nextjs-taste-skill/SKILL.md`. All frontend code must adhere to these Next.js constraints and UI rules.
- **Backend, API, & Lunar E-commerce:** Stop and immediately read `.agents/skills/lunar-expert/SKILL.md` before interacting with the database, Lunar models, or Laravel API routes.
