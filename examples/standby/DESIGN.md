# Standby (invented), example app screen

## The job
- Who: the lighting designer of a small theatre, in a dark house during technical rehearsal, 10pm. The screen is dark because the room is.
- Question the screen answers: what does this cue look like, and what changes from the one before?
- One action: Go, which runs the next cue.

## Signature
It's the tool where you drag the light across the stage and the cue writes itself. Scrubbing the fade shows every light on its way.
Thrown out: a grid of faders (every desk), a timeline without the stage (passive), a floor plan seen from above (a diagram of itself).

## Look
Velvet house curtain, seen with the lights down: ground #151012, menu #2A2125, the stage a well at #0A0708. Ink #F1EBE6.
The main button is gaffer-tape white. All colour comes from the gels, so the interface has none of its own. Glow-tape green is for what is live, coral for a fault.
Archivo, which has a width axis. Four sizes, each a clear step up: 12 notes, 14 everything you work with, 18 the picked light, 30 the cue and Go (24 on a phone, and 16 inside fields). Three weights: 400 values, 500 names, 600 headings and what is picked. All in rem, so it follows the reader's own text size.
Corners 6, 10, 14.

## Short paths
Measured from the centre of the stage at 1440x900 with scripts/effort.js. Budget for the daily jobs: two presses, about a third of the screen.
Level and colour sit beside the picked light. Its row can be dragged by the number. Names are edited in the list. Undo appears in the gap a deleted cue leaves. Keys: 1 to 8 light, up and down cue, P play, N add, F2 rename, Space Go.

## Buttons that answer
The control says it itself: Go fills while the cue runs, play becomes stop, Check again becomes Checking and then Answering with a tick, a renamed cue gets a tick in its row. A message only for changes to the whole show.

## Surfaces
One ground. The stage is a well because something is inside it. Menus float. Everything else is space and hairlines.

## Tested
Text at 200%, wider spacing and more contrast too. 1440x900, 1920x1080, 800x900, 375x812, 320x640. Dragging, Escape, undo and redo, wrong values, duplicate numbers, empty show, fault, no 3D.
Not tested: real lights (nothing is connected, and "Check again" is simulated), a real touch screen, smoothness.
