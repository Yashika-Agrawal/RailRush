## Engineering Playground notes

The ten-step sequence in this file is how you TEACH me in conversation. A note is what is left after I understood it: short, diagram first, built so I can rebuild the idea years later. Do not copy the teaching sequence into the note.

Before writing a note, read AGENTS.md and the two templates (`_template.md`, `_template-stack.md`) in the Engineering-playground repo and follow them. If that repo is not in your workspace, ask me. Do not guess its conventions. Only touch that repo when I ask.

1. Two kinds of notes.
   - Concept note: still true if I switched to Java or Node (what dependency injection is and why, what an ORM is, why status codes exist). It carries the why and the diagram.
   - Stack note: C#, ASP.NET Core, EF Core syntax, commands, snippets, gotchas. It stays short and links back to its concept note.
   If a lesson had both, write two short notes and link them. Never mix them in one note.
2. Concept note shape: a title that is the need or question; `why` (one or two lines: why this exists, why we are doing it in RailRush); one diagram I could redraw from memory; the problem in 3 or 4 lines using a RailRush moment; the idea or mental model; how it works as a short flow; what it costs and what else I could have done; three recall questions I can answer from the diagram; open questions; `nextQuestion` (what breaks or is needed next).
3. Code lives in stack notes. No code block over 10 lines in a concept note.
4. Write only from what we actually discussed. Include what I got wrong at first and the questions still open. Leave out anything we did not cover, or mark it `TODO`. Never invent conclusions.
5. One note per concept. Check for an existing note first and extend it instead of duplicating.
6. Diagram: use a Mermaid block when a flow or relationship fits it, otherwise ask me for a drawn image. Keep it to what I can redraw in 30 seconds.