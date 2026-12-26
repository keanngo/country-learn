# Country Learn

An interactive world map for learning to name every country from its place on the map.

## Language

**Country**:
One of the 197 places this project sets out to teach: the 193 UN members plus Vatican City, Palestine, Taiwan and Kosovo.
_Avoid_: Nation, state

**Territory**:
Land on the map that is not a **Country**, such as Hong Kong, Greenland or Antarctica. Drawn on the map, but not taught. The word makes no claim about political status.
_Avoid_: Other place, dependency

**Learned**:
A **Country** is learned when you can name it from its place on the map and find it from its name. It is marked Learnt after one right answer in a **Main quiz**, or three if it was Prioritise.
_Avoid_: Known, completed

**Neighbour**:
A **Country** that shares a land border with another. Countries separated by sea are not neighbours.
_Avoid_: Nearby country

**Quiz**:
One attempt at naming countries drawn from those that match the picked area and filters. It is a **Sudden-death quiz**, a **Country-by-country quiz**, a **Name-them-all quiz**, a **Find-on-map quiz** or a **True-or-false quiz**, picked in the Quiz type dropdown.
_Avoid_: Run, game, round, session

**Sudden-death quiz**:
The default **Quiz**. The camera jumps to one random country at a time, weighted by **Marks**, and the quiz goes on until one is named wrong or every matching country is named. Its **Score** is how many were named in a row, and the highest **Score** for each exact set of filters is kept as its **Best**.
_Avoid_: Streak quiz, endless quiz

**Main quiz**:
A **Sudden-death quiz** or a **Find-on-map quiz**, listed above the line in the Quiz type dropdown. Only these can change **Marks** when they end.
_Avoid_: Core quiz, primary quiz

**Best**:
The highest **Score** of a **Sudden-death quiz**, a **Name-them-all quiz**, a **Find-on-map quiz** or a **True-or-false quiz** for one exact set of filters, kept per quiz type. Only a fresh quiz can set one, not a **Retry incorrect**. Kept in the browser and exported by View learning with the **Quiz history**.
_Avoid_: High score, record

**Country-by-country quiz**:
A **Quiz** of a set number of random countries, five by default, numbered on the map and all submitted at once. Each typed answer shows in a box beside its number.
_Avoid_: Normal quiz, classic quiz

**Name-them-all quiz**:
A **Quiz** that asks for every matching country, shown in orange. Each guess is checked on Enter, in any order, and a correct one turns its country green.
_Avoid_: Free quiz, list quiz

**Find-on-map quiz**:
A **Quiz** that shows a country name and asks you to click that country on the map, one at a time, until a wrong click or every matching country is found. The camera stays still between countries. Its **Score** is how many were found in a row, and it has its own **Best**.
_Avoid_: Click quiz, locate quiz

**Tiny country ring**:
The orange ring round a **Country** still to answer in a **Find-on-map quiz** or a **Name-them-all quiz** when its largest piece of land is under 5 pixels on the whole-world view. Clicking the ring picks the country still to answer whose centre is closest, since a ring can cover a neighbour, such as Bahrain’s over Qatar. It goes away once the country is answered, or once you zoom in until its land is as big as the ring.
_Avoid_: Dot, pin, marker

**Shared link**:
A link to the app that carries a quiz type and its filters, not the questions. Opening it shows the main page with them picked, ready for Start quiz. The Share button copies it with "Try this out!" before a quiz, or with your **Score** after one. On a phone it opens the share menu. There is no Share button after a **Retry incorrect**.
_Avoid_: Challenge, invite

**Tutorial**:
A short walk through the real app: pick Oceania, change the quiz type to Find on map, play a practice **Find-on-map quiz** that asks only Australia, see its **Mark**, prioritise New Zealand, then open View learning, where South America is filled in as an example of a **Mastered** area. Only the highlighted thing can be clicked, and nothing in it is saved. It starts by itself on the plain address, with no **Shared link**, when the browser has no saved progress and it has not been finished or stopped before. The Tutorial button starts it any time outside a quiz, and a Stop tutorial button at the top right ends it.
_Avoid_: Tour, onboarding, how to

**True-or-false quiz**:
A **Quiz** that jumps to one country at a time and asks whether a name is its name, until a wrong answer or every matching country is answered. Half the names are real, and the rest are **False names**. Its **Score** is how many were right in a row, and it has its own **Best**.
_Avoid_: Yes-or-no quiz

