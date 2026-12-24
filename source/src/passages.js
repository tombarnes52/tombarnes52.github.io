/* passages.js — more reading passages (all original writing).
   Format: @year|title|kind, then the text, then questions:
   ? question | answer | wrong / wrong / wrong | words from the text that prove it (leave out if it is about the whole text) */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT;
  const RAW = `
@1|Ben and the Duck|story
Ben went to the pond with Dad.
He had a bag of seeds for the ducks.
One duck was very small. The big ducks got all the seeds.
Ben sat down and held some seeds in his hand.
The small duck came and ate them up. "Quack!" it said.
? Where did Ben go? | to the pond | to the shop / to the farm / to school | Ben went to the pond with Dad.
? What was in the bag? | seeds | bread / nuts / sweets | He had a bag of seeds for the ducks.
? Why did the small duck get no seeds at first? | The big ducks got them all. | It was asleep. / It did not like seeds. / Ben ran away. | The big ducks got all the seeds.
? How did Ben help the small duck? | He held seeds in his hand. | He gave it a bath. / He told the big ducks off. / He took it home. | Ben sat down and held some seeds in his hand.

@1|Jen's Rocket|story
Jen made a rocket from a big box.
She put a pan on her head. "This is my helmet," she said.
"Five, four, three, two, one... zoom!"
Jen went up past the clouds and landed on the moon.
Then Mum said, "Jen! It is time for lunch."
"I am back just in time," said Jen.
? What did Jen make her rocket from? | a box | a pan / a bin / a bed | Jen made a rocket from a big box.
? What was Jen's helmet? | a pan | a hat / a box / a bowl | She put a pan on her head.
? Did Jen really go to the moon? | No, she was playing. | Yes, in a real rocket. / Yes, with Mum. / No, she was asleep. | Jen made a rocket from a big box.
? Why did Jen come back? | It was time for lunch. | She felt cold. / The rocket broke. / It was bedtime. | It is time for lunch.

@1|Owls|information
Owls are birds that hunt at night.
They have big eyes to help them see in the dark.
An owl can turn its head a long way round.
It flies without a sound, so a mouse will not hear it.
A baby owl is called an owlet.
? When do owls hunt? | at night | at lunch / in the morning / all day | Owls are birds that hunt at night.
? Why do owls have big eyes? | to see in the dark | to look pretty / to help them fly / to scare people | They have big eyes to help them see in the dark.
? Why will a mouse not hear an owl? | The owl flies without a sound. | The mouse is asleep. / The owl is far away. / The mouse has no ears. | It flies without a sound
? What is a baby owl called? | an owlet | a chick / a pup / a cub | A baby owl is called an owlet.

@1|Stuck in the Mud|story
Pig was stuck in the mud.
Cow pulled and pulled, but Pig did not move.
Horse came to help. Sheep came to help too. Still Pig did not move!
Then a tiny mouse came. "I will help," she said.
They all pulled as hard as they could. Pop! Out came Pig.
? Where was Pig stuck? | in the mud | in a tree / in a box / in the pond | Pig was stuck in the mud.
? Who came to help first? | Cow | Horse / Sheep / the mouse | Cow pulled and pulled
? Who came to help last? | a mouse | a horse / a sheep / a cow | Then a tiny mouse came.
? How did Pig get out? | They all pulled together. | Pig jumped out. / The mud dried up. / Horse kicked the mud. | They all pulled as hard as they could.

@1|My Feet|poem
My feet can jump, my feet can run,
my feet get hot out in the sun.
My feet can splash, my feet can creep,
and they lie still when I'm asleep.
? What is the poem about? | feet | hands / shoes / the sun | My feet can jump
? Which word rhymes with "run"? | sun | jump / creep / hot | my feet get hot out in the sun
? Which word rhymes with "creep"? | asleep | splash / still / feet | and they lie still when I'm asleep
? When do the feet lie still? | when the child is asleep | when it is hot / when it rains / at school | and they lie still when I'm asleep

@1|How to Make a Jam Sandwich|instructions
You need two slices of bread, some butter and some jam.
First, spread the butter on the bread.
Next, spread the jam on top.
Then put the two slices together.
Last, ask a grown-up to help you cut it in half. Yum!
? How many slices of bread do you need? | two | one / three / six | You need two slices of bread
? What do you do first? | spread the butter | spread the jam / cut the bread / eat it | First, spread the butter on the bread.
? What goes on after the butter? | the jam | the cheese / the bread / the ham | Next, spread the jam on top.
? Who should help you cut it? | a grown-up | a dog / a baby / nobody | ask a grown-up to help you cut it in half

@1|Dan's Tooth|story
Dan had a wobbly tooth. He pushed it with his tongue. Wobble, wobble!
At lunch he bit an apple. Out came the tooth!
That night, Dan put the tooth under his pillow.
In the morning the tooth had gone. There was a shiny coin.
? What was Dan doing when his tooth came out? | eating an apple | brushing his teeth / sleeping / running | At lunch he bit an apple.
? Where did Dan put the tooth? | under his pillow | in the bin / in a cup / in his bag | Dan put the tooth under his pillow
? What did Dan find in the morning? | a coin | a new tooth / an apple / a toy | There was a shiny coin.
? What does "wobbly" mean? | It moves about. | It is shiny. / It is big. / It is clean. | He pushed it with his tongue.

@2|The Smallest Cloud|story
Puff was a very small cloud. The big clouds rained on the hills, the fields and the town, but Puff never rained at all.
"What if I do it wrong?" he said.
One hot day, Puff floated over a school. By the door stood a pot with a droopy little plant in it. The children had gone home for the summer, and nobody had watered it.
Puff looked around. There was not one other cloud in the sky.
"It will have to be me," he said. He squeezed his eyes shut and tried his best. Plip. Plip. Plop!
By the next morning, the plant was standing up straight. Puff felt ten times bigger.
? Why did Puff never rain? | He was afraid of doing it wrong. | He was too lazy. / He was asleep. / The big clouds told him not to. | What if I do it wrong?
? What was wrong with the plant? | It needed water. | It was too cold. / Someone had stepped on it. / It was too big. | nobody had watered it
? Why did Puff have to help? | There were no other clouds. | A child asked him to. / He was the biggest cloud. / The sun told him to. | There was not one other cloud in the sky.
? What does "droopy" mean? | hanging down | bright green / very tall / prickly | a droopy little plant
? How did Puff feel at the end? | proud | cross / scared / lonely | Puff felt ten times bigger.

@2|Penguins|information
Penguins are birds, but they cannot fly. Their wings are short and stiff, like flippers. This makes penguins very fast swimmers.
Most penguins live in the southern half of the world. Some live where it is icy, but others live on warm beaches!
Emperor penguins are the tallest. The mother lays one egg and then goes off to find food in the sea. The father keeps the egg warm on top of his feet for about two months. He does not eat at all.
When the chick hatches, the mother comes back with food.
? What can penguins NOT do? | fly | swim / walk / lay eggs | Penguins are birds, but they cannot fly.
? What helps penguins to swim fast? | their short, stiff wings | their long legs / their big eyes / their tails | Their wings are short and stiff, like flippers.
? Which penguins are the tallest? | emperor penguins | king penguins / baby penguins / beach penguins | Emperor penguins are the tallest.
? Where does the father keep the egg? | on top of his feet | in a nest of leaves / under the snow / in the sea | The father keeps the egg warm on top of his feet
? Which of these is true? | Some penguins live in warm places. | All penguins live on ice. / Penguins live in trees. / Penguins are fish. | others live on warm beaches

@2|The Missing Biscuits|story
On Monday there were ten biscuits in the tin. On Tuesday there were six. On Wednesday there was only one!
"Somebody is taking our biscuits," said Tia. She decided to be a detective.
First she asked her brother. "Not me," said Max. "I don't like ginger."
Then she looked at the floor. There was a trail of crumbs. It went out of the kitchen, along the hall and into the living room.
At the end of the trail was Grandpa, fast asleep in his chair, with crumbs all down his jumper.
Tia wrote two words in her notebook: Case closed.
? How many biscuits were there on Tuesday? | six | ten / one / four | On Tuesday there were six.
? Why did Max say it was not him? | He doesn't like ginger. | He was asleep. / He was at school. / He was full up. | I don't like ginger.
? What helped Tia find out who it was? | a trail of crumbs | a footprint / a note / a noise | There was a trail of crumbs.
? Who had taken the biscuits? | Grandpa | Max / Tia / the dog | with crumbs all down his jumper
? What does "Case closed" mean here? | She had solved the mystery. | She shut the biscuit tin. / Her bag was full. / She was tired of looking. | Case closed

@2|How to Grow Cress|instructions
Cress is easy to grow, and you can eat it in a sandwich.
You will need: an empty yoghurt pot, some cotton wool, some water and cress seeds.
1. Wash the pot and draw a face on it.
2. Put damp cotton wool inside.
3. Sprinkle the seeds on top and press them down gently.
4. Put the pot on a sunny window sill.
5. Check it every day. If the cotton wool feels dry, add a little water.
After about a week, your pot will have green hair! Ask a grown-up to help you snip it off.
? What do you do straight after washing the pot? | draw a face on it | add the seeds / eat the cress / put it in the sun | Wash the pot and draw a face on it.
? What does "damp" mean? | a little bit wet | very hot / dry / dirty | Put damp cotton wool inside.
? Where should you put the pot? | on a sunny window sill | in a dark cupboard / in the fridge / under the bed | Put the pot on a sunny window sill.
? When should you add more water? | when the cotton wool feels dry | every ten minutes / never / when it rains | If the cotton wool feels dry, add a little water.
? What is the "green hair"? | the cress | the cotton wool / green paint / some grass | your pot will have green hair

@2|Puddles|poem
There's a puddle by the post box, there's a puddle by the gate,
there's a puddle near the school door that is shaped just like an eight.
I could tiptoe round the edges, I could keep my trousers clean,
I could be the driest walker that my street has ever seen.
But my boots are new and yellow, and the water's deep and brown.
Splash! I'm now the wettest person in the whole of our town.
? What shape is the puddle near the school door? | an eight | a circle / a star / a boot | shaped just like an eight
? Which word rhymes with "clean"? | seen | brown / gate / street | that my street has ever seen
? What colour are the boots? | yellow | brown / red / green | my boots are new and yellow
? What did the child do at the end? | jumped in a puddle | walked round the edge / went home to change / cleaned the boots | Splash! I'm now the wettest person
? How do you think the child feels? | excited | sad / bored / frightened | But my boots are new and yellow

@2|The New Girl|story
On Monday a new girl came to Class 2. Her name was Sofia and she had just moved from Portugal. She did not know many English words yet.
At playtime she stood by the wall on her own. Ravi saw her, but he did not know any Portuguese words.
Then Ravi had an idea. He picked up a football and pointed to Sofia. He pointed to the goal.
Sofia nodded. Ravi rolled her the ball. She flicked it up with her toe, bounced it twice on her knee and kicked it straight into the net.
Everybody stopped and stared. "Again!" they shouted.
It was the first English word Sofia learned that day.
? Where had Sofia moved from? | Portugal | Spain / France / England | she had just moved from Portugal
? Why did Sofia stand on her own? | She was new and did not know many English words. | She was being told off. / She did not like games. / She was cold. | She did not know many English words yet.
? How did Ravi ask Sofia to play? | by pointing | by writing a note / by shouting / by asking a teacher | He picked up a football and pointed to Sofia.
? Why did everybody stop and stare? | Sofia was very good at football. | Sofia fell over. / The ball burst. / The bell rang. | kicked it straight into the net
? What was the first English word Sofia learned that day? | again | goal / ball / hello | It was the first English word Sofia learned that day.

@2|The Great Fire of London|information
In 1666, London was full of wooden houses. The streets were narrow and the houses were very close together. It had been a hot, dry summer.
Early one Sunday morning in September, a fire started in a baker's shop in Pudding Lane. A strong wind blew the flames from house to house.
People threw their things into boats on the river and got away. A man called Samuel Pepys wrote about the fire in his diary. He even buried his cheese in the garden to keep it safe!
The fire burned for four days, and thousands of houses were lost. Afterwards, new houses were built from brick and stone.
? Where did the fire start? | in a baker's shop | in a church / on a boat / in a garden | a fire started in a baker's shop in Pudding Lane
? What helped the fire to spread? | a strong wind | heavy rain / the river / the cheese | A strong wind blew the flames from house to house.
? How do we know what Samuel Pepys saw? | He wrote about it in his diary. | He made a film. / He told the baker. / He painted it. | A man called Samuel Pepys wrote about the fire in his diary.
? Why did Pepys bury his cheese? | to keep it safe from the fire | to grow more cheese / to hide it from mice / because it smelled | to keep it safe
? Why were the new houses built from brick and stone? | They do not burn as easily as wood. | They were cheaper. / They were warmer. / Wood had not been invented. | Afterwards, new houses were built from brick and stone.

@3|The Boy Who Collected Sounds|story
Other children collected stickers or shells. Idris collected sounds.
He kept them in an old tape recorder that had belonged to his grandmother. It was the size of a brick, with a red button that stuck. He had the hiss of the bus doors, the clack of knitting needles and the squeak of the third stair. His favourite was his grandmother laughing at something on the radio.
One Saturday evening the power went off in the whole street. Down the hall, his little sister Nia began to cry. She had never liked the dark.
Idris felt his way to her room and pressed the red button. Out came the bus doors. Out came the knitting needles. Nia stopped crying to listen. "That's our stair!" she said.
They played it right to the end. When the lights blinked on again, neither of them noticed for quite some time.
? What did Idris collect? | sounds | stickers / shells / radios | Idris collected sounds.
? Which sound was his favourite? | his grandmother laughing | the bus doors / the squeaky stair / the knitting needles | His favourite was his grandmother laughing
? Why did Nia start to cry? | She was afraid of the dark. | She had hurt herself. / Idris took her toy. / The noise was too loud. | She had never liked the dark.
? What does "felt his way" mean? | found the way by touching things | ran very fast / asked for help / switched on a torch | Idris felt his way to her room
? Why did they not notice the lights come back on? | They were busy enjoying the sounds. | They had gone outside. / The lights were very dim. / Their eyes hurt. | They played it right to the end.

@3|Skara Brae|information
In the winter of 1850, a huge storm hit the Orkney Islands, off the north coast of Scotland. Wind and waves tore the grass from a sandy hill beside the sea. When the storm was over, people saw something amazing underneath: the stone walls of a very old village.
It is called Skara Brae, and it is about 5,000 years old. That makes it older than the Great Pyramid in Egypt!
There were few trees on Orkney, so the villagers built almost everything from stone. Each house was one large room with a fire in the middle. There were stone beds, stone cupboards and even stone shelves. Covered passages joined the houses together, so people could visit their neighbours without going out in the cold.
Nobody knows for certain why the villagers left. The sand covered their homes and kept them safe for thousands of years.
? How was Skara Brae found? | A storm uncovered it. | A farmer dug it up. / A diver saw it. / It was on an old map. | Wind and waves tore the grass from a sandy hill beside the sea.
? Why did the villagers build with stone? | There were not many trees. | Stone was easier to carry. / They did not like wood. / It looked better. | There were few trees on Orkney
? How could people visit neighbours without getting cold? | They used covered passages. | They wore thick coats. / They ran quickly. / They lived in one house. | Covered passages joined the houses together
? Which of these is still a mystery? | why the villagers left | where the village is / what the beds were made of / how old it is | Nobody knows for certain why the villagers left.
? What kept the village safe for so long? | the sand | the storm / the sea / a fence | The sand covered their homes and kept them safe

@3|The Wings of Icarus|myth
Daedalus was the cleverest inventor in all of Greece. But King Minos of Crete had locked him and his son, Icarus, in a high tower, so that he could never share the king's secrets.
The king's ships guarded the sea, so they could not escape by boat. "Minos may rule the land and the water," said Daedalus, "but he does not rule the sky."
Every day he gathered the feathers that birds dropped on the window ledge. He joined them with thread and wax until he had made two pairs of wings.
"Listen carefully," he told his son. "Fly too low, and the sea will make your wings wet and heavy. Fly too high, and the sun will melt the wax."
They leapt from the tower and soared over the waves. Icarus had never felt so free. Higher and higher he climbed, and he did not hear his father shouting. Drip by drip the wax began to melt, and the feathers drifted away like snow.
Daedalus reached land alone. He named the nearest island Icaria, after his son.
? Why did the king lock Daedalus in the tower? | so he could not share the king's secrets | because he stole feathers / because he broke a ship / so he would build a boat | so that he could never share the king's secrets
? Why could they not escape by boat? | The king's ships guarded the sea. | Icarus could not swim. / There were no trees. / The sea was frozen. | The king's ships guarded the sea
? What would happen if they flew too high? | The sun would melt the wax. | The wings would get wet. / Birds would attack. / They would be seen. | Fly too high, and the sun will melt the wax.
? Why did Icarus not listen to his father? | He was enjoying flying too much. | He was angry with him. / He could not see him. / He was too low. | Icarus had never felt so free.
? What does "Daedalus reached land alone" tell us? | Icarus did not survive. | Icarus flew home. / Icarus got there first. / Icarus stayed in the tower. | Daedalus reached land alone.
? What lesson could the myth teach? | Listen to good advice. | Never build anything. / Birds are clever. / Kings are always kind. | Listen carefully

@3|Why Leaves Change Colour|information
In spring and summer, leaves are full of a green chemical called chlorophyll. Leaves use it to catch sunlight, which helps to make food for the tree.
In autumn there is less light and the days get colder. Many trees stop making food and get ready to rest. The green chlorophyll in their leaves breaks down and disappears.
Now we can see other colours. The yellow and orange were in the leaf all along, but they were hidden by the green! Some trees, such as maples, make a new red colour in autumn too.
At last the tree seals off each leaf where it joins the twig, and the leaf falls. Trees that lose their leaves every year are called deciduous. Trees that stay green all winter, such as pines and holly, are called evergreen.
The fallen leaves are not wasted. Worms, beetles and fungi break them down into rich soil, which helps the tree to grow again in spring.
? What makes leaves green? | chlorophyll | sunlight / fungi / rain | a green chemical called chlorophyll
? Where do the yellow and orange colours come from? | They were hidden in the leaf all along. | The sun paints them. / They come from the soil. / Worms make them. | The yellow and orange were in the leaf all along
? What is a deciduous tree? | one that loses its leaves every year | one that stays green / one with no leaves / one that is very old | Trees that lose their leaves every year are called deciduous.
? Which of these is evergreen? | holly | maple / all trees / none of them | such as pines and holly, are called evergreen
? Why are the fallen leaves "not wasted"? | They turn into soil that helps the tree. | People collect them all. / Birds eat them. / They grow back on the tree. | break them down into rich soil

@3|The Sock Thief|poem
There's a thief in our house, and he only takes socks.
He ignores all the silver, the telly, the clocks.
He never takes two, for he hasn't much space:
he takes only one, and leaves one in its place.
I set him a trap with a stripy green pair,
and I hid on the landing, crouched low on the stair.
At midnight I heard him: a snuffle, a creak,
a thud and a rustle, a sneeze and a squeak.
I switched on my torch and I let out a shout,
and a whiskery nose from the basket poked out.
So that's where they'd gone! In a nest, warm and deep,
lay our dog, on nine socks, with her puppies asleep.
? What does the thief leave behind? | one sock from each pair | the silver / a stripy scarf / muddy footprints | he takes only one, and leaves one in its place
? What was the trap? | a stripy green pair of socks | a net / a torch / a box of biscuits | I set him a trap with a stripy green pair
? Which words tell you about the noises at midnight? | snuffle, creak, thud | landing, stair, torch / silver, telly, clocks / nest, warm, deep | a snuffle, a creak
? Who was the thief? | the dog | a burglar / a mouse / the speaker's brother | lay our dog, on nine socks
? Why did the thief want the socks? | to make a warm nest for puppies | to wear them / to sell them / to chew them up | In a nest, warm and deep
? Which word rhymes with "shout"? | out | torch / nose / low | from the basket poked out

@3|Diary of a Viking Boy|diary
Day 1. We pushed the longship down the beach at dawn. Father says I am old enough to come this year. My job is to scoop water out of the bottom of the boat. It is not the job I wanted.
Day 3. No land anywhere. I have been sick four times. Old Sven laughed and gave me a strip of dried fish, which did not help.
Day 5. Fog. We could not see the sun or the stars, so nobody knew which way to go. Father let a raven out of its cage. It flew round once and came straight back to the ship. That means there is no land near.
Day 6. We let the raven go again. This time it flew off to the west and did not come back! Everybody cheered. Father turned the ship to follow it.
Day 7. I saw it first: a thin green line under the clouds. I shouted so loudly that I dropped my bucket into the sea. Father says he will make me a new one. I would rather have an oar.
? What was the boy's job? | scooping water out of the boat | steering the ship / feeding the raven / catching fish | My job is to scoop water out of the bottom of the boat.
? Why were they lost on Day 5? | The fog hid the sun and stars. | The map fell in the sea. / Father was asleep. / The raven flew away. | We could not see the sun or the stars
? What did it mean when the raven came back? | There was no land near. | It was hungry. / A storm was coming. / It liked the boy. | That means there is no land near.
? Why did everybody cheer on Day 6? | The raven had found land. | They caught a fish. / The boy felt better. / The fog came back. | This time it flew off to the west and did not come back!
? What was the "thin green line"? | land | seaweed / a snake / another ship | a thin green line under the clouds
? What does the last sentence tell us? | He wants to row instead of scooping water. | He wants to go home. / He is a good swimmer. / He likes his old bucket. | I would rather have an oar.

@3|Save Our Pond|letter
Dear Mr Okafor,
I am writing to ask you not to turn the school pond into a car park.
First of all, the pond is full of life. Last week our class counted eleven frogs, two newts and a dragonfly. If the pond goes, they will have nowhere to live.
Secondly, the pond helps us to learn. We do not just read about tadpoles in books. We watch them grow legs!
I know that parents need somewhere to park. However, many families live close enough to walk. We could start a "Walk on Wednesday" club, which would mean fewer cars and healthier children.
Please come and see the pond before you decide. I would be happy to show you round. You may need your wellies.
Yours sincerely,
Hana Brooks, Class 3
? Why did Hana write the letter? | to ask Mr Okafor to keep the pond | to thank him for the pond / to ask for a new car park / to say sorry | I am writing to ask you not to turn the school pond into a car park.
? How many newts did the class count? | two | eleven / one / three | eleven frogs, two newts and a dragonfly
? What is Hana's second reason? | The pond helps children to learn. | The pond is pretty. / Cars are noisy. / Frogs are rare. | Secondly, the pond helps us to learn.
? Which problem does Hana understand? | Parents need somewhere to park. | The pond is too deep. / Wellies cost a lot. / Books are boring. | I know that parents need somewhere to park.
? What is her idea for having fewer cars? | a walking club | a bigger car park / a school bus / riding horses | We could start a "Walk on Wednesday" club

@3|The Giant's Button|story
Gwen found it on the beach after the storm: a flat, round thing, as wide as a dustbin lid, with four holes in the middle.
"It's a wheel," said her brother.
"It's a table," said her mother.
Gwen said nothing. She had seen four holes like that before, on the front of her own coat.
She rolled it home and leaned it against the garden wall. That night the ground shook, softly, like a lorry going past. In the morning the round thing had gone. In its place was a footprint as long as a rowing boat and, beside it, the biggest fish that Gwen had ever seen.
Her brother said a bird must have dropped it. Her mother said it must have been a very big bird.
Gwen looked up at the hills, where the mist was just lifting. "You're welcome," she said.
? What had Gwen found? | a button | a wheel / a table / a dustbin lid | She had seen four holes like that before, on the front of her own coat.
? What made the ground shake in the night? | a giant's footsteps | a lorry / the storm / the sea | That night the ground shook, softly
? Why was the fish left there? | to say thank you | A bird dropped it. / The tide washed it up. / Her mother bought it. | You're welcome
? What does "as long as a rowing boat" tell us? | The footprint was huge. | The footprint was wet. / Gwen had a boat. / The giant could swim. | a footprint as long as a rowing boat
? Who is Gwen talking to at the end? | the giant | her brother / her mother / a bird | Gwen looked up at the hills

@4|The Tide Table|story
Rule one on Grandpa's list was never to go into the sea caves without telling someone. Rule two was always to check the tide table. By three o'clock on Thursday, Callum had broken both.
It was the fossil's fault. It lay in the cave wall, curled like a sleeping snail and as big as a plate, and Callum had spent an hour trying to chip it out with a teaspoon. When he finally looked round, the sand at the mouth of the cave had become sea.
He did not panic. Panicking, Grandpa said, was for people with nothing better to do. He looked at the walls. Up to his shoulder they were green with weed, slimy and wet. Above that, the rock was dry and pale.
"So the water stops there," Callum said out loud. His voice only shook a little.
He climbed until he was well above the green line, wedged himself on a ledge and waited. The sea came in, grumbling. It covered the sand. It covered the fossil. It reached the top of the weed and there, just as he had worked out, it stopped.
It was dark when he got home. Grandpa was standing at the gate with his coat on. He did not shout. He simply handed Callum the list and a pen.
"Rule three," he said. "You write it."
? Why had Callum lost track of time? | He was trying to dig out a fossil. | He had fallen asleep. / He was collecting shells. / He was talking to Grandpa. | Callum had spent an hour trying to chip it out with a teaspoon
? How did Callum know where the water would stop? | The rock above the weed was dry. | Grandpa had told him. / He read the tide table. / There was a sign. | Above that, the rock was dry and pale.
? What does "His voice only shook a little" suggest? | He was frightened but trying to be calm. | He was very cold. / He was laughing. / He was not worried at all. | His voice only shook a little.
? "The sea came in, grumbling." What is this an example of? | personification | a simile / a rhyme / an exaggeration | The sea came in, grumbling.
? Why was Grandpa standing at the gate with his coat on? | He was worried and about to look for Callum. | He was going to work. / He was locking the gate. / He was cold indoors. | Grandpa was standing at the gate with his coat on.
? Why might Grandpa ask Callum to write rule three? | so that he thinks about what he has learned | because Grandpa cannot write / as a joke / because the pen was new | You write it.

@4|Four Floors of Rainforest|information
A tropical rainforest is like a building with four floors, and different creatures live on each one.
At the very top is the emergent layer. Here a few giant trees poke out above the rest, some of them more than 60 metres tall. Eagles and butterflies live among their branches.
Below this is the canopy, a thick roof of leaves. Most of the rainforest's animals live here, because there is plenty of fruit. Monkeys, sloths and toucans may spend almost their whole lives without touching the ground.
Under the canopy is the understorey. It is dark, hot and still. Leaves grow very large to catch what little sunlight gets through, and jaguars rest on the low branches, waiting.
At the bottom is the forest floor. So little light reaches it that few plants can grow. Dead leaves rot quickly here, and ants, beetles and fungi are busy recycling them.
Rainforests cover only a small part of the Earth's land, yet around half of all the world's plant and animal species live in them. Every year, large areas are cut down for farming and timber.
? What does the writer compare a rainforest to? | a building with four floors | a roof / a busy city / a ladder | A tropical rainforest is like a building with four floors
? Which layer do most of the animals live in? | the canopy | the emergent layer / the understorey / the forest floor | Most of the rainforest's animals live here, because there is plenty of fruit.
? Why do leaves in the understorey grow so large? | to catch as much light as they can | to shelter jaguars / to collect rain / to keep cool | Leaves grow very large to catch what little sunlight gets through
? Why can few plants grow on the forest floor? | There is hardly any light. | It is too cold. / Animals eat them. / There is no soil. | So little light reaches it that few plants can grow.
? What does "recycling" mean here? | breaking down dead leaves so they can be used again | sorting rubbish into bins / carrying leaves to the top / eating fruit | ants, beetles and fungi are busy recycling them
? Which fact shows why rainforests are important? | Around half of all species live in them. | They have four layers. / Jaguars rest there. / It is hot and still. | around half of all the world's plant and animal species live in them

@4|The Seal Coat|legend
The fishermen of Norra never hunted seals, and this is why.
Long ago, a fisherman called Magnus heard singing on the beach. By the light of the moon he saw people dancing on the sand and, folded on the rocks beside them, a pile of silver-grey skins. They were selkies: seals in the water, humans on the land.
Magnus took one of the skins and hid it in his barn. When the sun rose, the dancers pulled on their skins and slid into the waves. All but one. A young woman searched and searched among the rocks.
"Have you seen my coat?" she asked him. "I can't go home without it."
Magnus had meant to keep it. A selkie's skin would make him rich. But he looked at her bare feet on the cold stones, and at the grey heads waiting in the water, watching her. He went back to the barn.
She took the skin without a word and was gone.
That winter the storms were worse than anyone could remember, and the other boats came home empty. Magnus's net was full every night. Sometimes, when he leaned over the side, he saw a pair of dark eyes looking up at him, and then a swirl of water, and then nothing.
? What is a selkie? | a seal that can become human | a kind of boat / a fisherman's coat / a sea witch | seals in the water, humans on the land
? Why did Magnus take the skin? | He thought it would make him rich. | He was cold. / He wanted to dance. / He was told to. | A selkie's skin would make him rich.
? What made Magnus change his mind? | He felt sorry for the young woman. | He was afraid of the police. / The skin was torn. / She paid him. | he looked at her bare feet on the cold stones
? Who were "the grey heads waiting in the water"? | the other selkies | other fishermen / rocks / old men swimming | the grey heads waiting in the water, watching her
? Why was Magnus's net always full? | The selkie was repaying his kindness. | He had a bigger boat. / He fished in the summer. / The storms had stopped. | he saw a pair of dark eyes looking up at him
? What kind of story is this? | a legend that explains why something happens | a news report / a set of instructions / a diary | The fishermen of Norra never hunted seals, and this is why.

@4|The Dragon at the Dentist|play script
Scene: A dentist's waiting room. A DRAGON sits on a chair that is much too small. MRS PLUM is hiding behind a magazine.
DRAGON: (politely) Is this seat taken?
MRS PLUM: (in a tiny voice) No. None of them are. Everybody seems to have left.
DRAGON: Oh dear. People often do that.
DENTIST: (entering, looking at her list) Next, please! Mr... Scorch? (She looks up. She drops the list.)
DRAGON: Good afternoon. It's the back one on the left. It hurts when I breathe fire.
DENTIST: When did you last brush your teeth?
DRAGON: (looking at his claws) Brush?
DENTIST: (folding her arms) Mr Scorch. How old are you?
DRAGON: Four hundred and six.
DENTIST: Four hundred years without a toothbrush! Open wide. Wider. And if you so much as hiccup, I shall be very cross.
DRAGON: (whispering to Mrs Plum) Will you hold my claw?
(MRS PLUM slowly lowers her magazine.)
? Why is the waiting room nearly empty? | People ran away from the dragon. | It is lunchtime. / The dentist is closed. / Nobody has toothache. | Everybody seems to have left.
? What do the words in brackets tell you? | what the actors should do and how to speak | what the audience should say / the names of the actors / the price of tickets | (in a tiny voice)
? When does the dragon's tooth hurt? | when he breathes fire | when he eats / when he sleeps / when he laughs | It hurts when I breathe fire.
? How does the dentist change during the scene? | She is shocked at first, then bossy. | She is bored, then sleepy. / She is kind, then sad. / She is angry, then scared. | (folding her arms)
? How does the dragon feel at the end? | nervous | angry / proud / hungry | Will you hold my claw?
? What does Mrs Plum lowering her magazine suggest? | She is becoming less afraid. | She has finished reading. / She is asleep. / She wants to leave. | MRS PLUM slowly lowers her magazine.

@4|City Fox|poem
He comes when the last of the buses has gone,
when the takeaway's shut and the street lamps are on.
He trots down the white line, as bold as a king,
past the bins and the bollards, inspecting each thing.
His coat is the colour of rust and of flame.
The town is his kingdom. He hasn't a name.
He dines on cold chips and the crust of a pie,
with one ear to the traffic and one to the sky.
And I, at my window, hold perfectly still,
with my nose to the glass and my hands on the sill.
He stops. He looks up. For a moment we share
the whole sleeping city, the dark and the air.
Then a car door is slammed and he's gone, like a spark,
and there's nothing but street lamps, and pavement, and dark.
? When does the fox come? | late at night | at lunchtime / at dawn / in the afternoon | He comes when the last of the buses has gone
? What does "as bold as a king" tell us about the fox? | He is confident. | He wears a crown. / He is old. / He is frightened. | He trots down the white line, as bold as a king
? Which line shows the fox is always listening for danger? | with one ear to the traffic and one to the sky | He dines on cold chips and the crust of a pie / The town is his kingdom / His coat is the colour of rust | with one ear to the traffic and one to the sky
? Why does the speaker "hold perfectly still"? | so as not to scare the fox away | because it is cold / because they are asleep / to hear the bus | And I, at my window, hold perfectly still
? What makes the fox leave? | a car door slamming | a dog barking / the sun coming up / the speaker shouting | Then a car door is slammed and he's gone
? What does "like a spark" suggest? | He vanished very quickly. | He caught fire. / He was very loud. / He was cold. | he's gone, like a spark

@4|The Ship in the Sand|information
In 1939, a landowner called Edith Pretty asked a local man, Basil Brown, to dig into the strange grassy mounds on her land at Sutton Hoo in Suffolk. Brown had left school at twelve and had taught himself about the past.
In one of the mounds he found rows of rusty iron rivets. The wood they once held together had rotted away long ago, but it had left its shape in the sand, like a ghost. It was a ship, 27 metres long.
In the middle was a burial chamber full of treasure: gold buckles, silver bowls from distant lands, a sword, a shield and the broken pieces of an iron helmet. No body was found. The acid in the soil had probably dissolved it.
Many historians think that this was the grave of King Raedwald, who ruled East Anglia about 1,400 years ago. Dragging a whole ship up from the river must have taken a great many people, so he was clearly someone important.
Edith Pretty gave the treasure to the nation. Today you can see it in the British Museum in London.
? What was left of the ship's wood? | only its shape in the sand | a few planks / a pile of ash / nothing at all | it had left its shape in the sand, like a ghost
? Why does the writer say "like a ghost"? | You could see the shape, but the ship was gone. | The ship was haunted. / The sand was white. / Brown was scared. | it had left its shape in the sand, like a ghost
? Why was no body found? | Acid in the soil had probably dissolved it. | It had been stolen. / Nobody looked. / It was in another mound. | The acid in the soil had probably dissolved it.
? What shows that the person buried there was important? | Many people were needed to move the ship. | The mound was grassy. / The rivets were rusty. / It was found in 1939. | Dragging a whole ship up from the river must have taken a great many people
? What does "gave the treasure to the nation" mean? | gave it to the whole country | sold it to a king / buried it again / kept it at home | Edith Pretty gave the treasure to the nation.
? Which word best describes Basil Brown? | self-taught | wealthy / royal / careless | had taught himself about the past

@4|The Upside-Down Day|story
It began at breakfast, when Mum put on a school jumper and asked where her book bag was.
"Children in charge," she said cheerfully. "It was your idea, Bea. You wrote it on the calendar in felt tip."
Bea looked at the calendar. She had. For one whole day she would make the rules. She fetched a clean sheet of paper and wrote: 1. No vegetables. 2. No bedtime. 3. Ice cream for lunch.
By eleven o'clock Dad had built a den out of the sofa and refused to come out. By noon Mum had eaten so much ice cream that she said her tummy hurt, and would somebody please find her blanket? The washing-up climbed towards the ceiling. The dog was wearing a tie. Nobody had fed him.
"Could you PLEASE put your shoes away?" Bea heard herself say. "I've asked you three times!"
There was a silence. From inside the den came a snort of laughter.
At six o'clock Bea picked up her list and a pen. She crossed out rule one. She crossed out rule three. She looked at rule two for a long time, yawned, and crossed that out as well.
? Whose idea was the upside-down day? | Bea's | Mum's / Dad's / the teacher's | It was your idea, Bea.
? What does "The washing-up climbed towards the ceiling" mean? | The pile of dishes was getting very high. | The dishes were floating. / Someone was cleaning. / The kitchen was small. | The washing-up climbed towards the ceiling.
? Why did Dad laugh in the den? | Bea sounded just like a parent. | The dog told a joke. / He was watching television. / Mum fell over. | I've asked you three times!
? Why did Mum's tummy hurt? | She had eaten too much ice cream. | She had eaten too many vegetables. / She was hungry. / She had fallen over. | Mum had eaten so much ice cream
? Why did Bea cross out rule two? | She was tired. | She ran out of paper. / Mum told her to. / She could not read it. | yawned, and crossed that out as well
? What did Bea learn? | Being in charge is hard work. | Rules are always silly. / Ice cream is healthy. / Dogs like ties. |

@5|The Understudy|story
For eleven weeks Priyanka had sat in the third row of the school hall and learned a part that nobody would ever hear her say. Understudy. It was a grand word for a small job. She fetched water. She held the script. She moved her lips, silently, in time with Verity Lane.
Verity did not need an understudy. Verity had never forgotten a line, missed a rehearsal or, as far as anyone knew, had a cold.
At ten past six on opening night, with the audience already rustling in their seats, Mr Bell came through the dressing-room door looking as though he had swallowed a coat hanger. "Verity's on her way to hospital," he said. "It's only her wrist, she'll be fine, but..." He turned to look at Priyanka, and so did everybody else.
The costume was too long. Somebody knelt and pinned it. Somebody else was saying words like "marvellous" and "just breathe". Priyanka heard them as if from the bottom of a swimming pool.
Then she was standing in the wings, where the dark smelled of dust and paint, and the light on the stage was so bright that it looked solid. She thought: I could still run. She thought: third row, every Tuesday and Thursday, for eleven weeks.
She stepped into the light, opened her mouth, and discovered that the words had been waiting there all along.
? What does an understudy do? | learns a part in case an actor cannot perform | writes the play / sells the tickets / sews the costumes | learned a part that nobody would ever hear her say
? Why does the writer call it "a grand word for a small job"? | The title sounds more important than the work she did. | Priyanka is not very tall. / The stage is small. / The word is hard to spell. | It was a grand word for a small job.
? Why did Verity not perform? | She had hurt her wrist. | She had a cold. / She forgot her lines. / She was frightened. | It's only her wrist
? What does "as if from the bottom of a swimming pool" suggest? | Everything seemed distant and unclear to her. | She was very wet. / The hall was flooded. / People were shouting. | Priyanka heard them as if from the bottom of a swimming pool.
? Why does she think about "third row, every Tuesday and Thursday"? | It reminds her that she has practised and is ready. | She wants to sit down again. / She is counting the audience. / She dislikes those days. | third row, every Tuesday and Thursday, for eleven weeks
? What does the final sentence tell us? | She remembered every line. | She was too scared to speak. / Someone whispered the words to her. / She ran away. | the words had been waiting there all along

@5|Mary Anning, Fossil Hunter|biography
Mary Anning was born in 1799 in Lyme Regis, a seaside town in Dorset. Her family was poor, and to earn a little extra money they collected "curiosities" from the crumbling cliffs and sold them to visitors. We now know that these curiosities were fossils.
When Mary was about twelve, her brother Joseph found a strange skull, more than a metre long, sticking out of the rock. Over the following months Mary carefully uncovered the rest of the creature. It was an ichthyosaur, a sea reptile that had lived around 200 million years ago. Later, in 1823, she discovered the first complete skeleton of a plesiosaur. It was so peculiar, with its tiny head and enormously long neck, that some experts insisted it must be a fake. They were wrong.
Fossil hunting was dangerous. The best time to search was in winter, when storms tore fresh rock from the cliffs, but landslides could strike without warning. In 1833 one of them killed Mary's dog, Tray, and only just missed Mary herself.
Although she knew more about fossils than many of the wealthy gentlemen who bought them, Mary was rarely given credit in their books. The Geological Society of London did not elect its first women members until 1919, more than seventy years after her death in 1847. Today she is recognised as one of the most important fossil hunters who ever lived.
? Why did Mary's family collect fossils? | to sell them for extra money | to put in a museum / to decorate their home / to build walls | to earn a little extra money
? Why did some experts think the plesiosaur was a fake? | It looked so strange. | It was made of wood. / Mary was very young. / It was too small. | It was so peculiar, with its tiny head and enormously long neck
? Why was winter the best time to look for fossils? | Storms exposed fresh rock. | There were fewer visitors. / The cliffs were safer. / It was warmer. | when storms tore fresh rock from the cliffs
? What does the story of Tray show? | how dangerous the work was | that Mary liked dogs / that dogs find fossils / that Mary was careless | landslides could strike without warning
? What does "rarely given credit" mean? | People seldom said that the discoveries were hers. | She was not paid by card. / She was often praised. / She owed money. | Mary was rarely given credit in their books
? Why does the writer mention 1919? | to show how unfairly women scientists were treated | to say when Mary died / to say when fossils were found / to show how old the town is | did not elect its first women members until 1919

@5|Should Children Have Homework?|discussion
Few questions divide families quite like this one. In many homes, the words "Have you done your homework?" are repeated so often that they might as well be painted on the wall. But is homework actually worth it?
Supporters argue that practice makes learning stick. A few minutes spent on spellings or times tables at home can help children to remember what they were taught in class. Homework may also teach children to organise their time, a skill they will need at secondary school. In addition, it allows parents to see what their children are learning.
On the other hand, many people believe that children already work hard enough. After six hours in a classroom, they need time to play, rest and be with their families. Critics also point out that homework is not always fair: some children have a quiet desk and a parent who can help, while others have neither. What is more, some studies suggest that homework makes much less difference for younger children than it does for teenagers.
Perhaps the answer lies somewhere in between. A small amount of useful homework, such as reading for pleasure, may do more good than a pile of worksheets. After all, nobody has ever fallen in love with a worksheet.
? What does "they might as well be painted on the wall" suggest? | The words are said very often. | The house needs decorating. / Nobody listens. / The words are rude. | repeated so often that they might as well be painted on the wall
? Which of these is an argument FOR homework? | It helps children to remember what they learned. | Children need time to play. / Not every home has a quiet desk. / Children already work hard. | help children to remember what they were taught in class
? Why might homework be unfair? | Some children have less help and space at home. | Some children are faster. / Teachers forget to mark it. / It is only given to teenagers. | some children have a quiet desk and a parent who can help, while others have neither
? Which phrase shows the writer is moving to the opposite view? | On the other hand | In addition / After all / Few questions | On the other hand
? What is the writer's own conclusion? | A small amount of useful homework is best. | Homework should be banned. / Children need more worksheets. / Parents should do it. | A small amount of useful homework, such as reading for pleasure, may do more good
? What is the tone of the last sentence? | humorous | furious / frightened / sorrowful | nobody has ever fallen in love with a worksheet

@5|The Last Lamplighter|story
Long before the first star, old Tobias set out with his ladder on his shoulder. There were two hundred and twelve gas lamps between the harbour and the hill, and he had lit every one of them, every evening, for thirty-one years.
Tonight he walked more slowly than usual. The children on Mill Street, who generally ran ahead shouting the numbers, walked beside him and did not shout. They had seen the notice too. From the first of the month, it said, the town would be lit by electricity.
"Will it be brighter, Mr Tobias?" asked the smallest of them.
"Oh, a good deal brighter," said Tobias. He climbed, turned the tap and touched his flame to the lamp. It caught with a soft pop, and a pool of gold spilled over the cobbles. "You'll be able to see every crack in the pavement."
"I don't want to see the cracks," said the child.
At the top of the hill he lit the last lamp and, as he always did, turned to look back. The whole town lay beneath him, stitched together with small gold lights. He stood there until his breath had stopped smoking in the cold.
Then he took the smallest child by the hand, and gave her the pole.
"Two hundred and twelve," he said. "Go on. Put it out and light it again. So that somebody remembers how."
? What was Tobias's job? | lighting the street lamps | repairing ladders / selling candles / guarding the harbour | he had lit every one of them, every evening, for thirty-one years
? Why were the children quieter than usual? | They knew his job was ending. | They were tired. / They were in trouble. / They were afraid of the dark. | They had seen the notice too.
? What does the child mean by "I don't want to see the cracks"? | She prefers the soft old light. | She does not like the street. / She cannot see well. / She is afraid of falling. | I don't want to see the cracks
? "Stitched together with small gold lights" compares the town to... | a piece of sewing | a night sky / a ship / a painting | stitched together with small gold lights
? Why did Tobias give the child the pole? | so that someone would remember how it was done | because he was too weak to climb / because she asked for it / as a punishment | So that somebody remembers how.
? Which word best describes the mood of the story? | wistful (gently sad) | terrifying / hilarious / furious | Tonight he walked more slowly than usual.

@5|What the River Said|poem
I began as a drip on a cold stone lip,
as a thread you could step across.
I learned how to sing as a baby spring
in a cradle of rock and moss.
I grew up quick, and I learned each trick:
how to tumble and dive and roar.
I carved my name through the hills I came
and I left them a different shape than before.
Then the land lay wide, and I lost my stride.
I went wandering, slow and brown,
past the cows in the reeds and the thistle seeds,
and the bridges and bins of the town.
Now I taste of salt, and I cannot halt,
and the gulls tell me not to fear:
for the sea is a word that I'd always heard
and had never quite known was near.
? Who is speaking in the poem? | the river | a child / a gull / the sea | I began as a drip on a cold stone lip
? What does "a thread you could step across" tell us? | The river was very narrow at first. | The river was made of cotton. / There was a bridge. / The river was dry. | as a thread you could step across
? "I carved my name through the hills" means that the river... | cut a valley through the land | wrote on the rocks / flowed uphill / made a loud noise | I carved my name through the hills I came
? Which words show the river slowing down? | wandering, slow and brown | tumble and dive and roar / a cold stone lip / I taste of salt | I went wandering, slow and brown
? Why does the river "taste of salt" at the end? | It is reaching the sea. | It has been polluted. / Cows drink from it. / It is raining. | Now I taste of salt
? The river's journey could also be a picture of... | a person growing older | a race / a war / a school day | I grew up quick, and I learned each trick

@6|The Codebreakers of Bletchley Park|information
In the late summer of 1938, a group of visitors arrived at a country house in Buckinghamshire. They called themselves "Captain Ridley's Shooting Party". In fact they had come to prepare for a different kind of hunt.
During the Second World War, the German armed forces sent their messages in a code produced by a machine called Enigma. It looked rather like a typewriter, but each time a key was pressed its wheels turned, so that the same letter was scrambled differently every time. There were more than 150 million million million possible settings, and they were changed every day. The Germans believed that the code could not be broken.
They had not reckoned with Bletchley Park. Building on brilliant work by Polish mathematicians, the codebreakers searched for patterns and human mistakes: a greeting that always appeared, or a weather report sent at the same hour. The mathematician Alan Turing helped to design an electrical machine, known as the Bombe, which could test thousands of settings far faster than any person.
By 1945 nearly nine thousand people worked there, about three quarters of them women. They were forbidden to tell anybody what they did, even their own families, and many kept the secret for decades.
Some historians believe that their work shortened the war by as much as two years. For a long time, almost nobody knew that they deserved to be thanked.
? Why did the visitors call themselves a "shooting party"? | to disguise their real purpose | because they enjoyed hunting / because they were soldiers / to scare the villagers | In fact they had come to prepare for a different kind of hunt.
? What made Enigma so difficult to break? | The same letter was scrambled differently each time. | It was written in Polish. / It used invisible ink. / Nobody had seen the machine. | the same letter was scrambled differently every time
? What kind of "human mistakes" helped the codebreakers? | using the same phrases at the same times | losing the machine / spelling words wrongly / speaking too loudly | a greeting that always appeared, or a weather report sent at the same hour
? What does "They had not reckoned with" mean? | They had not expected or allowed for. | They had not paid. / They had made friends with. / They had forgotten to count. | They had not reckoned with Bletchley Park.
? What was the Bombe? | a machine that tested settings quickly | an explosive / a code word / a German ship | could test thousands of settings far faster than any person
? Why does the writer end with the last sentence? | to make us feel that their work went unrecognised | to thank the reader / to say the work was unimportant / to show that they were paid | almost nobody knew that they deserved to be thanked

@6|A Case for Lie-ins|speech
Good afternoon. If anyone at the back is asleep, please don't wake them. They are helping me to make my point.
Every weekday morning, teenagers across this country are dragged from their beds in the dark and told to be brilliant at algebra by nine o'clock. Then adults wonder why they yawn. We call it laziness. Scientists call it biology.
During the teenage years, the body clock shifts. The hormone that makes us sleepy is released later at night, which means that a fourteen-year-old who cannot fall asleep at ten is not being difficult. They are being fourteen. Yet doctors recommend that teenagers get at least eight hours of sleep, and an early start makes that almost impossible.
What happens when schools start later? In places that have tried it, many have reported that pupils sleep longer and arrive in a better mood. I ask you: would we rather have pupils who are present, or pupils who are awake?
I know the objections. Parents have to get to work. Buses have to run. Clubs would finish in the dark. These are real problems, and I do not pretend otherwise. But we do not refuse to mend a leaking roof because the ladder is awkward to carry.
So let us begin with one hour. One hour, for one term, in one school: ours. If I am wrong, you may have it back. If I am right, you may finally hear an answer when you ask a question at nine o'clock in the morning.
Thank you. You may now wake the people at the back.
? How does the speaker use humour at the start? | by pretending that sleepy listeners prove the point | by telling a joke about algebra / by making fun of parents / by singing | They are helping me to make my point.
? "We call it laziness. Scientists call it biology." What is the effect of these short sentences? | They make the contrast sound sharp and certain. | They confuse the reader. / They show the speaker is tired. / They describe a character. | We call it laziness. Scientists call it biology.
? According to the speech, why do teenagers fall asleep later? | Their body clock changes. | They drink too much water. / They are lazy. / Their beds are uncomfortable. | During the teenage years, the body clock shifts.
? Why does the speaker mention parents, buses and clubs? | to show that the other side has been considered | to change the subject / to blame them / to prove that the idea will fail | I know the objections.
? What does the comparison with "a leaking roof" mean? | A difficulty is no reason to leave a problem unsolved. | The school roof is broken. / Ladders are dangerous. / Rain keeps people awake. | we do not refuse to mend a leaking roof because the ladder is awkward to carry
? What exactly does the speaker ask for? | a one-term trial of starting an hour later | a change to every school in the country / longer holidays / an end to algebra | One hour, for one term, in one school: ours.

@6|The Portrait on the Stairs|story
There were nineteen portraits on the great staircase at Harrowmere, and eighteen of them were unpleasant. They glared down over their ruffs and whiskers as if they had just discovered something disagreeable on the soles of their shoes. It was the nineteenth that made Tamsin stop, on her very first evening, with a pile of clean sheets up to her chin.
It showed a girl of about her own age, in a plain grey dress. She was not glaring. She looked, if anything, as though she were trying not to laugh.
"Who's that?" asked Tamsin.
"Eyes down, and mind the carpet," said Mrs Crake, the housekeeper, without turning round. But her keys, which jingled at every step she took, had fallen quite silent.
Tamsin asked the cook, who dropped a spoon. She asked the gardener, who remembered something urgent he had to do to the roses. By the end of the week she had learned only this: that there was a brass plate beneath every picture on the stairs, giving a name and two dates, and that beneath the nineteenth there were four small screw holes and a rectangle of paler wood.
On Sunday night, when the house had settled into its creaks and sighs, she crept down with a candle to look again. The girl in grey gazed back, as merry as ever. Tamsin raised the flame and looked, for the first time, not at the face but at the hands. They were folded neatly in the painted lap, and between the fingers, no bigger than a thumbnail, somebody had painted a key.
Tamsin had seen that key before. She had polished it on Thursday. It hung on the end of Mrs Crake's chain, and it was the only one, the housekeeper had told her sharply, that did not open anything at all.
? What is Tamsin's job in the house? | She is a servant. | She is a guest. / She is an artist. / She is the owner's daughter. | with a pile of clean sheets up to her chin
? How is the nineteenth portrait different? | The girl looks friendly and amused. | It is the largest. / It shows an old man. / It has been stolen. | as though she were trying not to laugh
? What do Mrs Crake's silent keys suggest? | She had stopped walking because the question startled her. | She had lost them. / She was angry about the carpet. / She was walking faster. | her keys, which jingled at every step she took, had fallen quite silent
? What do the four screw holes and paler wood show? | A name plate had been removed. | The picture was new. / The wall was damp. / The frame was broken. | there were four small screw holes and a rectangle of paler wood
? Why might the cook and gardener behave as they do? | They are avoiding the question. | They are clumsy. / They are very busy. / They dislike roses. | who remembered something urgent he had to do to the roses
? Why does the writer end with the key that "did not open anything at all"? | to make us suspect that Mrs Crake was hiding something | to show the key is broken / to finish the mystery / to describe Tamsin's work | did not open anything at all

@6|The Museum of Small Things|poem
Admission is free. Mind your head on the beam.
Here's the first milk tooth, in a tin.
Here's a ticket for two to a film no one knew,
and the box that the ring came in.
Here's a shell that still thinks it can hear the sea
and a watch that has stopped at ten.
Here's a glove without a hand to hold,
and a cap, and the cap of a pen.
There's a recipe card in my grandmother's hand,
all butter and crossings-out,
and a key to a door in a house, in a street,
that they tell me has been knocked about.
There are no glass cases. There isn't a guide.
There's no label on any drawer.
But my grandfather sits with a shell to his ear
and he tells me what each one is for.
? What is the "museum" really? | a collection of family keepsakes | a famous building / a toy shop / a school display | There are no glass cases. There isn't a guide.
? What does "a ticket for two" suggest? | It is a memory of an evening shared by a couple. | The film was very popular. / The ticket was a mistake. / Two people got lost. | Here's a ticket for two to a film no one knew
? What does "a house... knocked about" suggest about the past? | Places in the memories have changed or gone. | The house was untidy. / Somebody lost the key. / The street was noisy. | that they tell me has been knocked about
? Why is the recipe card "all butter and crossings-out"? | It was used often and changed over the years. | It was copied badly at school. / It was never used. / It was printed in a book. | all butter and crossings-out
? Who is the museum's real guide? | the grandfather | the grandmother / a museum worker / a teacher | he tells me what each one is for
? What is the main idea of the poem? | Ordinary objects matter because of the memories they hold. | Museums should be free. / Old things should be thrown away. / The sea is far away. | he tells me what each one is for

@6|Ice at the End of the World|recount
We landed at two in the morning in brilliant sunshine. That is the first thing nobody tells you about Antarctica in December: there is no night to be afraid of, only a long, gold, sideways sort of day.
The second thing is the silence. I had expected wind. Instead, when the engines stopped, the quiet arrived so suddenly that I thought I had gone deaf. Then, from somewhere behind the tents, came a sound like a bicycle horn being sat on. A penguin was inspecting my rucksack.
I had come with a team of scientists who study ice. They drill down with a hollow tube and bring up long, glittering cores, each layer of which is a year of ancient snowfall. Trapped inside are tiny bubbles of air. "That's the sky," said Dr Halvorsen, holding a sliver up to the light, "from before there were cities." She popped it in my mug, and it fizzed and crackled as it melted, letting go of a breath it had been holding for thousands of years.
I would like to say that I thought something profound. In truth I thought: I am drinking a mammoth's weather.
On the last evening, which was indistinguishable from the last morning, I walked as far as the flags would let me and tried to feel large and important. It is not possible. The ice does not notice you. It was there before we had names for things, and it was, I realised, a great deal more fragile than it looked.
? Why was there sunshine at two in the morning? | It is light all day there in December. | The clocks were wrong. / The sun had just risen. / They had lamps. | there is no night to be afraid of
? What made the sound "like a bicycle horn being sat on"? | a penguin | a bicycle / the wind / the engine | A penguin was inspecting my rucksack.
? Why are the air bubbles in the ice useful to scientists? | They are samples of the air from long ago. | They make the ice float. / They help it melt. / They keep the cores warm. | from before there were cities
? What does "I am drinking a mammoth's weather" mean? | The ice formed in the time of the mammoths. | There was a mammoth in the mug. / The drink tasted of fur. / Mammoths still live there. | letting go of a breath it had been holding for thousands of years
? What does "indistinguishable from" mean? | impossible to tell apart from | much colder than / better than / shorter than | which was indistinguishable from the last morning
? How do the writer's feelings change in the final paragraph? | from wanting to feel important to realising how fragile the ice is | from fear to anger / from boredom to excitement / from sadness to laughter | a great deal more fragile than it looked
`;
  const out = [];
  let cur = null;
  for (const line of RAW.trim().split('\n')) {
    if (line[0] === '@') { const [y, title, kind] = line.slice(1).split('|'); cur = { y: Number(y), title, kind, text: [], qs: [] }; out.push(cur); }
    else if (line.startsWith('? ')) { const [q, a, w, look] = line.slice(2).split(' |').map((x) => x.trim()); cur.qs.push([q, a, w.split(' / ').map((x) => x.trim()), look || '']); }
    else if (line.trim()) cur.text.push(line.trim());
  }
  out.forEach((p) => (p.text = p.text.join('\n')));
  TT.PASSAGES_MORE = out;

  /* words that prove the answers in the first set of passages (reading.js), in question order */
  TT.PASSAGE_LOOK = Object.fromEntries(`
The Big Red Bus|Sam got on the big red bus with Gran.|the big red bus|They sat at the top.|This is our stop.
Pip the Puppy|Pip is a little brown puppy.|a cat on the wall|He barked and barked.|The cat just yawned and went to sleep.
Frogs|Frogs live near ponds.|The egg turns into a tadpole.|A tadpole has a tail and swims.|Frogs can jump a long way!
The Lost Hat|It was a windy day.|a new pink hat|It landed in a tree.|Then a bird sat in the hat.
Rain|Rain comes from clouds.|Plants need rain to grow.|you might see a rainbow in the sky
The Snowman Who Wanted to Fly|I wish I could fly like them|a robin landed on his carrot nose|Why so glum?|Twenty birds held Stan's scarf|That was the best day of my life!
How Bees Make Honey|Honeybees live together in a hive.|They drink a sweet juice called nectar.|They flap their wings to dry it out.|Bees eat the honey in winter|they carry pollen from one flower to another
Nina's First Swim|Nina stood at the edge of the pool.|Her tummy felt full of butterflies.|said her swimming teacher, Mr Lee|all the way across the shallow end|Nina grinned.
The Moon|It is made of rock and dust.|light from the Sun bounces off it|This takes about four weeks.|there is no wind on the Moon to blow them away
Grandad's Garden|Every Saturday, Leo helped Grandad|a tiny brown seed|water it every day|as big as a dinner plate|A sunflower!
The Secret Door|Behind the bookshelf in Aunt Rosa's attic|the old key he had found in the biscuit tin|with trembling fingers|a narrow staircase, spiralling down into darkness|the smell of salt and seaweed
Hedgehogs|it rolls into a tight ball|they sleep during the day and come out at night|looking for beetles, worms and slugs|when food is hard to find|leaving a small gap under your garden fence
A Letter from Camp|Love from Ella|our tent leaked|I fell in twice|My team has named ours|I miss your pancakes.
The Great Pyramid|It was a tomb for a king|whose name was Khufu|about twenty years building it|Some of them weigh as much as an elephant!|thousands of skilled workers
The Storm|The wind is a wolf on the hill tonight|tap-tap, rat-a-tat|I am snug in my blanket nest|the house holds fast|The old oak groans
Market Day|On the first Saturday of every month|She had exactly four pounds in her purse|the fox had gone|I saw you looking at it last month.|Priya beamed
The Lighthouse Keeper's Daughter|the one hundred and twelve steps|the jagged rocks that the lamp warned them about|her father was ill in bed|rain lashed the windows|the fishing boats bobbing like toys|the little boats crept safely into the harbour
Volcanoes|rock melts into a thick liquid called magma|Magma that reaches the surface is called lava.|it has not erupted for a long time but could erupt again|makes the soil very good for growing crops|the volcano erupts
The Robot Who Learned to Laugh|Unit 7 had been built to sort parcels|that strange barking noise they called "laughing"|slipped on one|the whole warehouse roared with laughter|sorted parcels with a little more bounce
The Romans in Britain|In AD 43|so that soldiers could march quickly from place to place|led a rebellion and burned several towns|to protect Roman Britain from tribes in the north|led a rebellion
The Final Whistle|the score was still one-all|Amir's legs felt like jelly.|Don't panic. Look, then shoot.|into the top corner of the net|grinning from ear to ear
The Clockmaker's Apprentice|grandfather clocks like sentries along the walls|Not until you are ready|the whole town set its watches by that clock|Edie hesitated.|the patience she had learned|Every one of them ticked
Plastic in the Ocean|around 450 years to break down|Turtles mistake floating plastic bags for jellyfish|smaller and smaller pieces called microplastics|there is reason for hope|Surely the least we can do is stop filling it with rubbish?|Surely the least we can do is stop filling it with rubbish?
The Endurance|to be the first to cross the frozen continent on foot|it slowly squeezed the ship until its timbers cracked|the bleak, uninhabited Elephant Island|Knowing no one would ever find them there|Shackleton refused to give up.|Not a single life was lost.
The Night Train|just after midnight|there was nothing outside but darkness|Be brave. Eat the sandwiches.|the train slowed, sighed and stopped|Jonah realised he wasn't frightened any more.
The Cartographer|had drawn maps for the navy|as if he might return at any moment|rendered in his meticulous hand|He had been a man for accuracy|stepped out into the drizzle
Why Bees Matter|allowing plants to produce fruit and seeds|around a third of the food we eat|The causes are complex.|The picture is not entirely bleak.|Gardeners can plant bee-friendly flowers`.trim().split('\n').map((l) => { const [t, ...s] = l.split('|'); return [t, s]; }));
})();
