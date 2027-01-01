# Finding the signature

Contents: why pages get forgotten · the method · families that work · carrying it through · failure modes

## Why pages get forgotten

People do not remember quality evenly. They remember what was different from everything around it, what they did themselves, and how it ended. A page where every section is equally polished leaves nothing to hold on to. So choose one thing and make it excellent. "Support it" does not mean leaving the rest plain: every section should look as if it belongs to the same world.

## The method

**1. Collect the buyer's world.** Write 12 to 15 concrete nouns. Aim for things they touch on a working day: documents, tools, signs, units, sounds, rooms, times of day. For a roofing contractor: ladder, pitch gauge, chalk line, tarp, insurance form, the drive-by estimate, rain at 4am. "Trust" and "growth" are not nouns they touch.

**2. Name the change as a verb.** What does the offer do to something? It catches, shortens, reveals, sorts, returns, straightens. One verb.

**3. Find what the visitor can control.** Their hours, their price, their last invoice, their website address, a piece of text, a position on a timeline.

**4. Combine.** Object × verb × control, at least six times, quickly. Push some of them too far.

**5. Discard the obvious.** A plain ROI slider, a chat window that types to itself, a before/after slider and a dashboard screenshot in perspective are where everyone lands first. They can still win, but only in a form that belongs to this subject.

**6. Run the four tests:** retell, swap, remove, reality. Then pick.

Worked example, for bookkeeping software sold to restaurant owners:

| Candidate | Verdict |
|---|---|
| Slider: hours spent on books → money saved | Fails swap. Any software could have it |
| Animated dashboard | Fails remove. Shows that software exists |
| A paper receipt that prints as you scroll, listing the week's hidden costs | Passes retell and swap. Passive, so weaker |
| A shoebox of receipts the visitor tips out; they sort themselves into a finished month | Passes all four. Object, verb and control are all the buyer's own |

The last one is "the site where you tip out a shoebox of receipts". That is the whole test.

## Families that work

Use these to get unstuck, not as a menu.

**The visitor's own case.** They enter one or two facts and the page becomes about them. Best for cold and skeptical buyers. Show the arithmetic and let them change every assumption, because a number from a hidden formula reads as a trick. Needs sensible defaults so that it says something before anyone touches it.

**The buyer's instrument.** The interface is a tool they already know, such as a dial, gauge, ledger, work order, timetable or call sheet, behaving as it does in life. Best for trades and professional buyers, because it proves you know the work. Get the details right or it does the opposite.

**The real product, already working.** The first screen is the thing itself, with real content, doing one useful job without signup. Best whenever the product can show value in under 15 seconds. One task, already loaded with an example.

**Time under the finger.** Scrub a day, a project or a year, and watch where things go wrong and where the offer steps in. Best when the cost is spread out and invisible. Use a native range input underneath, so that keyboard and touch work at no cost.

**The artifact as layout.** The whole page takes the form of a document the buyer respects: an inspection report, a contract, a spec sheet, a menu. Best when trust is the main objection. The form must carry real information. A ticket-shaped card with normal marketing in it is a costume.

**Scale made physical.** Distance, length or quantity on the page equals the real quantity. Every missed call is one mark, and there are 312 of them. Best when a number is large and has stopped meaning anything.

**Type that demonstrates.** The headline does what the offer does: it gets shorter as the editor cuts it, straightens, translates, or fills with the visitor's own words. Cheap to build and very strong when it fits. Keep the accessible text stable.

**Radical candour.** The memorable thing is what the page says: the full price breakdown, the cases you turn away, the failure rate, a comparison the competitor wins on one row. Best for crowded, distrusted categories. It costs nothing to build, and it only works if it is true, so confirm the facts with the user.

## Carrying it through

Keep the visitor's state in one place (a small object, or `data-` attributes and CSS variables) and use it again:

- **Hero:** they set it.
- **Problem section:** it uses their figure, not an industry average.
- **Pricing:** price shown against their figure, with the arithmetic visible.
- **Primary button:** names their result where it reads naturally. Keep the verb the same throughout.
- **Form:** carries their inputs along, so the sales call starts halfway. Tell them it does.
- **Success state:** repeats their result and says what happens next and when.
- **Closing section:** the signature returns in its resolved state. The problem from the hero is now fixed.

If someone never touches the signature, the default values have to make all of this read correctly.

## Failure modes

- **It needs instructions.** If a hint longer than five words is required, simplify the control. Saying what the picture *means* is different, and usually needed: one short line such as "Every dark hour rings out" beats a legend.
- **It delays the message.** Headline and button must be readable before, during and without the interaction.
- **It starts broken.** The resting state is what most people see, and it has to look complete in a screenshot.
- **It fakes intelligence.** Canned output presented as live AI is a lie the buyer may discover. Label an example as an example.
- **It falls apart on a phone.** Most paid traffic is mobile. Design the phone version first when the signature is in doubt. It may be a different layout of the same idea.
- **It is heavy.** Keep 60fps, load the headline first, and stop rendering when it is off-screen. Use WebGL when it makes the idea real, not to show that it can be done.
- **It is a diagram of itself.** A grid of coloured squares standing for a clinic at night is weaker than a clinic at night. Show the thing, then use the diagram as the second step for people who want to set their own numbers.
