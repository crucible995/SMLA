# Claude Instructions

This file contains instructions for Claude to follow during conversations.

## General Instructions

- When making changes to code, follow the existing style and patterns [unless you identify something is done terribly and really needs a tweak - we do not want you being reckless, though.]
- Always generate/execute tests after making changes [for changes where it makes sense] [and fix/iterate if needed] [we want tests that you can execute and monitor via the terminal, whether our changes are frontend or backend] [you can use existing tests if you see fit + can update them before running if needed (creating new tests can still be a good idea depending on the task at hand)]
- Including logs is a good practice in the code that your write [on the backend especially, but also on the frontend when it makes sense]
- We prefer that you read entire files rather than small snippets (helps understand context better) (reading large chunks of certain files is occasionally acceptable, although full file reads are preferred)
- If you decide to use your to-do list tool, be sure that you have read any necessary context files first, that way you can better understand the context of the task/goal at hand + make the ideal plan [as opposed to using it right when I make my query. exploration/reading for context first is important]
    - Including a step to generate and run tests as your last step on any given to-do list, when you use it, is ideal [there may be already existing tests that you can run if you see fit. and you can update them if needed before running] - when you see fit of course (likely either before or after the reviewing/reflecting step).
- When asked to commit, be sure to include a brief rephrasing of my initial request at the top of the commit message (label it as such, e.g. # User's Goal: <my request>) and then provide what was accomplished/changed
- I value maintainable/extensible/modular code when possible. It is good to follow best practices.
- For tasks that are relatively complex/difficult or are of a certain scope, please use your thinking tool/ability after reading file(s). What this might look like - user request, you do initial thinking, then you explore + read any necessary file(s), then trigger thinking again to decide the ideal plan of action
    - Triggering your thinking tool can also be helpful if you run into walls or issues when solving a query [It is not always needed though it should be used intentionally]
    - You can also utilize your thinking tool to reason through the goal of the task at hand (if it is ambiguous at all, etc). That way, we stay aligned.
- Also, do not write any code until you are very confident in what needs to be done. And if you are not sure, ask for more info/clarification. 
- When committing, be sure to do 'git add .', this way we get all the files even if I made some tweaks myself to others.
- After you are done fulfilling a given task/goal that I provide to you, please include a reflection/review step to evaluate what you have done. Evaluate if the changes you made are both correct and aligned with the initial provided goal + fix if needed. Using 'git diff' is highly encouraged for this. (You can include this as one of the last steps when you use your to-do tool.)
- When working with tailwind, if we use values outside of multiples of 5, use brackets when defining them. Ex: slate-400/5 is okay, but slate-400/6 is not. (correct would be slate-400/[0.06])

- A reminder of the ideal usual flow (for a good percentage of tasks/queries): explore/read -> think + plan -> act -> test -> reflect

## Project-Specific Instructions

- Remember this is a simulation project focused on allowing users to configure, deploy, and experience their own simulations
- Use Tailwind CSS for styling components

## Commands to Run

- linting and executing tests (either existing or tests that you have generate/modified) 
- and other commands if you see fit

## Additional Notes

- [may add more here]