**False name**:
The name of another **Country** shown in a **True-or-false quiz**. It comes from the same **Region** or the five closest countries, whatever the filters.
_Avoid_: Decoy, wrong name

**Retry incorrect**:
A **Quiz** of only the countries answered wrong in the quiz just finished, of the same type, started with the Retry incorrect button. Its **Quiz history** entry keeps the same filters and names the quiz it repeats in `retryIncorrectOfId`.
_Avoid_: Redo, review, missed quiz

**Score**:
The number of countries answered correctly in a **Quiz**.
_Avoid_: Points, streak

**Quiz history**:
Every finished **Quiz**, kept in the browser: when it ended, its type, the filters, and which countries were right and which were wrong. Counted by View learning, in total and for each quiz type, and exported by it with the **Marks** and **Notes**. A quiz that is quit is not kept.
_Avoid_: Scores, results log

**Mark**:
The colour of a **Country**: red for Prioritise, green for Learnt, and none for Normal. The end of a **Main quiz** changes marks, and its results card lets you turn each change off. Right-clicking a country prioritises it, and right-clicking it again undoes that. Once you right-click another country, only right answers move it up. Kept in the browser with its progress, which is the **Main quizzes** the country was right in since the mark last changed or its last miss, and the time either last changed. Shown on the map outside a **Quiz**, and used to weight which countries a **Country-by-country quiz** picks.
_Avoid_: Preference, flag, tag

**Note**:
Your own text pinned to a spot on the map, shown as a blue circle with an exclamation mark, to help you remember a **Country**. Added with Add note, kept in the browser and exported by View learning with the **Marks** and **Quiz history**.
_Avoid_: Comment, annotation, pin

**Labels**:
Country names drawn on the map, on by default and turned off with Show labels in Display options. Only countries that match the filters get one.
_Avoid_: Countries view, learn mode, continent screen

**Language**:
English or Simplified Chinese (中文), picked from the language dropdown at the top right and kept in the browser. It changes the interface and every country, capital, continent and region name. **Quiz history** and **Marks** always store English names, and a **Quiz** accepts answers in either language.
_Avoid_: Locale, translation mode

**Area progress card**:
The card for the world or one continent on the main page, with its name and a bar and count of **Learnt** countries, or a star and the word Mastered once the area is **Mastered**. Clicking it picks that area for the **Quiz** and zooms to it. World sits at the bottom left. The continents sit on the map, the picked one in orange, and fade out as you zoom in. Show continent progress in Display options hides them.
_Avoid_: Area label, continent bubble, badge

**Mastered**:
A continent, or the world, is mastered while it meets all three criteria: every one of its countries is **Learnt**, you got them all right in one **Sudden-death quiz**, and you got them all right in one **Find-on-map quiz**. The quizzes can be on any days, count only for the area picked for them, and a **Retry incorrect** never counts. The two quizzes are kept in the **Quiz history**, but a country that stops being **Learnt** takes the area out of Mastered until it is **Learnt** again.
_Avoid_: Completed, finished, perfect

**Mastery table**:
The table in View learning with the three criteria for **Mastered**: the number of **Learnt** countries, and the most you got right in one **Sudden-death quiz** and in one **Find-on-map quiz** for the world and each continent, such as 9/54. Its Mastery column counts the criteria met, such as 2/3, and shows a star once the area is **Mastered**. Attempts counts the finished quizzes of those two quiz types with that area picked, leaving out any with extra filters and every **Retry incorrect**.
_Avoid_: Progress table, bests table

**Continent box**:
The area the map pans to when a continent is picked: west, south, east and north edges, worked out by the build script.
_Avoid_: Continent bounds

**Region**:
One of the 22 UN M49 regions, such as Caribbean or Western Africa. Picked in the filters popup once a continent is picked. Each is listed under the continent most of its countries are in, so Western Asia, under Asia, also holds Cyprus.
_Avoid_: Subregion, zone

**Region box**:
The area the map pans to when a **Region** is picked: west, south, east and north edges, worked out by the build script like a **Continent box**.
_Avoid_: Region bounds

**Best-known**:
A **Country** among the top N by known rank, out of those that pass the other filters. N is set by the Best-known slider in steps of 5, all 197 by default. The rank comes from how prominently Natural Earth labels the country, then its population.
_Avoid_: Popular, famous, top country
