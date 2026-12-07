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
# speaker: ENKIDU
You speak of dying as if the song could stand up and take your place beside me.
* [A name can outlast a body.]
    ~ ambition = "name"
    # speaker: GILGAMESH
    Uruk's walls will stand when my hands are dust. Why should a deed not do the same?
    # speaker: ENKIDU
    A wall shelters the living. Who will this deed shelter?
    -> arrival_end
* [I am afraid of being forgotten.]
    ~ ambition = "fear"
    # speaker: GILGAMESH
    In the city everyone knows me. Beyond its walls I am another man who can die.
    # speaker: ENKIDU
    Then say you are afraid. I can walk beside a frightened man. I cannot walk beside a name.
    -> arrival_end
=== arrival_end ===
# speaker: GILGAMESH
Come with me, then. If my courage fails, lend me yours.
# speaker: ENKIDU
And when mine fails, remember that I asked the same of you.
-> END
=== bridge ===
# speaker: ENKIDU
This cedar is still rooted. Cut it with X and it will fall across the ravine. Or ask me to brace the old stepping beams while you jump them.
* [Brace the beams. We will leave the tree standing.]
    ~ wounded_tree = false
    # speaker: ENKIDU
    They will not form a road. Keep moving between them; I will hold what I can.
    # speaker: GILGAMESH
    Then our strength can carry us without taking everything in our way.
    -> END
* [We need a road. I will cut the cedar.]
    ~ wounded_tree = true
    # speaker: ENKIDU
    An easier crossing. But it was living before we needed it.
    # speaker: GILGAMESH
    We use cedar for doors in Uruk. Must every useful thing become an accusation?
    # speaker: ENKIDU
    No. Only remember there was a choice. Strike the marked trunk with X.
    -> END
=== forest ===
~ heard_forest = true
# speaker: ENKIDU
Listen. Birds above us; insects below. You called this Humbaba's hiding place. It is also their home.
{wounded_tree:
    # speaker: GILGAMESH
    At the crossing the branches shook when the tree fell. I thought only of reaching the other bank.
- else:
    # speaker: GILGAMESH
    The crossing was harder without the fallen trunk. Yet the tree is still there behind us.
}
* [Does the guardian protect all this?]
    # speaker: ENKIDU
    Enlil appointed him here. Terror is one part of his work. Keeping men like us outside is another.
    # speaker: GILGAMESH
    Then he may call our courage an invasion.
    -> END
* [The city needs timber too.]
    # speaker: ENKIDU
    I know. Bread, clothing, friendship: the city gave me much. That does not mean the forest had nothing to lose.
    # speaker: GILGAMESH
    We speak as though everything must belong to one world or the other. You have lived in both.
    -> END
=== dream ===
# speaker: GILGAMESH
On the road I woke afraid. You found victory in every frightening dream. Were the signs truly favorable—or did you need me to believe they were?
* [Ask Enkidu to challenge you, not only reassure you.]
    ~ questioned = true
    # speaker: ENKIDU
    I wanted you to stand again. Perhaps that made every sign look like a reason to go forward.
    # speaker: GILGAMESH
    If I can mistake fear for weakness, I can mistake encouragement for proof.
    # speaker: ENKIDU
    Then we must keep speaking, even when the words slow us down.
    -> END
* [Tell him his confidence kept you moving.]
    # speaker: GILGAMESH
    Without your words I might have turned back. I needed them more than the axe.
    # speaker: ENKIDU
    I will not abandon you. But remember: needing an answer does not make it true.
    -> END
=== warning ===
# speaker: HUMBABA
You arrive with axes and call yourselves brave. Enlil set me here. Who set you above him?
# speaker: GILGAMESH
Shamash has watched our journey.
# speaker: HUMBABA
The sun shines on your city. Does that make every road yours?
# speaker: ENKIDU
Watch his arms. Jump the roots when he strikes. Later he will strike twice and bring branches down on us. Move away from the golden mark before they fall.
# speaker: ENKIDU
When he is spent, return to my light and press E. We will call to Shamash together. His winds can hold Humbaba; our axes alone cannot.
-> END
=== winds ===
# speaker: GILGAMESH
The winds hold him. Shamash has answered us!
# speaker: ENKIDU
Yes. One god has helped us overcome the guardian of another.
* [Then victory does not settle who is right.]
    # speaker: GILGAMESH
    His help tells us what we can do. It does not silence Enlil.
    -> END
