# Video Editor

21 video skills for Claude Code, packed into one AI editor. Tell Claude what the video is for; it plans it, builds it, renders it to MP4 on your computer, and changes it when you say so. Give it footage to edit and it shows you the plan first, scene by scene, on a page you can edit before it touches a frame.

## Install

Unzip, open a terminal in this folder, type `claude`, then `hi`. Or run `node install.mjs` yourself.

The installer:
- copies the seven Video Editor skills below to `~/.claude/skills`;
- copies the editing workspace (ffmpeg scripts, title presets, fonts) to `~/.video-editor`;
- installs the fourteen HyperFrames skills with HyperFrames' own installer, so they are always the latest version (it also places them in `~/.agents/skills` for other AI tools, and may add HyperFrames' audio and studio skills as a bonus);
- checks Node, ffmpeg and that all 21 skills are in place.

## The 21 skills

**Talking-head videos**
- `video-storyboard`: give it footage and it splits it into scenes, writes what it will do in each and why, and opens a page where you edit the plan and approve it. Then it edits from your approved plan.
- `talking-head-recut`: moving titles, name tags, quotes and numbers over a talking video, timed to the words. 9:16, 16:9, 4:5.
- `embedded-captions`: reel-style captions, from plain lines to words behind the speaker.
- `captions-overlay`: keeps captions on top of the picture, never a band at the bottom, and saves the big styling for the key phrases.

**Made from scratch**
- `product-launch-video`: a launch or promo video from a URL or a brief.
- `faceless-explainer`: an explainer from text or an article, with no footage.
- `motion-graphics`: short pieces where the movement is the message: stats, charts, logo stings, maps, animated posts.
- `general-video`: everything longer or freer.

**Motion that feels filmed**
- `motion-doctrine`: load before animating; the video moves like one continuous camera, not a slideshow.
- `cut-the-curve`: five velocity-matched cuts (zoom-through, cut on the curve, waterfall, rack-focus blur) and the nudge slide.
- `seam-craft`: no white flashes or broken blends at scene changes.
- `hyperframes-animation`: every animation rule and scene blueprint.
- `hyperframes-creative`: palette, type, pacing, narration, creative direction.

**Editing and assets**
- `video-editing-ffmpeg`: turns AI clips (Kling, Seedance, Higgsfield) into one vertical film: reframe, steady, slow, crossfade, end card.
- `titling-and-typography`: title cards, end cards, overlays, watermark and font pairing for the ffmpeg edits.
- `media-use`: music, sound effects, images, logos, voiceover, colour grades.
- `hyperframes`: the entry point that routes every request to the right workflow.
- `hyperframes-core`: how a video project is built so it renders the same every time.
- `hyperframes-cli`: init, check, preview, render.
- `hyperframes-registry`: ready-made blocks and components.
- `hyperframes-keyframes`: seek-safe keyframes, paths, masks, 3D depth.

## Placeholders

The ffmpeg edit manifest (`~/.video-editor/pipeline/templates/edit.conf.example`) uses `{{YOUR_NAME}}`, `{{BRAND}}` and `{{YOUR_EMAIL}}` for the signature, watermark and end card. Replace them with yours.

## Notes

- Rendering happens on your computer. HyperFrames sends anonymous usage statistics to HeyGen by default; turn them off with `npx hyperframes telemetry disable`.
- Music from `media-use` uses HeyGen's catalog, which needs a HeyGen account; sound effects work without one.
- The ffmpeg title scripts need ffmpeg with the drawtext filter (Mac: `brew install ffmpeg-full`).

## Credits and licences

- The fourteen HyperFrames skills are made by HeyGen and published as open source under the Apache License 2.0 (https://github.com/heygen-com/hyperframes). They are installed from HeyGen, not modified.
- The fonts in `workspace/assets/fonts` are from Google Fonts, under the SIL Open Font License 1.1 (see `LICENSES.md` there).
