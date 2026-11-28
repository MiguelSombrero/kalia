# Design record: the Add action and finding the beer to add

- **Status:** accepted
- **Date:** 2026-11-28
- **Task:** [iteration 12 task 07](../tasks/iteration-12/07-design-the-add-action-and-finding-the-beer-to-add.md)
- **Departs from:** [ADR-0109](../adr/0109-mobile-navigation-uses-four-tabs-and-a-central-add-action.md) — Add opens the Add form, not a sheet saying scanning is not available yet, and names the beer on a cellar entry

## Question

The tab bar's central button was designed for a scan that was dropped. What it
opens, and how a user who does not start from a beer's page finds the beer to
add, was the product owner's choice from built alternatives. Refinement fixed the
rest ([the task](../tasks/iteration-12/07-design-the-add-action-and-finding-the-beer-to-add.md)):
one Add form, beer first and [task 06's bottle fields](iteration-12-06-bottle-form.md)
after it, a search that says what is held, a way on from no match to suggesting
the beer, and a sign-in that comes back to the form.

What was open: one sheet or steps, what shows before anything is typed, how a
result and the end of an add are shown, whether a beer can be found by its
brewery, what a signed-out visitor gets, how the cellar and a beer's page start
the same flow, and what the button's label says.

## Directions shown

Native, because search as you type, the keyboard and a sheet that grows are felt:
one build with an in-app switch, English and Finnish, over a made-up catalog with
a long Finnish beer and brewery name, on the iOS Simulator. Every direction
worked with the same separate choices, switched one at a time: before typing (a
hint, the beers held, or the beers added last), after adding (the sheet closes
with a notice, a done page, or the form stays for another), finding by brewery
(name only, a brewery filter, or breweries among the results), signed out (fill
first and sign in at the end, or sign in first), the cellar's header button
(text or a round plus) and the beer page's button (a bar at the foot, under the
name, or at the end). The code was not committed.

**A: one sheet that unfolds.** *Round 1.* **Chosen.** The beer field is at the top
and compact result rows come under it. Picking one replaces the search with the
beer's card, a Change beer button and the bottle fields. A new beer's fields open
in the same place.

**B: steps.** *Round 1.* A search page with a colour field for each result; picking
one pushes a page of bottle fields with Back, and a new beer is a step of its own
between. It gave each part the whole sheet, at the cost of a move between pages
for every add and results too tall to show many.

**C: the bottle form with a Beer row.** *Round 1.* The bottle fields show at once
under a "Beer: Not chosen" row, which opens a search page as a date row opens the
calendar. It reused the app's picker pattern, at the cost of putting the beer one
press away and the bottles above anything to add them to.

Round 2 showed the chosen combination as one build, with the two things not yet
seen: the optional city of a new brewery and the tab bar's button naming the beer
on a cellar entry.

Of the separate choices, finding by brewery stayed name only: breweries among the
results would have needed a second request after each pause, which
[task 09](../tasks/iteration-12/09-a-user-finds-a-beer-to-add-from-the-add-action-or-the-cellar.md)
rules out.

## Choice

**The Add action opens one sheet that unfolds: the beer field, then the chosen
beer over the bottle fields (direction A).** The product owner named A, then the
choices below, and confirmed the combination on 2026-11-28.

