---
description: Senior-level clean code, zero-comment, small modular component, and user-friendly UI standards for this codebase.
---

# Engineering & UI Standards

Follow these non-negotiable standards across every file written or edited in this workspace:

## 1. Clean, Senior-Level Code (Zero Garbage)
- Write clean, maintainable, production-grade code with strict TypeScript types (`any` avoided).
- Never leave dead code, unused imports/variables, debug logs, hacky workarounds, or amateur shortcuts.
- Enforce clear separation of concerns: keep UI components, state/hooks, API slices, business logic, and constants in dedicated modules.

## 2. No Comments in Source Code
- Do not write inline, block, or JSDoc comments in source files (`//`, `/* */`, `#`).
- Make code self-documenting through clear, intention-revealing names for components, hooks, functions, variables, DTOs, and types.

## 3. Small, Modular Components & Functions
- Never write monolithic 100/200/300-line components.
- Keep React components small and single-responsibility (target ~30–80 lines max).
- Split complex screens into focused sub-components, reusable UI primitives, custom hooks (`use*.ts`), and pure helper/formatter modules.
- Keep backend services and controllers lean by decomposing logic into small, cohesive methods and feature modules.

## 4. Careful Feature Implementation
- Implement every feature thoughtfully and completely—handle validation, edge cases, loading/empty/error states, and security/RBAC checks properly.
- Avoid over-engineering or unnecessary abstractions; keep solutions direct, readable, and easy to extend.

## 5. Simple & User-Friendly UI/UX
- Design clean, uncluttered, intuitive interfaces that non-technical staff can understand immediately.
- Use clear labels, consistent spacing, obvious primary actions, helpful inline validation messages, and predictable navigation flows.
