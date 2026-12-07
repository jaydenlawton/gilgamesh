VAR city_listened = false
VAR shared_bread = false
VAR answered_grief = false
=== e0_intro ===
# speaker: CITIZEN
# source: Supplied quotation · p. 5, Tablet I, lines 67–70; transcription/edition not independently checked.
# cinematic: power
“He darkened the youth of Uruk with despair, Gilgamesh let no son go home to his father.”
# speaker: GILGAMESH
I built these walls. Why does no one look up when I pass?
# speaker: WORKER
Because the walls do not call our sons away at night. You do.
* [Order the worker to look at you.]
    # speaker: WORKER
    I can raise my eyes because you command it. That is not the same as trusting you.
    # speaker: GILGAMESH
    The gate beam has fallen. I can move it.
    -> e0_work
* [Ask what the city needs.]
    ~ city_listened = true
    # speaker: WORKER
    My son at home before dark. And this gate clear so the water carrier can enter.
    # speaker: GILGAMESH
    The beam is nothing to my arms. The first request asks something else of me.
    -> e0_work
=== e0_work ===
# speaker: WORKER
Stand beside the fallen beam and hold X to lift it. The people will use the opening; they will not carry you through it.
-> END
=== e0_mid ===
# speaker: CITIZEN
# source: Supplied quotation · p. 6, Tablet I, lines 88–89; transcription/edition not independently checked.
# cinematic: shepherd
“King Gilgamesh, leader of many, Meant to be their shepherd and protector.”
# speaker: GILGAMESH
You speak that title as though I have not earned it.
# speaker: CITIZEN
A shepherd's flock should not scatter at his approach. Reach the upper storehouse and bring water down to the workers. Leave their children free to go home.
-> END
=== e0_end ===
# speaker: WORKER
{city_listened:You asked before you acted. Remember how strange that felt.|The gate is open. But your order still frightened me. One kindness does not erase a habit.}
# speaker: GILGAMESH
I thought responsibility meant doing what no one else could do.
# speaker: WORKER
It also means hearing what only someone else can tell you.
# speaker: CITIZENS
# source: Supplied quotation · p. 6, Tablet I, lines 97–98; transcription/edition not independently checked.
# cinematic: equal
“Let him be a match for the storm of his heart, Let them rival each other and leave Uruk at peace.”
-> END
=== e1_intro ===
# speaker: SHAMHAT
You followed the animals without asking where you belonged. Now they turn when they catch your scent.
# speaker: ENKIDU
I know their paths. My feet remember the ground.
# speaker: SHAMHAT
Knowing a way does not mean it will always take you home. Come to the camp. Bread and a place beside the fire are waiting.
-> END
=== e1_mid ===
# speaker: ENKIDU
The bread has passed through so many hands before it reaches mine.
* [Accept the bread and share the work of the camp.]
    ~ shared_bread = true
    # speaker: SHAMHAT
    Someone sowed it; someone ground it; someone kept the fire. You cannot live here without owing others something.
    # speaker: ENKIDU
    Then give me something to carry too.
    -> e1_cross
* [Ask what accepting it will cost.]
    # speaker: SHAMHAT
    It will not give the herd back to you. Human food makes a different kind of company possible.
    # speaker: ENKIDU
    A gift can be a beginning and a farewell at once.
    -> e1_cross
