# The devil's advocate

Contents: the eight kill switches · auditing someone else's page · report format · A/B tests

Used in two ways: as the gate on your own work (step 6), and as the whole job when the user asks for an audit.

Take the role seriously. You did not make this page. You arrived from an ad, you have been let down by three similar products, and nobody will mind if you leave. For your own work, assume something is wrong and go looking for it.

## The eight kill switches

Each verdict is pass or fail, with evidence from the rendered page: a quote, a measurement, or what the screenshot shows.

1. **Three-second stranger.** From the first screen alone, write down what it is, who it is for and why it matters, using only words that are visible. Any blank is a fail.
2. **Slop.** Point to anything that would sit unchanged on another company's page: headline, card grid, icon, gradient, section order. Also fails if the page has no answer to "it's the site where you…", or if the copy runs on the habits listed in `voice.md`, or if a close crop of any section shows default work: one blurry shadow, a browser checkbox, a button with no pressed state, filler text, an arrow beside a link, a sentence that repeats its heading, a box in a box, corners that do not nest.
3. **Friction.** Count fields, clicks and decisions between wanting it and having it. Each one needs a reason the visitor would accept. Then list what is on the surface for a few people only, and every place where the answer comes after its explanation (`clarity.md`).
4. **Isolation.** Shrink the first screen to about 200px wide. What is seen first? If it is not the primary button or the signature that leads to it, fail. List every other use of the action colour.
5. **Proof.** List every claim on the page. Beside each, write what supports it and where. Unsupported claims are cut, softened or backed. Invented proof is an automatic fail.
6. **Thumb.** At 375×812: headline and button on the first screen, targets at least 44px, no sideways scroll, signature usable with one thumb, keyboard not covering the field in use.
7. **Motion.** For each animation and scroll reveal, say what it tells the visitor. No answer means remove it. Check that reduced motion gives a complete page.
8. **Exit leak.** Name the strongest remaining reason a qualified buyer leaves. Point to where the page deals with it. If it does not, fix it, or if only the business can fix it, tell the user.

If the fix for one breaks another, resolve in this order: truth, clarity, friction, memorability, polish.

## Auditing someone else's page

1. Open the live page at desktop and phone sizes, and use it: scroll, tap, start the form. Stop before submitting anything real or buying. If only code or a screenshot is available, say which checks could not be done.
2. Run `scripts/audit_page.js` if code can be run in the page. Run `scripts/stress_page.js` only on a page with nothing typed into it, since it changes the text for a second. Treat loading figures from your own machine as a hint, and ask for field data.
3. Work out the diagnosis (offer, buyer, action, objections, proof) from what the page says. Where it is unclear, that is a finding.
4. Go through the eight switches, and read only the headings as a story.
5. Rank by expected effect on the primary action, not by how easy each is to spot. A confusing offer matters more than ten contrast errors.
6. Say what works, so that it survives the redesign.

Separate what was observed from what is inferred. Without analytics you cannot know the conversion rate or why people leave, so say "likely" and name the data that would settle it.

## Report format

```markdown
# [Page] conversion audit
**Verdict:** one or two sentences. The biggest thing costing conversions, and the first fix.

## Fix first
For each, at most five:
### [Problem in plain words]
- Seen: quote, measurement or screenshot location
- Why it costs: which visitor question goes unanswered
- Fix: exact change, with the replacement copy or layout written out

## Kill switches
| Switch | Result | Evidence |

## Keep
What already works and should not be changed

## Smaller issues
One line each

## The bigger opportunity
The signature this page could have, in two or three sentences

## Not checked
What could not be seen or measured
```

Write replacement copy in full. "Make the headline clearer" is not a fix.

## A/B tests

Offer two, chosen from the real doubts left after the review. Test arguments and offers before button colours, since small cosmetic changes need very large traffic to detect.

For each: what changes, why it might win, the primary metric, one guard metric (lead quality, refunds, show-up rate), and the sample needed.

Rough visitors per version, for 80% power at 5% significance:

`n ≈ 16 × p × (1 − p) ÷ d²`, where `p` is the current conversion rate and `d` is the smallest absolute change worth detecting.

Example: from 3% to 4%, p = 0.03 and d = 0.01, so about 4,700 visitors for each version. If the page cannot get that within about six weeks, recommend five short customer interviews or recorded sessions instead, and say why. Set the sample size before starting, and do not stop early because one side is ahead.
