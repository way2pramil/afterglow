# Production level

Contents: what separates the best sites · build a world · the scroll story · recipes · the details layer · the production gate

Read this for any new page or redesign. A page can pass every conversion and accessibility check and still look like a wireframe with nice type. Visitors judge the company by that first look, before they read anything.

## What separates the best sites

Sites picked by galleries such as details.so, Awwwards and Godly differ widely in style, but nearly all of them have these six things. A flat page of headings, boxes and a form has none.

1. **A world.** Something to look at that exists nowhere else: a place, an object, a material, a cast of shapes, real product in real light. Not an icon set and not a gradient.
2. **A motif.** One form that repeats at every scale: the logo, the hero, a diagram, a cursor state, the favicon, the footer. It is how the page becomes recognisable from a crop.
3. **A story told by scrolling.** At least one long stretch where scrolling moves time, camera or state instead of only moving paper past.
4. **Changes of scene.** Full shifts of ground, density and mood between chapters, with a designed seam where one meets the next.
5. **Believable artifacts.** Interfaces, documents and schedules with real content, real density and consistent data. Never grey bars.
6. **A finished small layer.** A drawn logo, layered shadows, nested corners, every state of every control, interface text at its real size, an ending. Scores 2 only if a close crop of any section holds up.

They also have faults not to copy. Several are spectacular in the first screen and loosely put together after it, which is why `structure.md` comes from the gallery's own pages and not from the sites it features. Many hide the message behind an intro, load dozens of canvases, or make a visitor solve something before learning what is for sale. Keep their craft and keep the headline, button and price immediate.

## Build a world

Choose the strongest option the project can support. Ask the client early for photos, product access, brand files and licensed fonts, since good source material beats any effect.

| Option | When | How to do it well |
|---|---|---|
| **Small 3D model** | There is a place or object in the story, and no photography | Simple rounded geometry, matte materials, one strong light with soft shadows, few colours. Model the real thing: the desk, the sign, the phone. Recipe below |
| **Real product, large** | Software that looks good in use | Live DOM, not a screenshot. Full of plausible content, one task in motion, big enough to read |
| **Shape system** | The idea is abstract: flow, time, matching, order | 5 to 8 shapes on one grid that rearrange to explain something. Same shapes in the logo |
| **Drawn illustration in SVG** | Warm, human or local subjects | One hand, one line weight, one light direction. Draw scenes, not spot icons |
| **Photography or film** | Client has it, or can commission it | One art direction throughout. Never stock people, and never generated photos shown as the client's real staff, premises or results |
| **Type as image** | Very strong words, little else | A face with real character at 15vw and up, doing something physical |

Do not settle for "abstract", and do not choose 3D by habit. Ask what this visitor would recognise, then build that.

Carry the world right through. The closest thing to a guaranteed strong ending is returning to the opening scene in its changed state, with the form inside it.

## The scroll story

Write it as beats before building, like a storyboard. Five to seven beats, one short line of copy each.

| Beat | Scroll share | What the visitor sees | Copy |
|---|---|---|---|
| Opening | 0–10% | The world in its normal state, headline and button on it | Headline |
| Trigger | 10–25% | Something changes | One line |
| Cost | 25–60% | Two or three specific moments, closer camera | A moment each |
| Turn | 60–85% | The offer switched on, and the visitor can switch it off again | What was saved |
| Resolve | 85–100% | The new normal, leading into proof | One line |

- Native scrolling drives it. The scrollbar always works, in both directions, at any speed. Smooth the visuals toward the scroll position. Never smooth or capture the scroll itself.
- About 90 to 130vh of scroll for each beat. Hold the picture still while there is something to read.
- The primary action stays reachable throughout, through the header or the scene.
- One long story per page. Later sections can each have a short reveal of their own that explains them (`microdetail.md`), with still sections between.

## Recipes

These have been built and tested together. Adapt the values.

**Pinned stage.** Content is an ordinary readable stack in the HTML. Script adds `live`, which pins it. Without script, WebGL or motion, the stack remains.

```css
.live .night { height: 760vh; }
.live .stage { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: clip; }
.live .beat  { position: absolute; inset: 0; opacity: var(--o, 0); pointer-events: none; }
.live .beat.now { pointer-events: auto; }
```

```js
const goal = clamp(-box.top / (box.height - innerHeight));   // 0 to 1, from getBoundingClientRect
p += (goal - p) * (1 - Math.exp(-dt * 7));                   // visuals ease, scrolling stays native
const o = clamp((p - beat.in) / .022) * clamp((beat.out - p) / .022);
```

Put links and buttons in hidden beats at `tabIndex = -1`. An ancestor with `overflow: hidden` breaks `position: sticky`, so use `overflow: clip`.

**Keyframe table.** One list per property, `[scroll, value]`, blended between neighbours. Time of day, light, camera and alarms all read from the same `p`, which keeps the whole scene in step and easy to tune.

