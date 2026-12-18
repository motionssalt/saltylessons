# Storyboard: Your vs You're (1920×1080 Long)

| Scene | Goal & Lines | Visual & Motion Design | Camera & Transition | Sound |
| --- | --- | --- | --- | --- |
| **1. Text trap** | Hook: `"Your late"` sounds right, reads wrong | `StoryPerson` (`oops`, `"Sounds same, means wrong!"`), `"Your late!"` drops in rose + `cross`, `"You're late."` pops in teal (`carryId: youre-fix`). | `zoomThrough` → `pushIn` | `pop`, `wrong`, `hit` |
| **2. Apostrophe** | Show `YOU ARE` -> `you're` | Animated `swap` tiles `YOU ARE LATE` + carried `"You're late."` settling cleanly below. | `wipe` → `pan` | `whoosh`, `write` |
| **3. Ownership** | Contrast `your` pointing to noun (`Your bus`) | `diagram` `YOUR BUS IS LATE`, layered `StoryCar` `"Whose bus? YOUR bus"`, mistake slam `"You are bus? Nope!"`. | `slideLeft` → `followActive` | `whoosh`, `wrong` |
| **4. Both together** | Handle `"You're missing your bus."` | Handwritten sentence + gold `underline` under `You're` + `recap` expansion `"YOU ARE missing YOUR bus."`. | `slideLeft` → `pushIn` | `write`, `correct` |
| **5. Beat the timer** | 3s practice (`I think ___ right.`) | `StoryPerson` (`think`), gold gap prompt, 3s `countdown`, reveal `"I think you're right!"` with `correct`. | `wipe` → `followActive` | `write`, `correct` |
| **6. One question** | Lock in the swap test forever | `recap` `"Can I say YOU ARE here?"`, `StoryPerson` (`aha`, `"Solved!"`), rule `"Yes = you're | No = your"`. | `zoomThrough` → `pullBack` | `correct`, `pop` |