=== e1_cross ===
# speaker: SHAMHAT
Carry the grain across the narrow ledges to the shepherd. You move more slowly with the sack. Jump carefully; a fall returns you to camp.
-> END
=== e1_end ===
# speaker: SHEPHERD
Stay beside our fire. At night we keep watch for one another.
# speaker: ENKIDU
The beasts once kept me company. Now you ask me to keep them away.
# speaker: SHEPHERD
Does that make this shelter worthless?
# speaker: ENKIDU
No. It makes it a choice with a cost. Tell me about the king whose people cannot rest.
-> END
=== e2_intro ===
# speaker: GILGAMESH
# source: Supplied quotation · p. 12, Tablet I, first dream, approximately lines 255–260; exact line not supplied.
# cinematic: dream
“And you declared it my equal!”
# speaker: NARRATOR
Gilgamesh remembers the weight from his dream: something he could not simply lift and command. His remembered words return at a doorway.
# speaker: NARRATOR
# source: Supplied quotation excerpt · p. 19, Tablet II, lines 215–216; second line only, narrator's description of Enkidu. Transcription unverified.
“And would not let Gilgamesh into the wedding house.”
# speaker: ENKIDU
I am standing here because your strength has made everyone else step aside.
# speaker: GILGAMESH
Then you will feel it.
# speaker: NARRATOR
Jump Enkidu's rush. When he stops, approach and press X to meet his strength. Three matched exchanges; neither man is killed.
-> END
=== e2_mid ===
# speaker: NARRATOR
# source: Supplied quotation · p. 19, Tablet II, lines 219–220; transcription/edition not independently checked.
# cinematic: struggle
“They took hold of each other, butting like bulls: the door broke, the walls shook.”
# speaker: ENKIDU
You keep trying to move me as if I were another stone in your wall.
* [Try to overpower him again.]
    # speaker: ENKIDU
    Even if you move me, what have you answered? There are people behind this door.
    # speaker: GILGAMESH
    I can hear them now that I have stopped shouting.
    -> e2_end
* [Lower your hands.]
    # speaker: GILGAMESH
    No one has stood close enough to tell me no.
    # speaker: ENKIDU
    Then let that be something a friend can do.
    -> e2_end
=== e2_end ===
# speaker: GILGAMESH
# source: Supplied quotation · p. 19, Schøyen manuscript passage beginning at line 1; transcription/edition not independently checked.
# cinematic: friendship
“I have a friend and advisor, Just as I saw in my dreams!”
# speaker: ENKIDU
An advisor, then. Remember the second word when you like the first too much.
-> END
=== e4_intro ===
# speaker: ISHTAR
You rejected me before the city. Now the sky answers.
# speaker: ENKIDU
The Bull's feet open the ground. Get clear when it lowers its horns. Jump its charge; after it passes, come back to me and press E. I will hold it long enough for your strike.
# speaker: GILGAMESH
We can do this together.
# speaker: ENKIDU
Yes. That tells us how to fight. It tells us less about what comes after.
-> END
=== e4_end ===
# speaker: ENKIDU
# source: Supplied quotation · p. 59, Tablet VI, lines 156–157; addressed to Ishtar. Transcription/edition not independently checked.
# cinematic: defiance
“I would do the same to you, if only I could catch you, and drape your arms in its guts!”
* [Join in the boast.]
    # speaker: GILGAMESH
    The city will sing of us again.
    # speaker: NARRATOR
    The singing fills the square. It does not reach the place where the gods deliberate.
    -> e4_verdict
* [Ask whether victory makes the threat wise.]
    # speaker: GILGAMESH
    We have overcome what she sent. Have we overcome her power to answer?
    # speaker: ENKIDU
    A moment ago I felt that nothing could touch us.
    -> e4_verdict
=== e4_verdict ===
# speaker: NARRATOR
A victory has ended. Its consequences have only begun.
-> END
=== e5_intro ===
# speaker: NARRATOR
# source: Supplied quotation excerpt · p. 61, Tablet VII, opening Hittite prose version; opening clause only.
# cinematic: decree
“Enkidu will die”
# speaker: ENKIDU
In the dream they spoke as though I was not there. You and I fought side by side. Why is the sentence mine?
# speaker: GILGAMESH
I will bring water. I will find something I can do.
# speaker: ENKIDU
Then bring water. Do not promise that it can answer a god.
-> END
=== e5_water ===
# speaker: ENKIDU
I can swallow a little. Stay until I have finished.
# speaker: GILGAMESH
I could break the cup in one hand. I cannot make you well with both.
# speaker: ENKIDU
You do not have to break anything to be here. Bring the blanket from the chest.
-> END
=== e5_blanket ===
# speaker: ENKIDU
I cursed the door we made for Enlil. I thought a gift that fine ought to stand between us and harm.
* [Tell him the gift should have protected him.]
    # speaker: GILGAMESH
    We carried that timber so far.
    # speaker: ENKIDU
    Perhaps we mistook the labor for a promise.
    -> e5_sit