**A 3D scene that looks expensive.** Three.js from a pinned CDN version through an import map, or from the project's packages.

- Transparent renderer over a CSS gradient sky whose colours follow the scene. Ground is a slab plus a `ShadowMaterial` plane.
- `RoundedBoxGeometry` for everything, since hard edges look like a demo. `MeshStandardMaterial`, roughness about .8, few colours, one bright object that matters.
- `RoomEnvironment` through `PMREMGenerator` for soft fill, one `DirectionalLight` with `PCFSoftShadowMap` at 2048, ACES tone mapping, a narrow lens (`fov` about 26).
- Night needs very low `environmentIntensity` (about .05). Otherwise the dark looks grey. Warm point lights inside and emissive materials then do the work.
- Lettering is a canvas texture drawn after `document.fonts.load()`.
- Compose with `camera.setViewOffset` to push the subject to one side of the text, or below it when the window is taller than about 6:5. Move the camera back as the window narrows.
- Pin HTML labels to objects with `vector.project(camera)`, and clamp them inside the window.
- Cap pixel ratio at 1.75, set `shadowMap.autoUpdate = false` and refresh only when the light moves, and skip rendering when the scene is off-screen. Check for 60fps.
- One fixed canvas behind the page can serve both the opening and the ending. Opaque sections cover it in between.

**Seams between chapters.** Opaque sections with large top radii (one page-section corner token, about `clamp(22px, 3vw, 44px)`) sliding over a pinned scene. Negative margins where two colours meet, so that the corner shows the next ground. For a stronger seam, let a full-width panel scale from .92 to 1 as it enters, using `animation-timeline: view()` inside `@supports`.

Or cut the seam from the motif. In a removals page whose logo is a stepped block, each section stepped 46px into the next at the centre line, half on the right going in and half on the left coming out. It takes one pseudo-element, overlapped by 3px so that no hairline shows, and it ties the quiet sections to the world. A straight edge between two flat colours is where the middle of a page starts to look like a template.

**The offer as a model they fill.** For anything priced by quantity, size or time. The object is the picture and the calculator at once: the visitor adds their things, and the object, its label and the price all change together. Tested with a lorry and fourteen kinds of furniture.

- Start loaded with a common case, and give three or four presets. An empty tool asks for work before it gives anything.
- Put the controls in one tray under the picture, in the first screen. Draw the tray's small pictures with the scene's own models, so the two match.
- Let the object change kind when a limit is passed (a longer lorry), and decide what happens beyond the largest one. Show a price that is only a minimum as one.
- At the ending the same space returns, with the form where the tray was. After sending, something in the scene leaves or arrives.
- Draw the large pictures used further down only as that section comes near, one per pause, so that the first screen is not held up.
- Work out what was hit at the moment of the click. Do not rely on an earlier hover.

**Header.** It stays on the page grid and keeps its size. It takes the ground colour of the section under it, and its button fills in once the hero button has gone. See `structure.md`. A bar that shrinks into a floating pill is common on gallery sites, but it sits on top of the headings.

**A believable interface.** Write the data first, as one consistent set: names, times, lengths, outcomes. Then make the parts agree, so that picking a call highlights the booking it made. Label invented content as an example. Contradictions between panels are the first thing a professional buyer notices.

**Text over a scene.** Objects move, so check every beat at three window shapes for anything tall running behind the words: roofs, masts, trees. Use a taller camera frame for that beat, or leave the object out of it. A patch is the second choice. Put a soft radial dark or light patch under the text side only, and check contrast at every beat, since the background changes. Flip the header colour from the sky's measured lightness, not from scroll position.

## The details layer

`microdetail.md` is the full method. For the world itself, before calling it finished:

- A logo drawn from the motif, used in the header, favicon and scene
- Small true things for people who look closely: the wall clock keeps the page's time, the sign on the door turns over, there is a drain in the pavement and a number on the door
- One thing in the scene that the visitor changes: their name on the sign, their hours on the glass
- Copy in the scene as specific as the headline
- Illustrations for the how-it-works steps drawn in the same language as the world, never from an icon pack
- An ending that is an image, not only a form

## The production gate

Do this after the first complete build, with screenshots.

1. Open two or three sites of the level wanted: the user's own references first, otherwise current gallery picks in a neighbouring field. Look at how they are made. Do not copy their layouts, artwork or words.
2. Put a screenshot of the page beside them and score each of the six things above from 0 to 2, honestly:
   - 0: missing
   - 1: present, but could belong to another company
   - 2: specific to this one, and well finished
3. Under 9 out of 12, or any 0, means it is not ready. Improve the lowest one first. That usually means building something, not adjusting spacing.
4. Say the score and what limits it in the delivery. Photography, film, a licensed typeface and a named customer are things the user can supply, so name what would lift it most.
