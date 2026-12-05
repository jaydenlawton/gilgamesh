VAR response = ""
=== arrival ===
# speaker: ENKIDU
I know these paths. Before Uruk, I knew the forest by its sounds.
# speaker: GILGAMESH
And beyond it, a deed that men will remember.
# speaker: ENKIDU
Then listen before you leave your name here.
-> END
=== bridge ===
# speaker: ENKIDU
The old crossing has fallen. Let me hold the cedar beam while you cross.
# speaker: GILGAMESH
Neither of us could make this journey alone.
# speaker: ENKIDU
Remember that when fear makes one of us forget.
-> END
=== warning ===
# speaker: ENKIDU
Humbaba guards this place. Watch the earth: it warns you before he strikes.
# speaker: GILGAMESH
Stay near me.
# speaker: ENKIDU
Always. Jump the shockwave. Strike only when his strength is spent.
-> END
=== plea ===
# speaker: HUMBABA
You have broken through my terror. Must you also take my life?
I could serve you. The cedars could be yours.
* [Listen to his plea.]
    ~ response = "listened"
    # speaker: GILGAMESH
    A voice answers where I expected only a monster.
    # speaker: ENKIDU
    Do not let his words undo what we have risked. Finish this before the gods intervene.
    -> resolve
* [Look to Enkidu.]
    ~ response = "friend"
    # speaker: GILGAMESH
    You brought me through my fear. What do you ask of me now?
    # speaker: ENKIDU
    Finish this. Let no guardian stand between us and the deed we came to do.
    -> resolve
* [Think of the name you came to win.]
    ~ response = "fame"
    # speaker: GILGAMESH
    I crossed this distance so my name would endure.
    # speaker: HUMBABA
    And what will that name remember of me?
    -> resolve
=== resolve ===
# speaker: NARRATOR
The story gives them victory. It does not make victory innocent.
# speaker: NARRATOR
In this adaptation, your response changes the reflection, not Humbaba's fate.
-> END
=== aftermath ===
# speaker: NARRATOR
Humbaba is dead. The forest is quiet now in a different way.
# speaker: ENKIDU
We have done what we came to do.
# speaker: GILGAMESH
Then why does the silence feel so large?
-> END
