# AI Log

I used AI to help me build **ForkFix**, a small React, Vite and Tailwind website for people who are stuck syncing a fork or fixing a merge conflict.

## 1. Which tool and which model did you use?

- **Tool:** OpenCode
- **Model:** DeepSeek V4.1 Flash 1214
- **Hugging Face link:** https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214

## 2. Which prompt helped you the most, and why?

> I don't want it to be only a lesson. It should help someone who's stuck right now. Let them paste their own conflict and get a clear explanation of what each side changed and what to do next. Also let them enter their fork and see how far behind it is, and which files might clash. Keep the walkthrough and playground as practice, and skip the quiz. Use React, Vite and Tailwind with a clean docs-style look. Stay simple enough for me to explain, and keep the replies short. Update the plan first, then build one piece at a time and let me test each.

This particular prompt had a heavier impact on the entire project. The initial plan was for it to only be a lesson with a quiz, but this prompt reframed the whole project. Also, since the prompt asked to check every time a piece or feature was built, I could cross-check, find any errors and work on everything one by one.

## 3. When was the AI wrong? How did you find out, and what did you do?

The biggest mistake was with **rebase**. The conflict explainer always treated the top side (`HEAD`) as "your side". That is right for a merge, but during a rebase the sides are swapped: `HEAD` is the branch you are rebasing onto, and the other side is your own commit. Someone following those labels could have kept the wrong code.

I found out by comparing the explainer's labels with how Git marks a conflict during a rebase, and saw that "your side" was pointing at the wrong code.

I asked the AI to add a Merge/Rebase choice, make the labels, explanations and next steps match it, and add tests for the conflict parser. The tests, lint check and build all passed afterwards.

I also noticed another problem, which was that the explanation was loading without clicking on the "Explain this conflict" button which I solved by adding it in the coming prompt.

## 4. Which important decision did you make yourself, and why?

I decided that the site should **help someone who is stuck right now**, not only teach them. A person in the middle of a conflict does not want to sit through a lesson first. They want to know what each side changed and what to do next.

To keep the project focused, I also dropped the quiz, and later removed the playground and the diagram.
