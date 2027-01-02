# Conversion architecture

Contents: the visitor's questions · hero · page order · proof · copy · forms · pricing · FAQ and close · principles and limits

## The visitor's questions

A page is a conversation where the visitor speaks silently. They ask in roughly this order: What is this? Is it for me? What does it cost me to ignore it? How does it work? Why believe you? What does it cost? What if it goes wrong? What happens when I click? Each section answers one. If a section answers none, cut it. If a question has no section, that is where people leave.

## Hero

It has about five seconds. In the first screen:

- **Headline:** one promise, with the exceptions kept for later (`clarity.md`). It is the outcome, made specific by a number, a time, a named situation or the mechanism. Test: could a competitor use the same sentence? Under about 12 words.
- **Subhead:** how it works and who it is for, in one plain sentence. Leave it out if the headline and the picture already say both.
- **Primary button:** a verb and what they get. "Get my audit", "Start the 14-day trial", "See Tuesday's openings". Never "Submit" or "Learn more".
- **Line under the button:** removes the fear this buyer has at that moment, such as the card, the time, the sales call or the commitment. Only if true.
- **Evidence:** the signature, or real product.
- **Audience line** above the headline only when it does work, for example when the headline alone does not say who it is for.

Put real proof just below if it exists. If it does not, leave the strip out. A row of invented logos is worse than nothing.

## Page order

Match the order to awareness. Do not use every section by habit.

**Cold, problem-aware:** hero naming the problem → what it costs → how it works → proof → offer and price → risk removal → FAQ → close.

**Warm, comparing options:** hero with the difference → mechanism or live product → comparison with the real alternative (often "do nothing" or a spreadsheet) → proof → price → FAQ → close.

**Hot, product-aware:** offer, price and button first → what is included → guarantee → short FAQ. Long pages get in the way here.

**The action in its working form.** People come to book, search, compare or order. Put the thing that does it on the first screen where you can (open slots, a date field, a route search), not only a button that leads to it.

**Lead magnet or ad landing page:** match the headline to the ad's wording, drop the navigation, one action, one screen if possible.

Name the cost of the problem precisely and calmly. "Every call after 5pm rings out, and most people try the next clinic" lands harder than adjectives. Do not frighten people about health, money or safety beyond the facts.

## Proof

Place each item beside the doubt it answers: savings near price, ease near setup, credentials near the claim they support. Ranked by strength: something the visitor can check themselves, a named customer with a specific result, a real screenshot or artifact, a credential, an unattributed quote.

With no customers yet, use: a working demo, the founder's name and reason, a public method, a written guarantee, a pilot with clear terms, and a plain "we are new, here is what that means for you". Skeptical buyers respect this more than stock praise.

Every figure needs a source. If the user supplied it, use it exactly. If it comes from research, cite it on the page. If it is an assumption in a calculator, label it and let the visitor change it.

## Copy

The voice, the fact sheet and how much to write are in `voice.md`. The essentials:

- Write as the buyer talks. Use their reviews, forum posts and emails if any are available.
- Specific beats emphatic. "Replies in under a minute" beats "lightning-fast".
- One idea per sentence. Cut the first sentence of most paragraphs, since it is usually a warm-up.
- Headings should tell the story alone. Read only the headings from top to bottom. If the argument does not survive, rewrite them.
- The same action keeps the same name everywhere: button, form title, confirmation, email.
- Errors say what is wrong and how to fix it: "Add the part after the @, like name@clinic.com".

## Forms

- Ask only for what the next step needs. Each extra field must earn its place with a reason the visitor would accept. One or two fields on a first ask.
- Four or more fields: split into two or three steps. Start with an easy choice that can be tapped, and ask for contact details last. Keep earlier answers when going back.
- Show honest progress. If the visitor already answered something in the signature, count it as done. Do not start a bar part-full for nothing.
- Visible labels above fields, never a placeholder in place of one. It disappears with the first letter, and then nobody can check what was asked. Correct `type`, `inputmode` and `autocomplete`. Right keyboard on phones.
- **The width of a field says what goes in it.** A postcode, a year or a quantity is as wide as its answer, 80 to 160px. Email, name and address are wide.
- **Show short choices.** Two to four short options are a segmented control, or radio rows when the words are longer or nothing should be chosen yet. A dropdown hides them behind a click. Five or more: a dropdown, with search from about fifteen.
- Validate when they leave the field, not on every keystroke. Clear an error as soon as it is fixed. On submit, move focus to the first problem, and link each message with `aria-describedby`.
- Ask for a phone number only if someone will call, and say when.
- Say who receives the data and what happens next. Link the privacy notice. Never pre-tick marketing consent.
- Do not grey out the submit button while the form is incomplete. Let people press it and tell them what is missing. Never block pasting.
- Pending: disable the button, keep its width, say what is happening. Failure: keep everything they typed and offer another route, such as an email address. Success: confirm the exact next step and time, and offer one useful thing to do.

## Pricing

- Three visible plans at most. Name them for who they suit. Mark one as the recommended choice, with the reason ("for clinics with one front desk").
- Price against the cost of the problem, using the visitor's own number where there is one, with the arithmetic shown.
- List differences between plans, not everything they share.
- State the total honestly: billing period, tax, setup fees, what happens after a trial.
- Put risk removal directly beneath: refund terms, cancellation, trial rules. Use only terms the business has agreed to.
- If the price is hidden, say why and give a range. "Contact us" alone loses buyers who assume the worst.
- Currency, number format and tax wording follow the buyer's country.

## FAQ and close

Write the FAQ from the objection list: the questions a buyer asks just before saying no. Include the uncomfortable one. Four to seven is usually enough. Answer in the first sentence, then explain.

The close repeats the outcome in new words, shows the signature resolved, and offers the same single action with the same reassurance. Put the smaller step beside it in a quieter style.

On phones, a fixed action bar helps on long pages. Show it after the hero button scrolls away, hide it while a form is on screen, and never let it cover content.

## Principles and limits

Use these to make decisions, and name them in the rationale only when they explain something.

- **Choice overload (Hick).** More options slow decisions. Cut options before restyling them.
- **Target size and distance (Fitts).** Put the button where the hand and eye already are, and make it big.
- **Isolation (Von Restorff).** The odd one out is noticed. Works only while there is one.
- **Loss aversion.** Losses often weigh more than equal gains. Frame the real cost, and never invent one. The size of the effect varies, so do not quote a multiplier.
- **Commitment.** A small easy step makes the next one likelier. It must be useful by itself.
- **Peak and end.** The best moment and the last one shape the memory. Design the success state.
- **Processing fluency.** Easy to read feels more true. Plain words, strong contrast, short lines.

Persuasion here means helping the right buyer decide. If a tactic would embarrass the client when explained aloud, leave it out.
