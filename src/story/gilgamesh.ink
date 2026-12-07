// Gilgamesh: a game in seven episodes
// All dialogue for the game lives here. Each knot is one conversation the game triggers.
// Line format:  Speaker: text
// Choices use + (sticky) so a conversation can be repeated, e.g. on replay.
// Quotes from the epic are tagged #quote and #ref:<page - tablet - lines>, written like our reading notes.
// " / " inside a quote marks a line break in the verse.

VAR youths_sent_home = 0
VAR spared_humbaba = false
VAR said_yes_to_ishtar = false

// ---------------------------------------------------------------
// EPISODE 1 - THE KING OF URUK (Tablet I)
// ---------------------------------------------------------------

=== ep1_start ===
Narrator: Uruk. The city has a king who is two-thirds god and one-third man.
Narrator: He is building a wall around the city, and he has decided the young men of Uruk will build it.
Gilgamesh: The wall must be finished. Find me three strong young men.
-> END

=== ep1_youth ===
Young man: My king... I've been carrying bricks since before sunrise. My father is waiting for me at home.
+ [Come with me. The wall isn't finished.]
    Gilgamesh: You can rest when the wall is done.
    Young man: ...Yes, my king.
    -> END
+ [Go home to your father.]
    ~ youths_sent_home = youths_sent_home + 1
    Gilgamesh: Go. I'll find someone else.
    Young man: Thank you! Thank you, my king.
    Narrator: He runs home. Somewhere else in the city, another son will have to take his place.
    -> END

=== ep1_mother ===
Mother: You took my son yesterday, and the day before. He comes home with his hands torn open.
Mother: We're not your soldiers. We're your people.
+ [I'm the king. The city needs a wall.]
    Gilgamesh: Without a wall there is no city.
    Mother: Without our children there's no city either.
+ [Say nothing.]
    Narrator: Gilgamesh walks past her.
- -> END

=== ep1_elder ===
Old man: When I was young, a king would sit with us at the gate and listen.
Old man: This one doesn't listen to anybody. Who on earth could stand up to him?
-> END

=== ep1_not_enough ===
Gilgamesh: Not enough hands. I need three young men to raise the wall.
-> END

=== ep1_wall ===
Narrator: The young men haul mud-brick until their hands bleed. The wall climbs higher.
The Epic: He darkened the youth of Uruk with despair, / Gilgamesh let no son go home to his father. / Day and night, he stormed around in fury, / King Gilgamesh, leader of the many. #quote #ref:Page 5 - Tablet I, lines 67-70
{youths_sent_home > 0:
    Narrator: You let a son go home. But the work didn't stop, so another son took his place. One kind act doesn't change how a king rules.
}
-> END

=== ep1_prayer ===
Narrator: That night, the people of Uruk climb onto their roofs and cry out to the gods.
Mother: Great gods, hear us! He takes our sons. He takes our daughters. Nobody can stand against him!
Narrator: In heaven, the god Anu listens.
The gods: King Gilgamesh, leader of many, / Meant to be their shepherd and protector. #quote #ref:Page 6 - Tablet I, lines 88-89
Anu: Aruru, you shaped this man. Shape another, someone as strong as he is.
Anu: Let him be a match for the storm of his heart, / Let them rival each other and leave Uruk at peace. #quote #ref:Page 6 - Tablet I, lines 97-98
Narrator: Aruru washes her hands, pinches off a piece of clay, and throws it into the wild.
-> END

// ---------------------------------------------------------------
// EPISODE 2 - AN EQUAL (Tablets I-II)
// ---------------------------------------------------------------

=== ep2_dream_start ===
Narrator: Gilgamesh is dreaming. In the dream, the stars come out over Uruk.
-> END

=== ep2_star_heavy ===
Gilgamesh: I can't lift it. I can't even move it.
-> END

=== ep2_people_gather ===
Narrator: The whole city gathers around the stone. People kiss it like a newborn child.
Narrator: Gilgamesh doesn't want to own it any more. He wants to hold it.
-> END

=== ep2_ninsun ===
Narrator: Gilgamesh wakes up and goes to his mother, the wise goddess Ninsun.
Gilgamesh: Mother, I had a dream. A rock fell from the sky. I tried to lift it, but it was too heavy for me.
Gilgamesh: All of Uruk crowded around it. I held it the way you hold someone you love. I carried it to you...
Gilgamesh: And you declared it my equal! #quote #ref:Page 12 - Tablet I, Gilgamesh's first dream, between lines 255-260
Ninsun: The rock is a person, my son. A strong companion is coming, someone who will save his friend.
Ninsun: You will love him, and he will never leave you.
-> END

=== ep2_wild_start ===
Narrator: Far away in the wild, a man made from clay wakes up.
Narrator: He doesn't know about cities or kings. He eats grass with the gazelles and drinks with them at the water hole.
Narrator: His name is Enkidu.
-> END

=== ep2_shamhat ===
Shamhat: So you're the wild man the trapper is so afraid of. You smash his traps and set the animals free.
Enkidu: ...
Shamhat: Sit with me. You've lived like an animal long enough.
Narrator: Shamhat stays with Enkidu for six days and seven nights.
Shamhat: Here, eat some bread. And this is beer. People drink it.
-> END

=== ep2_bread ===
Enkidu: ...It's good.
-> END

=== ep2_beer ===
Narrator: Enkidu drinks seven jugs of beer. He starts singing. He washes, oils his hair, and puts on clothes.
Enkidu: I feel like a man.
-> END

=== ep2_herd_runs ===
Enkidu: They run from me. They don't know me any more.
Shamhat: You've changed, Enkidu. You can think now. You understand things you didn't before.
Shamhat: There's a city called Uruk. Its king is so strong that nobody can stand up to him. He thinks he has no equal.
+ [Take me there. I'll show him he's wrong.]
    Enkidu: Take me to Uruk. I'll challenge him.
+ [Is he really that strong?]
    Shamhat: Stronger than you, maybe. You'll find out.
    Enkidu: Then take me to him.
- -> END

=== ep2_door_start ===
Narrator: Uruk, at night. There's a wedding, and the king expects to go into the bride's house first.
Narrator: Enkidu has heard about it. He's waiting at the door.
-> END

=== ep2_block ===
The Epic: Enkidu blocked the door with his foot / And would not let Gilgamesh into the wedding house. #quote #ref:Page 19 - Tablet II, lines 215-216
Gilgamesh: Who are you? Get out of my way.
Enkidu: No.
-> END

=== ep2_wrestle ===
The Epic: They took hold of each other, butting like bulls: / the door broke, the walls shook. #quote #ref:Page 19 - Tablet II, lines 219-220
-> END

=== ep2_friends ===
Narrator: Neither of them can win. Finally Gilgamesh stops and lets go.
Enkidu: Your mother made you strong. There's nobody else like you.
Gilgamesh: There is now. You're the rock from my dream.
Gilgamesh: I have a friend and advisor, / Just as I saw in my dreams! #quote #ref:Page 19 - Schoyen manuscript passage, beginning at line 1
Narrator: They hug each other, and they become friends.
-> END

// ---------------------------------------------------------------
// EPISODE 3 - THE CEDAR FOREST (Tablets II-V)
// ---------------------------------------------------------------

=== ep3_start ===
Gilgamesh: Humbaba guards the Cedar Forest. If we kill him, people will say our names forever.
Enkidu: I saw him when I lived in the wild. When he shouts it's like a flood. His breath burns. Nobody goes into that forest.
Gilgamesh: Then we'll be the first.
-> END

=== ep3_afraid ===
Narrator: A roar shakes the trees. Enkidu stops.
Enkidu: My arms are shaking. Gilgamesh, let's go back. We don't have to do this.
+ [We came here for fame.]
    Gilgamesh: If I die, at least they'll say I fought Humbaba.
+ [Are you afraid?]
    Enkidu: Yes.
- Gilgamesh: Only the gods live forever. The rest of us get a few years.
Gilgamesh: But the days of men are numbered, / All that we do is nothing but wind. / And there you are – afraid of death! #quote #ref:Page 23 - Tablet II, Old Babylonian version, Y 142-144
Enkidu: ...All right. We go on together.
-> END

=== ep3_boss_start ===
Humbaba: Who walks into my forest? Enkidu? I knew you when you were a little wild thing with no mother.
Humbaba: And you brought me this king. I'll feed him to the birds.
Narrator: The sun god Shamash is on Gilgamesh's side. Call on him and his winds will hold Humbaba down.
-> END

=== ep3_shamash ===
Gilgamesh: Shamash, help me!
Narrator: Thirteen winds rise up and pin Humbaba where he stands.
-> END

=== ep3_plea ===
Humbaba: Stop! Gilgamesh, let me live.
Humbaba: I'll be your servant. I'll cut down as many cedars as you want and guard the rest for you.
Humbaba: Gilgamesh, the dead man serves no lord, / But the living slave works for his master. #quote #ref:Page 49 - Tablet V, lines 172-173
+ [Spare him.]
    ~ spared_humbaba = true
    Gilgamesh: Maybe he's right, Enkidu. Maybe we should let him go.
    Enkidu: Don't listen to him! Kill him before the gods find out what we're doing.
    Narrator: Gilgamesh listens to his friend.
+ [Kill him.]
    Gilgamesh: You're not going to talk your way out of this.
- Humbaba: Enkidu, you knew me, and you told him to kill me. Then I curse you. May you not live to grow old.
Narrator: They kill Humbaba. Then they cut down the tallest cedar to make a great door for the gods' temple.
-> END

// ---------------------------------------------------------------
// EPISODE 4 - THE BULL OF HEAVEN (Tablets VI-VII)
// ---------------------------------------------------------------

=== ep4_ishtar ===
Narrator: Back in Uruk, Gilgamesh washes his hair and puts on his crown. The goddess Ishtar sees him.
Ishtar: Gilgamesh, marry me. Be my husband. I'll give you a chariot of gold and lapis, and kings will bow down to you.
+ [Accept.]
    ~ said_yes_to_ishtar = true
    Gilgamesh: A goddess wants to marry me?
    Narrator: Then he remembers the stories.
+ [Refuse.]
    Gilgamesh: No.
- Gilgamesh: What happened to the shepherd you loved? You turned him into a wolf. And the gardener? You turned him into a frog.
Gilgamesh: Every man you've loved ended up ruined. Why would it be different for me?
Ishtar: How dare you!
Narrator: Ishtar storms up to heaven, to her father Anu.
Ishtar: Father, give me the Bull of Heaven. If you don't, I'll break open the underworld and let the dead come up and eat the living.
-> END

=== ep4_bull_arrives ===
Narrator: The Bull of Heaven comes down on Uruk. When it snorts, the ground cracks open.
Enkidu: I'll grab its tail. You strike!
-> END

=== ep4_after ===
Narrator: Ishtar climbs onto the wall of Uruk and screams a curse at Gilgamesh.
Narrator: Enkidu tears a leg off the Bull and throws it at her.
Enkidu: I would do the same to you, if only I could catch you, / and drape your arms in its guts! #quote #ref:Page 59 - Tablet VI, lines 156-157
Narrator: The city celebrates. Gilgamesh and Enkidu ride through the streets and everyone cheers.
-> END

=== ep4_council ===
Narrator: That night, the gods meet. Humbaba is dead, and now the Bull of Heaven too. Somebody has to pay.
The gods: Enkidu will die, but Gilgamesh will not die. #quote #ref:Page 61 - Tablet VII, opening Hittite prose version
-> END

=== ep4_dream ===
Enkidu: Gilgamesh... I had a dream. The gods were arguing about us.
Enkidu: I don't feel well.
-> END

// ---------------------------------------------------------------
// EPISODE 5 - GRIEF AND THE JOURNEY (Tablets VII-X)
// ---------------------------------------------------------------

=== ep5_sick_start ===
Narrator: Enkidu is sick. He gets weaker every day.
-> END

=== ep5_nothing_to_fight ===
Gilgamesh: There's nothing here to hit.
-> END

=== ep5_day1 ===
Enkidu: I curse that cedar door we made. If I'd known what it would cost, I'd have chopped it to pieces.
Enkidu: I curse the trapper, and I curse Shamhat for bringing me out of the wild.
Gilgamesh: You don't mean that.
-> END

=== ep5_day6 ===
Enkidu: Shamash asked me why I cursed her. She gave me bread. She gave me clothes. She gave me you.
Enkidu: So I take it back. I bless her instead.
{spared_humbaba:
    Gilgamesh: In the forest I wanted to let Humbaba live.
    Enkidu: I know. I'm the one who wouldn't let you.
}
-> END

=== ep5_day12 ===
Enkidu: I dreamed I was in the house of dust. The people there eat clay. They're dressed in feathers, like birds, and they never see light.
Enkidu: Don't forget me, my friend.
Narrator: On the twelfth day, Enkidu dies.
Narrator: Gilgamesh covers his friend's face like a bride's.
Gilgamesh: Ax at my side, strength of my arm, / Sword in my belt, shield in my hand! / My festival dress, my belt of joy! / An evil wind rose and robbed me of you. #quote #ref:Page 72 - Tablet VIII, lines 46-49
-> END

=== ep5_wild ===
Narrator: Gilgamesh lets his hair grow and puts on a lion skin. He leaves the city.
Gilgamesh: I too will die, Am I not like Enkidu? / Grief has stepped into my heart. / Afraid of death, I wander through the wild #quote #ref:Page 80 - Tablet IX, lines 3-5
Gilgamesh: There's one man the gods let live forever. Utnapishtim. I'll find him and ask how he did it.
-> END

=== ep5_scorpion ===
Scorpion guardian: Stop. This is Mount Mashu, where the sun goes in and out. Nobody has ever walked through it.
Gilgamesh: I'm going to see Utnapishtim. I have to ask him about life and death.
Scorpion guardian: Inside it's pitch dark for twelve hours. You won't see your own hand.
Scorpion guardian: ...Go then. The gate is open.
-> END

=== ep5_siduri ===
Siduri: Where do you think you're going looking like that? Your face looks like you've been travelling for a long time.
Gilgamesh: My friend died. I can't stop thinking about it. I'm looking for Utnapishtim.
Siduri: You won't find the life you're looking for. When the gods made people, they kept life for themselves.
Siduri: Go home. Eat, wash, hold your children. That's what people get.
Gilgamesh: Just tell me how to cross the sea.
Siduri: ...The boatman Ur-shanabi is down by the shore.
-> END

=== ep5_urshanabi ===
Ur-shanabi: These are the Waters of Death. Don't let them touch you. Push us across with the poles, and drop each pole once you've used it.
-> END

=== ep5_utnapishtim ===
Utnapishtim: Who are you? Why do you look like that, dressed in a lion skin?
Gilgamesh: My friend Enkidu died. I walked across the world to ask you how not to die.
Utnapishtim: You never rest, and what do you get for it? / You have exhausted yourself with ceaseless toil, / You have filled your sinews with pain / And hastened the day of your death. #quote #ref:Page 98 - Tablet X, lines 297-300
-> END

// ---------------------------------------------------------------
// EPISODE 6 - THE FLOOD AND THE SLEEP (Tablet XI)
// ---------------------------------------------------------------

=== ep6_flood_start ===
Gilgamesh: You look just like me. How did you become a god?
Utnapishtim: I'll tell you a secret. Long ago, the gods decided to drown everyone in a flood.
Utnapishtim: The god Ea warned me. He told me to tear down my house and build a boat, to leave my riches behind and save living things.
Narrator: Play as Utnapishtim. The water is rising. Get to the top of the boat.
-> END

=== ep6_rain ===
Narrator: It rains for six days and seven nights. Then the sea goes quiet. All the people have turned back into clay.
Utnapishtim: The boat ran aground on a mountain. I sent out birds to see whether the water was going down.
-> END

=== ep6_dove ===
Utnapishtim: The dove flew off... and came back. There was nowhere to land.
-> END

=== ep6_swallow ===
Utnapishtim: The swallow flew off... and came back too.
-> END

=== ep6_raven ===
Utnapishtim: The raven flew off and didn't come back. It had found dry land.
Utnapishtim: Afterwards the gods made me immortal. But that only happened once. Who's going to call the gods together for you?
-> END

=== ep6_sleep_start ===
Utnapishtim: If you want to beat death, try beating sleep first. Stay awake for six days and seven nights.
Gilgamesh: That's easy.
-> END

=== ep6_squat ===
The Epic: But as soon as Gilgamesh squatted down, / Sleep blew over him like a fog. #quote #ref:Page 107 - Tablet XI, lines 210-211
Utnapishtim: Look at the man who wants to live forever. Wife, bake him a loaf of bread every day he sleeps and put it by his head.
-> END

=== ep6_wake ===
Gilgamesh: I only closed my eyes for a second.
Utnapishtim: Count the loaves. The first one is hard as a rock. The next is like leather. The newest just came out of the oven.
Gilgamesh: Then what am I supposed to do? Wherever I go, death is waiting for me.
-> END

// ---------------------------------------------------------------
// EPISODE 7 - THE PLANT AND THE WALL (Tablet XI)
// ---------------------------------------------------------------

=== ep7_start ===
Utnapishtim: Wait. You came all this way, so I'll tell you one more secret.
Utnapishtim: At the bottom of the deep water there's a plant with thorns. Whoever eats it becomes young again.
Narrator: Gilgamesh ties heavy stones to his feet.
-> END

=== ep7_got_plant ===
Gilgamesh: I've got it! I'll call it the Old Man Becomes Young.
Gilgamesh: I'll take it to Uruk and try it on an old man first. Then I'll eat some myself.
-> END

=== ep7_pool ===
Narrator: At evening they reach a cool pool. Gilgamesh hasn't washed in a long time.
-> END

=== ep7_snake ===
Narrator: A snake smells the plant. It slides out of the water and takes it.
Narrator: As it leaves, it sheds its skin.
-> END

=== ep7_weep ===
Narrator: Gilgamesh sits down and cries.
Gilgamesh: Ur-shanabi, I have worn out my arms – and for whom? / For whom did I spill the blood of my heart? / I got my reward, but not for myself #quote #ref:Page 111 - Tablet XI, lines 311-313
Gilgamesh: The snake got it. Let's go home.
-> END

=== ep7_walls ===
Narrator: They arrive at Uruk.
Gilgamesh: Climb the wall of Uruk, Ur-shanabi! Walk its length / Survey the foundation, study the brickwork. / There– is it not made of oven-baked bricks? / Did the Seven Sages not lay its cornerstone? #quote #ref:Page 112 - Tablet XI, lines 323-326
-> END

=== ep7_brick_youths ===
Gilgamesh: The young men of Uruk built this part. I took them away from their fathers to do it.
Gilgamesh: It's still standing. Their children live behind it.
-> END

=== ep7_brick_foundation ===
Ur-shanabi: The foundations go deep. This wall was here before you, and it'll be here after you.
-> END

=== ep7_brick_city ===
Gilgamesh: Look at it. Houses, gardens, the temple. People who'll never know my name.
Gilgamesh: I wanted to live forever. I came home with nothing but this.
-> END

=== ep7_end ===
Narrator: Gilgamesh came home with no immortality and no plant. He had the city, and its wall, and his story.
Narrator: Someone wrote the story down on clay tablets, and people are still reading it.
-> END