* [We must use the opening while we have it.]
    # speaker: ENKIDU
    Then strike. But do not call our success the agreement of every god.
    -> END
=== plea ===
# speaker: HUMBABA
# source: Supplied quotation · p. 49, Tablet V, lines 172–173; edition and transcription not independently checked.
# cinematic: mercy
“Gilgamesh, the dead man serves no lord, But the living slave works for his master.”
# speaker: HUMBABA
I can no longer stand against you. Let me live, and I will serve you. Take the timber you came for.
# speaker: GILGAMESH
You would give us the cedars?
# speaker: HUMBABA
You came to prove you could defeat me. You have. What more does my death prove?
{questioned:
    # speaker: GILGAMESH
    Enkidu, I asked you to challenge me when courage became certainty. Speak now.
}
# speaker: ENKIDU
Kill him before the gods can intervene. We have come too far to leave this danger behind us.
* [Hear Humbaba as a defeated opponent.]
    ~ response = "listened"
    # speaker: GILGAMESH
    A moment ago I feared his strength. Now he is helpless. We are no longer answering the same question.
    # speaker: ENKIDU
    I know what his strength was. Mercy could leave it waiting for us.
    # speaker: HUMBABA
    If nothing I offer could change your answer, why ask me to yield?
    -> resolve
* [Trust Enkidu's warning.]
    ~ response = "friend"
    # speaker: GILGAMESH
    You steadied me when fear emptied my hands. I will not turn from you now.
    # speaker: HUMBABA
    And if your friend urges you toward a wrong, must friendship carry you all the way?
    # speaker: ENKIDU
    I ask him to live. You ask him to trust the enemy who would have killed him.
    -> resolve
* [Return to the fame you promised yourself.]
    ~ response = "fame"
    # speaker: GILGAMESH
    # source: Direct quotation · Sophus Helle (2021), OB Yale 148–50; quoted in “Repeating the Unrepeatable,” p. 139.
    “Gilgamesh battled the brutal Humbaba!”
    # speaker: HUMBABA
    You already hear the story. Is there room in it for the words I am speaking?
    # speaker: ENKIDU
    There will be no story if we wait until Enlil takes the choice from us.
    -> resolve
=== resolve ===
# speaker: NARRATOR
The epic's outcome is fixed here: they kill Humbaba. Your answers shape their conversation, not an alternate rescue. The scene now follows that killing.
-> END
=== aftermath ===
# speaker: ENKIDU
# source: Direct quotation · Tablet V 303, George & al-Rawi (2014), modified by Helle, “The Chronotope of the Threshold” (2021), p. 195; NOT Helle's book wording.
“[My friend], we have reduced the forest [to] a wasteland,”
# speaker: GILGAMESH
The trees are still tall beyond the clearing.
# speaker: ENKIDU
And here? Look at what our hands have left.
-> END
=== door ===
# speaker: ENKIDU
This cedar will make a great door for Enlil's sanctuary. An offering worthy of a god.
* [Can a gift repair what we have done?]
    # speaker: GILGAMESH
    We killed his guardian. Will he see a gift—or the timber from the place we broke?
    # speaker: ENKIDU
    I do not know. I know how to shape the wood. I do not know how to shape his answer.
    -> final_words
* [The door will preserve our achievement.]
    # speaker: ENKIDU
    Perhaps it will outlast both of us.
    # speaker: GILGAMESH
    That was what I wanted when we left Uruk. It sounds different beside you now.
    -> final_words
=== final_words ===
{wounded_tree:
    # speaker: ENKIDU
    First a tree for a crossing. Now a door from a defeated guardian's forest. Each useful thing has made the next taking easier.
- else:
    # speaker: ENKIDU
    At the ravine we found a way to leave a tree standing. I keep thinking of that choice.
}
{
- response == "friend":
    # speaker: GILGAMESH
    We did this together. I cannot give you the credit for my courage and leave you alone with the blame.
- response == "fame":
    # speaker: GILGAMESH
    If they remember my name, let them also remember what we found here—not only what we took.
- else:
    # speaker: GILGAMESH
    I heard him ask to live. Remembering his words will not bring him back.
}
# speaker: ENKIDU
Come. We still have to carry this home.
-> END