The standing intent is [`docs/design.md`](../design.md#mobile-add-form). What the
tasks that follow need:

- **Opening.** The sheet opens tall (`0.95` of the screen on both platforms),
  titled "Add a beer", with Close. The keyboard stays down until the field is
  pressed.
- **Before typing** the beers held, in name order, each saying how many, with no
  withdrawn beer; an empty cellar gets a line saying to search by name. The
  cellar's read does not say a beer is waiting for review, so a held beer is not
  marked so here.
- **A search** is by beer name only, the catalog's rule for how it is sent. A
  result is a compact row: the style's swatch, name, brewery and style, "N in your
  cellar", "Waiting for review" for one's own pending beer, and the strength.
  Under the results, and as the main action when nothing matches, "Add “…” as a
  new beer".
- **A chosen beer** is its colour field with Change beer, then the bottle fields,
  with Add in a bar at the foot, "Adding…" while it waits. The title becomes "Add
  bottles". What was already entered for the bottles stays when the beer is
  changed, so picking the wrong one costs one press. A beer's page and a cellar entry open the sheet here, filled in.
- **Signed out,** the sheet asks to sign in before anything else, showing the beer
  when it came from one, and shows the form after the sign-in.
- **After the add** the sheet closes to where it was opened from and a notice says
  "Added N bottles of …", for five seconds, announced once: above the tab bar,
  or inside the sheet returned to, as a beer's page. It offers no link.
- **The cellar's header** has a "+ Add beer" button beside the title; the empty
  cellar keeps its own.
- **A beer's page** has "Add bottles of …" in a bar at the foot
  ([task 08](../tasks/iteration-12/08-a-user-adds-bottles-of-a-beer-from-its-page.md)).
- **The tab bar's button** is named "Add a beer", except on a cellar entry, where
  it is named "Add bottles of …" and opens the form filled in. A beer's catalog
  page is a sheet that covers the tab bar, so the button cannot be pressed there:
  task 08's criterion that expects it on that page cannot be met as written, and
  the page's own button is the way. No task builds the cellar entry's part yet
  (SHOULD-150 in the [quality backlog](../tasks/quality-backlog.md)).
- **A new beer**, designed here and built by
  [task 26](../tasks/iteration-12/26-a-user-suggests-a-beer-the-catalog-lacks-while-adding-bottles-of-it.md):
  the search gives way, in the same sheet, to Back to search, a note that others
  see the beer after review, the name (the searched words filled in), a Brewery
  row opening a searchable page with "Add “…” as a new brewery", a Country row and
  an optional city for a new one, "… already has" with that brewery's beers to
  pick instead, a Style row opening a page of styles with their swatches, and the
  strength; then the bottle fields, and "Add beer and bottles" at the foot. A page
  opened from a row goes back with Back, Android's included.
- **A swipe that closes the sheet** loses what was entered
  (COULD-175); the tasks that mount the form decide.

It does not cover reading or writing anything: the form takes what it shows from
its owner, and what an add refused says is
[task 08](../tasks/iteration-12/08-a-user-adds-bottles-of-a-beer-from-its-page.md)'s.
No route mounts it until
[task 09](../tasks/iteration-12/09-a-user-finds-a-beer-to-add-from-the-add-action-or-the-cellar.md);
until then the Add sheet offers the catalog and says nothing of scanning.

## Agreed departures

- **Show more.** The native rounds listed every match. The built form shows what
  its owner has and a Show more button when there is more, as the brewery picker
  does ([`docs/design.md`](../design.md#mobile-catalog-search-and-filters)); the
  product owner tried it before signing off.
- **A new beer's fields are not built here.** The built form offers the way on,
  and the fields chosen in the rounds are
  [task 26](../tasks/iteration-12/26-a-user-suggests-a-beer-the-catalog-lacks-while-adding-bottles-of-it.md)'s.

## Sign-off

The product owner named A in the first native round on 2026-11-28, settled the
separate choices the same day and confirmed the combination built together in a
second round. The agent had checked the confirmed prototype on the Android
emulator.

On the same day they signed off the built form on the iOS Simulator, the Android
emulator and their iPhone in phone mode, on a release build. The built form was
put on the screens through a build that was not committed: it passed sample beers
in, signed in for real, added nothing, and put a button at the foot of a beer's
page. No route in the app mounts the form, and what ships until
[task 09](../tasks/iteration-12/09-a-user-finds-a-beer-to-add-from-the-add-action-or-the-cellar.md)
is the Add sheet offering the catalog; that sheet was not shown to the product
owner as such, only described.

They walked it with VoiceOver on the iPhone in Finnish and dark mode, the
settings their phone is in ([ADR-0075](../adr/0075-the-accessibility-bar-is-wcag-2-2-aa.md)),
signed it off and reported nothing from the walk.

The agent looked at the largest text size on the iOS Simulator in Finnish: the
cellar's header button and the form's rows with the long sample name. The chosen
beer's card at that size is held by a component test only.

Not done: TalkBack, which nobody has walked.
