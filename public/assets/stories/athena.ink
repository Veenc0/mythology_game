VAR player_score = 0

=== start ===
#speaker:Athena
Greetings, mortal. I am Athena, goddess of wisdom.

What brings you to my temple?

+ [I seek knowledge.]
    -> knowledge
+ [I wish to test my wisdom.]
    -> quiz
+ [I am merely exploring.]
    Curiosity is the beginning of wisdom.
    -> END

=== knowledge ===
#speaker:Athena
The heroes of old accomplished great deeds.

Theseus slew the Minotaur with help from Ariadne, who gave him thread to escape the labyrinth.

+ [Tell me more.]
    Perseus defeated Medusa using my polished shield as a mirror.
    -> END
+ [Thank you, goddess.]
    -> END

=== quiz ===
#speaker:Athena
Let us test your knowledge.

Who gave Theseus the thread to escape the labyrinth?

+ [Ariadne]
    ~ player_score = player_score + 1
    Correct! You have wisdom.
    -> END
+ [Medea]
    No, it was Ariadne, daughter of King Minos.
    -> END
+ [Athena]
    I helped many heroes, but the thread was Ariadne's gift.
    -> END
