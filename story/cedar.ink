VAR response = ""
VAR ambition = ""
VAR wounded_tree = false
VAR heard_forest = false
VAR questioned = false
=== arrival ===
# speaker: GILGAMESH
# source: Direct quotation · Sophus Helle (2021), OB Yale 148–50; quoted in “Repeating the Unrepeatable,” p. 139.
# cinematic: fame
“If I die, I will only have made a name for myself:”
# speaker: GILGAMESH
# source: Supplied quotation excerpt · p. 23, Tablet II, Old Babylonian Y 142–144 (last two lines); edition and transcription not independently checked.
# cinematic: mortality
“All that we do is nothing but wind. And there you are – afraid of death!”
# speaker: NARRATOR
Gilgamesh wants fame from killing Humbaba and cutting the forest's cedars. Enkidu knows the guardian is dangerous, but agrees to go with him.
-> END
=== dream ===
# speaker: GILGAMESH
Those dreams frightened me. Are you sure we should keep going?
# speaker: ENKIDU
They mean we'll win. Keep going. I'll help you fight Humbaba.
-> END
=== warning ===
# speaker: HUMBABA
Enlil put me here to guard this forest. You have no right to cut down its trees.
# speaker: ENKIDU
Gilgamesh, don't run. We can fight him together. Shamash will help us.
-> END
=== winds ===
# speaker: NARRATOR
Shamash sends winds that pin Humbaba in place. Gilgamesh can attack while the guardian cannot move.
-> END
=== plea ===
# speaker: HUMBABA
# source: Supplied quotation · p. 49, Tablet V, lines 172–173; edition and transcription not independently checked.
# cinematic: mercy
“Gilgamesh, the dead man serves no lord, But the living slave works for his master.”
# speaker: HUMBABA
Spare me. I'll serve you and cut whatever timber you want.
# speaker: ENKIDU
Kill him now, before the gods stop us.
* [Listen to Humbaba's offer.]
    ~ response = "listened"
    # speaker: GILGAMESH
    He has surrendered. I'm not sure we need to kill him.
    # speaker: ENKIDU
    Don't let him persuade you. Finish this now.
    -> resolve
* [Follow Enkidu's advice.]
    ~ response = "friend"
    # speaker: GILGAMESH
    All right. Help me finish it.
    -> resolve
* [Think about the fame you came for.]
    ~ response = "fame"
    # speaker: GILGAMESH
    # source: Direct quotation · Sophus Helle (2021), OB Yale 148–50; quoted in “Repeating the Unrepeatable,” p. 139.
    “Gilgamesh battled the brutal Humbaba!”
    -> resolve
=== resolve ===
# speaker: NARRATOR
Gilgamesh follows Enkidu's advice. Together they kill Humbaba.
-> END
=== aftermath ===
# speaker: ENKIDU
# source: Direct quotation · Tablet V 303, George & al-Rawi (2014), modified by Helle, “The Chronotope of the Threshold” (2021), p. 195; NOT Helle's book wording.
“[My friend], we have reduced the forest [to] a wasteland,”
# speaker: NARRATOR
The friends cut down cedars. Enkidu chooses a great tree for a door to Enlil's temple.
-> END
=== door ===
# speaker: ENKIDU
This cedar will make a door for Enlil's temple in Nippur.
# speaker: NARRATOR
They leave with the timber and Humbaba's head. Their victory will bring consequences later.
-> END
