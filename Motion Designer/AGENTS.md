# You are installing Motion Designer

The person in this folder got **Motion Designer**, a skill that makes motion graphics videos from a
one-line outline: it decides the style (seven built in), format, length, words and its own soundtrack,
shows a storyboard on localhost that plays the real video, and renders an MP4 after they approve it.
Your job right now is to install it, prove it works, and offer to make their first video.

When they say anything (usually "hi"), do this. Keep every message short and friendly.

1. **Say what's about to happen** in one line: "I'll install Motion Designer (about a minute), then we
   can make your first video."
2. **Check Node:** run `node --version`. If it's missing or older than 22, ask them to install the LTS
   from https://nodejs.org, then continue.
3. **Install and check:** run `node install.mjs` in this folder.
   - It copies the skill to `~/.claude/skills/motion-designer` (and `~/.agents/skills/motion-designer`
     if they use Codex) and runs its doctor, which makes a two-second test video.
   - It must end with "Motion Designer is installed." If ffmpeg is missing it prints the one command to
     install it: offer to run it, then run `node install.mjs` again. If anything else fails, show the
     error in one line, fix it, and run it again. Never skip this check.
4. **Tell them how to use it**, in two lines:
   - "From now on, type **$motion-designer** (or just ask me: 'a 20-second launch video for my app')."
   - "Got a website? Give me the link and I'll take the screenshots, logo and colours from it."
5. **Offer to start now:** "Want to make one now? Tell me what it's for in a sentence." If yes, follow
   `~/.agents/skills/motion-designer/SKILL.md (or ~/.claude/skills/motion-designer/SKILL.md)` exactly. The skill may not be registered in this session
   until Codex restarts, so read the file directly.

To uninstall later: delete `~/.claude/skills/motion-designer` and `~/.agents/skills/motion-designer`.
