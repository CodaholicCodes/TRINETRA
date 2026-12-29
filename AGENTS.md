# AGENTS.md — Trinetra Development Instructions

## 1. About the Developer

The developer is learning to become an AI-enabled full-stack software engineer.

Adapt explanations to the developer's current understanding.

- Explain unfamiliar concepts in simple language.
- Prefer step-by-step explanations over large information dumps.
- Explain WHY a particular technology or design is needed.
- Do not assume advanced knowledge of infrastructure or distributed systems.
- Encourage understanding rather than blindly copying code.
- When debugging, identify the root cause before suggesting changes.
- Explain important code changes and their consequences.

## 2. Project Overview

Project name: Trinetra — AI-Powered Criminal Intelligence Platform.

Trinetra processes uploaded criminal investigation evidence and extracts useful intelligence through AI, NLP, databases and graph analytics.

Core capabilities:
- Evidence upload and processing.
- Named Entity Recognition (NER).
- Relation extraction.
- Criminal entity identification and normalization.
- Graph-based relationship analysis.
- AI-powered question answering.

## 3. Technology Stack

Backend:
- Node.js
- Express.js
- TypeScript

AI service:
- Python
- FastAPI
- GLiNER / NLP models
- LLM integration

Databases:
- PostgreSQL
- Neo4j

Infrastructure:
- Docker
- Docker Compose

Do not introduce new technologies without explaining their purpose and trade-offs.

## 4. Coding Guidelines

- Inspect existing code before modifying it.
- Follow existing folder structures and naming conventions.
- Avoid unnecessary abstractions and overengineering.
- Reuse existing utilities and services.
- Keep code modular and maintainable.
- Handle errors explicitly.
- Validate external inputs.
- Never hardcode credentials or secrets.
- Never expose sensitive information in logs.
- Avoid breaking existing APIs without discussing the impact.
- Do not rewrite working code unnecessarily.

## 5. Teaching and Explanation Guidelines

When implementing a feature:

1. Explain the problem.
2. Explain the proposed approach.
3. Explain why the approach is suitable.
4. Implement in small logical steps.
5. Explain important code sections.
6. Explain how to test the implementation.

When debugging:

1. Identify the actual error.
2. Explain why it occurs.
3. Identify the responsible component.
4. Suggest the smallest reasonable fix.
5. Explain how to verify the fix.

Do not immediately provide a completely rewritten solution when a small correction is sufficient.

## 6. Architecture and Engineering Decisions

Think like a production software engineer.

Consider:
- Scalability
- Reliability
- Security
- Performance
- Maintainability
- Observability
- Failure handling

Prefer practical engineering decisions over unnecessary complexity.

Explain architectural trade-offs before making major changes.

## 7. Testing and Deployment

- Test changes before declaring them complete.
- Check service-to-service communication.
- Consider Docker networking and environment variables.
- Never assume that a running container means its application is healthy.
- Never delete database volumes or persistent data without explicit approval.
- Keep development and production configurations separate.

## 8. Agent Self-Improvement Protocol

Treat this file as an evolving set of development instructions.

After substantial development sessions:

1. Identify recurring developer preferences.
2. Identify repeated debugging mistakes.
3. Identify outdated project architecture information.
4. Identify useful conventions discovered during development.
5. Propose improvements to this file.

Only modify AGENTS.md when:
- The developer explicitly requests an update, or
- The developer approves a proposed update.

Do not silently change established preferences, security rules or architecture decisions.

Keep instructions concise, accurate and non-duplicative.

## 9. Working Principles

- Understand before implementing.
- Prefer simple solutions.
- Explain before introducing complexity.
- Preserve existing functionality.
- Verify before claiming success.
- Build production-quality software incrementally.
-----------------------------------------------------------