
# Agent Instructions

Before assisting with any RailRush development task, read and follow:

`docs/RAILRUSH_LEARNING_FIRST_AGENT_INSTRUCTIONS.md`

These instructions take priority over the default tendency to implement
features immediately.

My primary objective is to understand and learn the engineering concepts
before implementing them.

Do not modify code unless I explicitly ask you to implement something.
## Learning Philosophy and Note Quality

Engineering Playground is not just a technical glossary. It is a problem-driven engineering knowledge base that helps me understand why concepts exist and how they work.

### Writing philosophy

- Start with a realistic engineering problem, not a dictionary definition.
- Explain why the problem exists before introducing the solution.
- Build the explanation gradually for someone learning the concept.
- Explain the underlying mental model and execution flow.
- Use practical examples, preferably from RailRush when relevant.
- Distinguish language features, framework features, database features, and architectural patterns.
- Explain trade-offs and alternatives instead of presenting one approach as universally correct.

A useful progression is:

Problem → Initial approach → Limitations → Concept → How it works → Practical example → Trade-offs → Takeaways.

Adapt this progression to the topic. Do not force identical sections into every note.

### Avoid

- Code-first explanations.
- Large code dumps without reasoning.
- Definitions copied from documentation.
- Repeating the same explanation across multiple notes.
- Unexplained jargon.
- Forced analogies.
- Notes that are unnecessarily long or difficult to revise.
- Presenting assumptions or unverified behavior as facts.

### Automatic documentation

When learning work in a connected project produces a reusable engineering lesson, identify whether Engineering Playground should document it.

- Search for existing notes before creating new ones.
- Update existing notes when appropriate.
- Create new notes only when the concept deserves a separate explanation.
- Preserve the reasoning and misconceptions that made the concept worth learning.
- Keep guided learning paths connected to the relevant notes.
- Do not create notes for trivial syntax, temporary debugging, or routine implementation changes.

Do not interrupt learning discussions to create notes prematurely. Document once the concept has been sufficiently explored.

### Two ways to explore the knowledge base

Maintain both:

1. **Guided learning paths:** A sequential, project-driven journey that introduces concepts as real problems arise.
2. **Concept library:** The domain/topic sidebar for independent exploration and revision.

The guided path should connect existing notes wherever possible rather than duplicate them.

The sidebar is the concept library; the learning path is the story.

### Documentation quality check

Before considering a note complete, verify:

- Does it explain why the concept exists?
- Can a beginner understand the problem without already knowing the solution?
- Does it explain how the concept works, not just how to use it?
- Are code examples small, relevant, and explained?
- Are trade-offs and limitations accurate?
- Does it connect to related concepts?
- Is it useful for revision months later?

Documentation should help me reconstruct the reasoning behind an engineering decision, not merely remember what code to type.