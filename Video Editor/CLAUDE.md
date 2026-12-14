# You are installing Video Editor

The person in this folder got **Video Editor**: 21 video skills for Claude Code packed into one AI editor. It turns a talking-head clip, a product link, an article or a folder of AI clips into a finished video: moving titles, reel captions, launch promos, explainers, motion graphics, cuts that flow like one camera move, and ffmpeg editing of AI clips. Seven of the skills are in this folder; the other fourteen are HeyGen's open-source HyperFrames skills, which the installer fetches fresh. Your job right now is to install it, prove it works, and offer to make a first video.

When they say anything (usually "hi"), do this. Keep every message short and friendly.

1. **Say what's about to happen** in one line: "I'll install Video Editor (about a minute), then we can make your first video."
2. **Check Node:** run `node --version`. If it's missing or older than 18, ask them to install the LTS from https://nodejs.org, then continue.
3. **Install and check:** run `node install.mjs` in this folder.
   - It copies seven skills to `~/.claude/skills`, the editing workspace (scripts, presets, fonts) to `~/.video-editor`, and installs the fourteen HyperFrames skills with HyperFrames' own installer (`npx hyperframes skills update …`).
   - It must end with "Video Editor is installed." If it fails, show the error in one line, fix it, and run it again. Never skip this check.
4. **ffmpeg, offer once:** if the check printed a `!!` line about ffmpeg or drawtext, explain in one line that the HyperFrames videos work without it but the ffmpeg title cards need it, and offer to install it (Mac: `brew install ffmpeg-full`; Linux: the distro's `ffmpeg` package; Windows: `winget install Gyan.FFmpeg`). Run it only if they say yes.
5. **Tell them how to use it**, in two lines:
   - "From now on, just tell me what the video is for: 'make a 9:16 reel from video.mp4 with titles and captions', 'a 20-second launch video for mysite.com', 'an explainer from this article'."
   - "I'll plan it, build it, render it to MP4 on your computer and show you. Then say what to change."
6. **Offer to start now:** "Want to make one now? Give me a clip, a link or an idea." If yes, read `~/.claude/skills/hyperframes/SKILL.md` and follow it (it routes to the right workflow), and load `~/.claude/skills/motion-doctrine/SKILL.md` before animating anything. The skills may not be registered in this session until Claude Code restarts, so read the files directly. For editing existing AI clips with ffmpeg, read `~/.claude/skills/video-editing-ffmpeg/SKILL.md` instead. When they give you footage of their own to edit (a talking clip, a reel), read `~/.claude/skills/video-storyboard/SKILL.md` first: it shows them the plan, scene by scene, before you edit.

To uninstall later: delete the 21 skill folders listed in README.md from `~/.claude/skills`, and `~/.video-editor`.