* [Ask what he wants now.]
    # speaker: ENKIDU
    Not another deed. Sit where I can see you.
    -> e5_sit
=== e5_sit ===
# speaker: NARRATOR
Return to the bedside and press E. Care changes how the friends spend this time; it cannot change the epic's death.
-> END
=== e5_end ===
# speaker: GILGAMESH
Enkidu? The room is still. Say something that I can answer.
# speaker: NARRATOR
The strong hands remain. The person they were reaching for does not answer.
-> END
=== e6_intro ===
# speaker: GILGAMESH
# source: Supplied quotation · p. 72, Tablet VIII, lines 46–49; transcription/edition not independently checked.
# cinematic: grief
“Ax at my side, strength of my arm, Sword in my belt, shield in my hand! My festival dress, my belt of joy! An evil wind rose and robbed me of you.”
# speaker: GILGAMESH
At every crossing I turn to ask you where to put my foot. The question leaves my mouth before I remember.
# speaker: NARRATOR
Cross the broken path alone. Gusts push against you; sheltered stones mark places to rest.
-> END
=== e6_mid ===
# speaker: GILGAMESH
# source: Supplied quotation · p. 80, Tablet IX, lines 3–5; supplied capitalization retained; transcription/edition unverified.
# cinematic: mortality
“I too will die, Am I not like Enkidu? Grief has stepped into my heart. Afraid of death, I wander through the wild”
* [Speak Enkidu's name before moving on.]
    ~ answered_grief = true
    # speaker: GILGAMESH
    I set out because I lost you. Now every shadow seems to be coming for me. I do not want my fear to erase the person I mourn.
    -> END
* [Keep walking before the fear catches up.]
    # speaker: GILGAMESH
    If I stop, I hear the silence again. There must be someone who escaped this end.
    # speaker: NARRATOR
    The footsteps grow quicker. They still belong to a mortal man.
    -> END
=== e6_end ===
# speaker: GILGAMESH
Utnapishtim survived the flood. They say he lives beyond the reach of death. I will find the road to him.
# speaker: NARRATOR
{answered_grief:Enkidu's name travels with him.|His fear gives the journey a direction. It does not make its promise true.}
-> END
=== e7_intro ===
# speaker: SCORPION GUARDIAN
This is the road the sun takes. A human body does not make that journey as the sun does.
# speaker: GILGAMESH
My friend died. I need to find Utnapishtim.
# speaker: SCORPION GUARDIAN
I can open a passage. I cannot make you the kind of being that passes through it without fear.
# speaker: NARRATOR
Cross the dark ledges. Watch your footing near the light; falling returns you to the tunnel entrance.
-> END
=== e7_mid ===
# speaker: SIDURI
Your clothes are worn and your face is hollow. What have you left behind to reach this shore?
# speaker: GILGAMESH
A friend. A city. Every place that reminds me I can die.
* [Ask for another road forward.]
    # speaker: SIDURI
    Ur-shanabi knows these waters. Ask him what the crossing requires before you break what you do not understand.
    -> e7_boat
* [Ask whether returning would be surrender.]
    # speaker: SIDURI
    You speak as if a life spent among others were only a delay before your real work. Who taught you to count it that way?
    -> e7_boat
=== e7_boat ===
# speaker: UR-SHANABI
We cross without touching the water. Stand at the landing and press E when the rowing marker is green. Five careful strokes carry us across. A mistimed stroke sends this adapted trial back to shore.
-> END
=== e7_end ===
# speaker: UR-SHANABI
You reached the other shore because you accepted help and limits. Does that make them easier to hear?
# speaker: GILGAMESH
I still want the answer I came for. But I can no longer say I came here by my own strength alone.
-> END
=== e8_intro ===
# speaker: UTNAPISHTIM
Before you ask how I escaped death, hear what survival cost. A warning came; a boat was built. The flood did not sort the deserving from the undeserving.
# speaker: GILGAMESH
Then being alive was not proof that you were better than those who died.
# speaker: UTNAPISHTIM
No. Gather the four provisions and bring them to the ark before the water rises. This is a compressed enactment of my account, not a test the dead failed.
-> END
=== e8_mid ===
# speaker: UTNAPISHTIM
The water covered the world I knew. A boat can preserve life without preserving its home.
# speaker: GILGAMESH
And afterward the gods gave you life without death. Show me what work can earn that gift.
# speaker: UTNAPISHTIM
# source: Supplied quotation excerpt · p. 98, Tablet X, lines 297–300, middle two lines; suspect transcriptions omitted.
# cinematic: toil
“You have exhausted yourself with ceaseless toil, You have filled your sinews with pain”
# speaker: UTNAPISHTIM
If you would overcome death, first stay awake. Sit on the marked mat. Press E to resist drowsiness. This scene follows the epic: effort cannot make this particular trial winnable.
-> END
=== e8_end ===
# speaker: NARRATOR
# source: Supplied quotation excerpt · p. 107, Tablet XI, lines 210–211; second line only, misspelled name omitted.
# cinematic: sleep
“Sleep blew over him like a fog.”
# speaker: GILGAMESH
I had only closed my eyes.
# speaker: UTNAPISHTIM
Look at the bread laid beside you, one loaf for each day. Your certainty cannot make those days disappear.
# speaker: GILGAMESH
I crossed the dark mountain. I crossed the waters. I could not cross the space between waking and sleep.
-> END
=== e9_intro ===
# speaker: UR-SHANABI
There is a plant below the water. It can restore youth. That is not the same as making a person unable to die.
* [Bring it back to share with Uruk.]
    # speaker: GILGAMESH
    I will try it first with an old man of the city. Let this journey bring something home to someone besides me.
    -> e9_dive
* [Hold onto it as one more chance.]
    # speaker: GILGAMESH
    After all this road, I cannot return empty-handed.
    # speaker: UR-SHANABI
    Do not let needing it change what it is.
    -> e9_dive
=== e9_dive ===
# speaker: UR-SHANABI
Dive from the jetty. Arrows or A/D move; Up/Space rises and Down/S descends. Reach the plant, then the far bank before your breath runs out. A failed dive returns you here.
-> END
=== e9_mid ===
# speaker: GILGAMESH
Set the plant down while I bathe. For a moment I want nothing but cool water.
# speaker: NARRATOR
Press E at the pool. The serpent's taking follows the epic; this is not a hidden reaction test.
-> END
=== e9_loss ===
# speaker: GILGAMESH
# source: Supplied quotation excerpt · p. 111, Tablet XI, lines 311–313; first and last lines, with omission marked; transcription unverified.
# cinematic: loss
“Ur-shanabi, I have worn out my arms – and for whom? […] I got my reward, but not for myself”
# speaker: UR-SHANABI
The serpent shed its skin. You are still the man who must walk home.
# speaker: GILGAMESH
Then walk with me. There is something I want to show you.
-> END
=== e9_end ===
# speaker: GILGAMESH
# source: Supplied quotation excerpt · p. 112, Tablet XI, lines 323–326; last three lines, supplied dash spacing retained; first line requires transcription check.
# cinematic: walls
“Survey the foundation, study the brickwork. There– is it not made of oven-baked bricks? Did the Seven Sages not lay its cornerstone?”
# speaker: UR-SHANABI
You speak of foundations others laid before you.
# speaker: GILGAMESH
And bricks others fired. I once spoke as if the whole city were the work of my hands.
# speaker: NARRATOR
The wall is the one from the beginning. The man inviting another person to walk along it has changed. He has not become immortal.
-> END
