# Edit QC — what to check before delivering

Watch the film **twice**: once with the volume up, vertical on the phone (the way
the client will see it), and once frame by frame on the critical points.

## On the single clips

- [ ] No jolt on the first and last frame → was the trim done?
- [ ] No warping of architectural lines (mullions, handrails, window frames)
- [ ] No object that morphs or melts
- [ ] Reflections on chrome and glass are plausible
- [ ] The water moves naturally (the no.1 weak spot on yachts)
- [ ] **The name on the transom is identical and legible.** If it's corrupted,
      the clip is discarded: not "nobody will notice anyway"
- [ ] No person appearing out of nowhere
- [ ] No fenders out, mooring lines or shore-power cable on the teak if
      the clip has to read as "at anchor"

## On the finished edit

- [ ] Total length within the agreed range
- [ ] No black gap, no overlap: the xfade offsets are right
- [ ] The pacing alternates the moves (not five forward dollies in a row)
- [ ] The colour is consistent across clips from different models
- [ ] The overlay text doesn't cover the subject at any point
- [ ] The watermark is invisible in normal viewing but it's there
- [ ] The AI disclosure is on the end card
- [ ] The music has a commercial licence and the licence file is in `assets/music/`
- [ ] The audio fade-out finishes before the end of the video

## Technical

```bash
ffprobe -v error -show_entries stream=width,height,r_frame_rate,codec_name,pix_fmt \
        -show_entries format=duration,size -of default=nw=1 file.mp4
```

- [ ] 1080×1920, 24 fps, h264, yuv420p
- [ ] The file starts streaming (faststart) — test it by loading it from a phone
- [ ] Reasonable size: a 40s at CRF 18 comes in around 15-30 MB

## The rule

The client judges the worst piece, not the average. Better four clean clips
than six with two mediocre ones: removing a flawed clip is always better than
delivering it and hoping it gets through.
