# Subagent effort

1. Only the main conversation runs at xhigh effort
   - Never start a subagent at xhigh or max effort

2. Let my own agents set their own effort
   - Each agent file in `.claude/agents/` sets `effort` in its frontmatter
   - Leave `effort` out of the Agent call for my own agents
     - An `effort` on the Agent call overrides the agent file

3. Pass `effort: high` to every built-in agent
   - The built-in agents are general-purpose, Explore, Plan, claude,
     claude-code-guide and statusline-setup
   - A built-in agent sets no effort, so a built-in agent on the main
     conversation's model runs at xhigh effort

4. Never fork
   - A fork always runs at the main conversation's effort, and the Agent call
     cannot change the effort of a fork
   - Start a general-purpose agent with `effort: high` instead, and put the
     context the agent needs in the prompt
