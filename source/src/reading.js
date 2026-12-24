/* reading.js — vocabulary and reading comprehension (all passages are original) */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q;
  const add = (d) => TT.skill(Object.assign({ subj: 'reading' }, d));
  const RC = 'Reading comprehension', VO = 'Vocabulary';

  /* ---------- Year R/1 sentence reading (generated) ---------- */
  const ANIMALS = [['cat', '🐱'], ['dog', '🐶'], ['fox', '🦊'], ['pig', '🐷'], ['hen', '🐔'], ['frog', '🐸'], ['duck', '🦆'], ['fish', '🐟']];
  const COLOURS = ['red', 'big', 'little', 'fat', 'sad', 'wet'];
  const SPOTS = [['on the bed', 'bed'], ['in the box', 'box'], ['on the log', 'log'], ['in the sun', 'sun'], ['on the rug', 'rug'], ['in the van', 'van']];
  add({ id: 'r.s.y0', strand: RC, y: 0, title: 'Reading simple sentences', gen: (r) => {
    const [a, e] = r.pick(ANIMALS), c = r.pick(COLOURS), [sp, thing] = r.pick(SPOTS);
    const s = `The ${c} ${a} sat ${sp}.`;
    const others = ANIMALS.filter((x) => x[0] !== a);
    if (r.chance(0.5)) return Q.mc(r, { prompt: 'Read the sentence. Who sat ' + sp + '?', say: 'Read the sentence. Who sat ' + sp + '?', big: s, bigCls: 'readsent', correct: { t: e, a }, wrong: r.sample(others, 2).map((x) => ({ t: x[1], a: x[0] })), n: 3, cls: 'emojiopts', noReadOpts: true, hint: 'Read each word. Which animal is it?', explain: s });
    return Q.mc(r, { prompt: `Read the sentence. Where did the ${a} sit?`, say: 'Read the sentence. Where did it sit?', big: s, bigCls: 'readsent', correct: sp, wrong: SPOTS.filter((x) => x[0] !== sp).map((x) => x[0]), n: 3, cls: 'words', noReadOpts: true, hint: 'Find the words after "sat".', explain: s });
  } });
  const SENTS = [
    ['Sam has a red kite. He runs fast and the kite goes up.', 'What colour is the kite?', 'red', ['blue', 'green']],
    ['Mum got a big cake. It had six candles on top.', 'How many candles were there?', 'six', ['ten', 'two']],
    ['The frog jumped into the pond. Splash! It swam to a lily pad.', 'Where did the frog jump?', 'into the pond', ['into a box', 'onto a bus']],
    ['Zoe lost her hat in the park. Her dog found it under a bench.', 'Who found the hat?', 'the dog', ['Zoe', 'Mum']],
    ['It was cold, so Ben put on his coat and his hat.', 'Why did Ben put on his coat?', 'It was cold.', ['It was hot.', 'It was raining.']],
    ['The hen sat on her eggs. One day, three chicks came out.', 'How many chicks came out?', 'three', ['one', 'five']],
    ['Dad and I went to the shop. We got milk and bread.', 'What did they get?', 'milk and bread', ['jam and cake', 'sweets']],
    ['A big ship sailed on the sea. The wind was strong and the sails were full.', 'What was strong?', 'the wind', ['the ship', 'the sea']],
    ['Pip the puppy dug a hole in the garden. He hid his bone in it.', 'What did Pip hide?', 'his bone', ['his ball', 'a shoe']],
    ['The owl sleeps in the day. At night it hunts for food.', 'When does the owl hunt?', 'at night', ['in the morning', 'at lunch']],
  ].concat(TT.MORE.SENTS);
  add({ id: 'r.s.y1', strand: RC, y: 1, title: 'Reading short sentences', gen: (r) => {
    const [t, q, a, w] = r.pick(SENTS);
    return Q.mc(r, { prompt: q, big: t, bigCls: 'readsent', say: 'Read the sentences. ' + q, correct: a, wrong: w, n: 3, cls: 'words', noReadOpts: true, hint: 'Read it again. The answer is in the words.', explain: t });
  } });

  /* ---------- passages ---------- */
  const P = [];
  const passage = (y, title, kind, text, qs) => P.push({ y, title, kind, text: text.trim().replace(/\n\s+/g, '\n'), qs });

  // Year 1
  passage(1, 'The Big Red Bus', 'story', `
    Sam got on the big red bus with Gran.
    They sat at the top. Sam could see the shops and the park.
    "Look, Gran! I can see our house!" said Sam.
    Gran smiled. "Ring the bell, Sam. This is our stop."`, [
    ['Who got on the bus with Sam?', 'Gran', ['Mum', 'Dad', 'his friend']],
    ['What colour was the bus?', 'red', ['blue', 'green', 'yellow']],
    ['Where did they sit?', 'at the top', ['at the back', 'by the door', 'on the floor']],
    ['Why did Gran tell Sam to ring the bell?', 'It was their stop.', ['The bus was too fast.', 'Sam was sad.', 'It was raining.']],
  ]);
  passage(1, 'Pip the Puppy', 'story', `
    Pip is a little brown puppy.
    He likes to dig in the mud. He likes to chase his tail.
    One day Pip saw a cat on the wall. He barked and barked.
    The cat just yawned and went to sleep.`, [
    ['What colour is Pip?', 'brown', ['black', 'white', 'grey']],
    ['Where did Pip see the cat?', 'on the wall', ['in the house', 'in a tree', 'on the bed']],
    ['What did Pip do when he saw the cat?', 'He barked.', ['He slept.', 'He ran away.', 'He ate.']],
    ['How did the cat feel about Pip barking?', 'It did not care.', ['It was scared.', 'It was angry.', 'It wanted to play.']],
  ]);
  passage(1, 'Frogs', 'information', `
    Frogs live near ponds.
    A frog starts life as a tiny egg in the water.
    The egg turns into a tadpole. A tadpole has a tail and swims.
    Then it grows legs and turns into a frog.
    Frogs can jump a long way!`, [
    ['Where do frogs live?', 'near ponds', ['in trees', 'in the sea', 'in caves']],
    ['What does a frog egg turn into?', 'a tadpole', ['a fish', 'a duck', 'a snail']],
    ['What does a tadpole have?', 'a tail', ['wings', 'a shell', 'fur']],
    ['What can frogs do a long way?', 'jump', ['fly', 'run', 'sing']],
  ]);
  passage(1, 'The Lost Hat', 'story', `
    It was a windy day. Mia had a new pink hat.
    Whoosh! The wind took the hat up, up and away.
    It landed in a tree. Mia was sad.
    Then a bird sat in the hat. "It is a nest now," said Mia, and she laughed.`, [
    ['What was the weather like?', 'windy', ['sunny', 'snowy', 'foggy']],
    ['What colour was the hat?', 'pink', ['red', 'blue', 'green']],
    ['Where did the hat land?', 'in a tree', ['in a pond', 'on a car', 'on the roof']],
    ['Why did Mia laugh at the end?', 'A bird used her hat as a nest.', ['She got her hat back.', 'The wind stopped.', 'She found a new hat.']],
  ]);
  passage(1, 'Rain', 'information', `
    Rain comes from clouds.
    When clouds get full of water, the water falls as rain.
    Plants need rain to grow. Animals drink rain water too.
    After the rain, you might see a rainbow in the sky.`, [
    ['Where does rain come from?', 'clouds', ['the sun', 'the sea', 'trees']],
    ['What do plants need to grow?', 'rain', ['snow', 'wind', 'night']],
    ['What might you see after rain?', 'a rainbow', ['the moon', 'a star', 'snow']],
  ]);

  // Year 2
  passage(2, 'The Snowman Who Wanted to Fly', 'story', `
    In the corner of the garden stood a snowman called Stan. Every morning he watched the birds swoop and dive across the sky.
    "I wish I could fly like them," Stan sighed.
    One frosty night, a robin landed on his carrot nose. "Why so glum?" she chirped.
    "I want to see the world from up high," said Stan.
    The robin thought for a moment. Then she called all her friends. Twenty birds held Stan's scarf in their beaks and flapped as hard as they could. Stan rose just a little off the ground, wobbled, and plopped back down.
    He laughed so much that his button eyes nearly fell off. "That was the best day of my life!"`, [
    ['What did Stan want to do?', 'fly', ['swim', 'dance', 'sing']],
    ['Who landed on Stan\'s nose?', 'a robin', ['a crow', 'an owl', 'a pigeon']],
    ['What does "glum" mean?', 'sad', ['cold', 'silly', 'tired']],
    ['How many birds held Stan\'s scarf?', 'twenty', ['ten', 'two', 'fifty']],
    ['How did Stan feel at the end?', 'very happy', ['cross', 'scared', 'bored']],
  ]);
  passage(2, 'How Bees Make Honey', 'information', `
    Honeybees live together in a hive. There can be thousands of bees in one hive!
    Worker bees fly from flower to flower. They drink a sweet juice called nectar.
    Back at the hive, the bees put the nectar into little wax holes called cells. They flap their wings to dry it out. Slowly, the nectar turns into thick, golden honey.
    Bees eat the honey in winter, when there are no flowers. Bees also help plants, because they carry pollen from one flower to another.`, [
    ['Where do honeybees live?', 'in a hive', ['in a nest', 'in a burrow', 'in a cave']],
    ['What is nectar?', 'a sweet juice in flowers', ['a kind of wax', 'a type of bee', 'a leaf']],
    ['Why do bees flap their wings over the nectar?', 'to dry it out', ['to keep warm', 'to clean it', 'to scare birds']],
    ['When do bees eat the honey?', 'in winter', ['in summer', 'every morning', 'at night only']],
    ['How do bees help plants?', 'They carry pollen between flowers.', ['They water them.', 'They eat the bugs.', 'They dig the soil.']],
  ]);
  passage(2, 'Nina\'s First Swim', 'story', `
    Nina stood at the edge of the pool. The water looked very deep and very blue. Her tummy felt full of butterflies.
    "You can do it," said her swimming teacher, Mr Lee. "I will be right next to you."
    Nina held her breath and stepped in. The water was cool and it came up to her chest. She kicked her legs and pushed with her arms, just like Mr Lee had shown her.
    By the end of the lesson she had swum all the way across the shallow end. Nina grinned. She could not wait to come back next week.`, [
    ['Where was Nina?', 'at a swimming pool', ['at the beach', 'at a lake', 'at school']],
    ['What does "her tummy felt full of butterflies" tell us?', 'She was nervous.', ['She was hungry.', 'She felt sick.', 'She was excited about insects.']],
    ['Who was Mr Lee?', 'her swimming teacher', ['her dad', 'her brother', 'the lifeguard']],
    ['How far did Nina swim?', 'across the shallow end', ['across the deep end', 'ten lengths', 'one metre']],
    ['How did Nina feel at the end?', 'proud and happy', ['scared', 'tired and cross', 'bored']],
  ]);
  passage(2, 'The Moon', 'information', `
    The Moon is the brightest thing in our night sky. It is made of rock and dust.
    The Moon does not make its own light. It shines because light from the Sun bounces off it.
    The Moon travels all the way around the Earth. This takes about four weeks.
    In 1969, two astronauts became the first people to walk on the Moon. Their footprints are still there today, because there is no wind on the Moon to blow them away.`, [
    ['What is the Moon made of?', 'rock and dust', ['cheese', 'ice', 'gas']],
    ['Why does the Moon shine?', 'Light from the Sun bounces off it.', ['It is on fire.', 'It has lamps.', 'It is made of glass.']],
    ['How long does the Moon take to go round the Earth?', 'about four weeks', ['one day', 'one year', 'one hour']],
    ['Why are the footprints still there?', 'There is no wind to blow them away.', ['Someone looks after them.', 'They are made of metal.', 'It always rains there.']],
  ]);
  passage(2, 'Grandad\'s Garden', 'story', `
    Every Saturday, Leo helped Grandad in his garden. They planted beans, dug up potatoes and pulled out weeds.
    One Saturday, Grandad gave Leo a tiny brown seed. "Plant this in a sunny spot and water it every day," he said.
    Leo did exactly that. Soon a green shoot popped up. Then it grew taller than the fence! At the top was a huge yellow flower, as big as a dinner plate.
    "A sunflower!" said Grandad. "You looked after it very well."`, [
    ['When did Leo help Grandad?', 'every Saturday', ['every Monday', 'after school', 'in the holidays']],
    ['What did Grandad give Leo?', 'a seed', ['a spade', 'a potato', 'a flower pot']],
    ['What did Leo have to do every day?', 'water it', ['dig it up', 'move it', 'sing to it']],
    ['How big was the flower?', 'as big as a dinner plate', ['as big as a coin', 'as big as a house', 'as small as a pea']],
    ['What kind of plant was it?', 'a sunflower', ['a bean', 'a rose', 'a tree']],
  ]);

  // Year 3
  passage(3, 'The Secret Door', 'story', `
    Behind the bookshelf in Aunt Rosa's attic, Kofi noticed something strange: a tiny brass keyhole, half hidden under a cobweb.
    He fetched the old key he had found in the biscuit tin and, with trembling fingers, slid it into the lock. It turned with a satisfying click. The whole bookshelf swung inwards like a door.
    Beyond it was a narrow staircase, spiralling down into darkness. A cool breeze drifted up, carrying the smell of salt and seaweed.
    Kofi switched on his torch. "Aunt Rosa," he whispered to himself, "what have you been hiding?"
    Somewhere far below, he heard the faint crash of waves.`, [
    ['Where was the keyhole?', 'behind the bookshelf in the attic', ['under the bed', 'in the kitchen', 'on the front door']],
    ['Where had Kofi found the key?', 'in the biscuit tin', ['in his pocket', 'under a rug', 'in the garden']],
    ['Why were Kofi\'s fingers "trembling"?', 'He was nervous and excited.', ['He was very cold.', 'He was angry.', 'He had hurt his hand.']],
    ['What does "spiralling" tell you about the staircase?', 'It twisted round and round.', ['It was very wide.', 'It was made of wood.', 'It went straight down.']],
    ['What do the smell and the sound suggest is at the bottom?', 'the sea', ['a kitchen', 'a garden', 'a farm']],
  ]);
  passage(3, 'Hedgehogs', 'information', `
    Hedgehogs are small mammals covered in about 5,000 sharp spines. When a hedgehog is frightened, it rolls into a tight ball so that only its spines are showing.
    Hedgehogs are nocturnal, which means they sleep during the day and come out at night. They snuffle through hedges and gardens looking for beetles, worms and slugs. This makes them very useful to gardeners!
    In winter, when food is hard to find, hedgehogs hibernate. They build a nest of leaves and sleep until spring.
    Sadly, there are fewer hedgehogs than there used to be. You can help them by leaving a small gap under your garden fence so they can travel from garden to garden.`, [
    ['What does a hedgehog do when it is frightened?', 'It rolls into a ball.', ['It runs up a tree.', 'It makes a loud noise.', 'It hides underwater.']],
    ['What does "nocturnal" mean?', 'active at night', ['very small', 'covered in spines', 'living in hedges']],
    ['Why are hedgehogs useful to gardeners?', 'They eat slugs and beetles.', ['They dig the soil.', 'They plant seeds.', 'They scare away birds.']],
    ['Why do hedgehogs hibernate in winter?', 'Food is hard to find.', ['They are too hot.', 'They are lost.', 'Their spines fall out.']],
    ['How can you help hedgehogs?', 'Leave a gap under your fence.', ['Keep them as pets.', 'Feed them bread.', 'Wake them in winter.']],
  ]);
  passage(3, 'A Letter from Camp', 'letter', `
    Dear Mum and Dad,
    Camp is brilliant! On the first day it poured with rain and our tent leaked, so Jess and I had to sleep in the dining hall with everyone else. It was like a giant sleepover.
    Yesterday we went canoeing on the lake. I fell in twice, but the water was not too cold and the instructor said I was very brave. Today we are building rafts out of barrels and rope. My team has named ours "The Unsinkable".
    The food is not as nice as yours, Dad. I miss your pancakes.
    See you on Saturday!
    Love from Ella`, [
    ['Who wrote the letter?', 'Ella', ['Jess', 'Mum', 'Dad']],
    ['Why did they sleep in the dining hall?', 'Their tent leaked.', ['It was too hot.', 'They were scared.', 'It was a party.']],
    ['How many times did Ella fall in the lake?', 'twice', ['once', 'three times', 'not at all']],
    ['Why might the team have called the raft "The Unsinkable"?', 'They hope it will not sink.', ['It is very heavy.', 'It is made of stone.', 'It has already sunk.']],
    ['What does Ella miss?', 'Dad\'s pancakes', ['her bed', 'her dog', 'school']],
  ]);
  passage(3, 'The Great Pyramid', 'information', `
    Over 4,500 years ago, the ancient Egyptians built the Great Pyramid of Giza. It was a tomb for a king, called a pharaoh, whose name was Khufu.
    The pyramid is made from more than two million blocks of stone. Some of them weigh as much as an elephant! Historians think that thousands of skilled workers spent about twenty years building it. They probably used ramps, sledges and ropes to drag the heavy blocks into place.
    For nearly 4,000 years, the Great Pyramid was the tallest building made by people anywhere in the world.`, [
    ['What was the Great Pyramid built for?', 'as a tomb for a pharaoh', ['as a palace', 'as a temple for animals', 'as a school']],
    ['What was the pharaoh\'s name?', 'Khufu', ['Giza', 'Egypt', 'Cleopatra']],
    ['About how long did it take to build?', 'twenty years', ['two years', 'two hundred years', 'one year']],
    ['Why does the writer compare a block to an elephant?', 'to show how heavy some blocks are', ['because elephants built it', 'to show the block was grey', 'because it had a trunk']],
    ['What does "skilled" mean?', 'good at their job', ['very tall', 'very tired', 'paid a lot']],
  ]);
  passage(3, 'The Storm', 'poem', `
    The wind is a wolf on the hill tonight,
    it howls at the door and it bites at the light.
    The rain drums hard on the window pane,
    tap-tap, rat-a-tat, again and again.
    The old oak groans and the shutters bang,
    the chimney whistles a song it once sang.
    But I am snug in my blanket nest,
    while the storm runs on and the house holds fast.`, [
    ['What is the wind compared to?', 'a wolf', ['a dog', 'a drum', 'a song']],
    ['Which words copy the sound of the rain?', 'tap-tap, rat-a-tat', ['groans and bangs', 'snug and nest', 'howls at the door']],
    ['What does "snug" mean?', 'warm and cosy', ['scared', 'wet', 'awake']],
    ['How does the speaker feel?', 'safe and comfortable', ['terrified', 'angry', 'lonely']],
    ['What is the old oak?', 'a tree', ['a door', 'a person', 'a chimney']],
  ]);
  passage(3, 'Market Day', 'story', `
    On the first Saturday of every month, the town square filled with stalls. There was a cheese stall, a flower stall and a man who sold nothing but hats.
    Priya had saved her pocket money for weeks. She had exactly four pounds in her purse and she knew exactly what she wanted: a little wooden fox from the toy stall.
    But when she reached the stall, the fox had gone. Priya's heart sank.
    "Looking for this?" asked the stallholder, lifting the fox from under the counter. "I kept it back. I saw you looking at it last month." Priya beamed and handed over her four pounds.`, [
    ['How often was market day?', 'once a month', ['every day', 'once a year', 'every week']],
    ['How much money did Priya have?', 'four pounds', ['ten pounds', 'one pound', 'forty pence']],
    ['What does "Priya\'s heart sank" mean?', 'She felt disappointed.', ['She felt ill.', 'She fell over.', 'She was excited.']],
    ['Why had the stallholder kept the fox back?', 'He had seen Priya looking at it.', ['It was broken.', 'Nobody wanted it.', 'He wanted to keep it.']],
    ['What does "beamed" mean here?', 'smiled widely', ['shone a light', 'cried', 'shouted']],
  ]);

  // Year 4
  passage(4, 'The Lighthouse Keeper\'s Daughter', 'story', `
    Every evening at sunset, Morwenna climbed the one hundred and twelve steps of the lighthouse to help her father light the great lamp. From the top she could see the whole bay, the fishing boats bobbing like toys and the jagged rocks that the lamp warned them about.
    One stormy night her father was ill in bed with a fever. The wind screamed around the tower and rain lashed the windows. Morwenna knew the fishing boats were still out at sea.
    She took a deep breath, picked up the heavy lantern and began to climb. Her legs ached by the fiftieth step and her hands shook as she struck the match. But at last the lamp blazed, sweeping its golden beam across the black water.
    An hour later, one by one, the little boats crept safely into the harbour.`, [
    ['How many steps did the lighthouse have?', '112', ['100', '50', '120']],
    ['What did the lamp warn the boats about?', 'the jagged rocks', ['other boats', 'the fog', 'big fish']],
    ['Why did Morwenna have to light the lamp alone?', 'Her father was ill.', ['Her father was at sea.', 'She wanted to show off.', 'The lamp was broken.']],
    ['Which word shows the rain was very heavy?', 'lashed', ['bobbing', 'crept', 'blazed']],
    ['"Fishing boats bobbing like toys" is an example of a...', 'simile', ['metaphor', 'question', 'rhyme']],
    ['What does the ending tell us?', 'Morwenna saved the fishermen.', ['The boats sank.', 'Her father lit the lamp.', 'The storm got worse.']],
  ]);
  passage(4, 'Volcanoes', 'information', `
    Deep beneath our feet, the Earth is incredibly hot. In places, it is so hot that rock melts into a thick liquid called magma.
    A volcano forms where magma pushes up through a weak spot in the Earth's crust. When the pressure becomes too great, the volcano erupts. Magma that reaches the surface is called lava. It can be hotter than 1,000°C!
    Not all volcanoes are dangerous all the time. An active volcano has erupted recently or may erupt soon. A dormant volcano is "sleeping": it has not erupted for a long time but could erupt again. An extinct volcano is not expected to erupt ever again.
    Surprisingly, many people live close to volcanoes. The ash from old eruptions makes the soil very good for growing crops.`, [
    ['What is magma?', 'melted rock under the ground', ['a kind of cloud', 'cold rock', 'a type of volcano']],
    ['What is magma called when it reaches the surface?', 'lava', ['ash', 'crust', 'steam']],
    ['What is a dormant volcano?', 'one that has not erupted for a long time but could', ['one that is erupting now', 'one that will never erupt', 'one under the sea']],
    ['Why do many people live near volcanoes?', 'The soil is good for crops.', ['It is always warm.', 'Lava is useful.', 'There is no rain.']],
    ['What does "erupts" mean?', 'bursts out', ['cools down', 'falls asleep', 'grows taller']],
  ]);
  passage(4, 'The Robot Who Learned to Laugh', 'story', `
    Unit 7 had been built to sort parcels, and it was very good at it. It could sort ten thousand parcels an hour without making a single mistake. But Unit 7 had never understood why the humans in the warehouse made that strange barking noise they called "laughing".
    One afternoon, a parcel split open and out tumbled hundreds of rubber ducks. They bounced across the floor, squeaking. A worker called Dan slipped on one, slid all the way down the conveyor belt and landed in a pile of bubble wrap.
    Everyone froze. Then Dan sat up with a rubber duck on his head, and the whole warehouse roared with laughter.
    Something odd happened inside Unit 7's circuits. A tiny light flickered. A sound came out of its speaker that it had never made before: "Ha... ha... HA!"
    From that day on, the workers swore Unit 7 sorted parcels with a little more bounce.`, [
    ['What was Unit 7\'s job?', 'sorting parcels', ['making ducks', 'cleaning floors', 'driving lorries']],
    ['What did Unit 7 not understand?', 'why people laughed', ['how to sort parcels', 'what ducks were', 'how to talk']],
    ['What made Dan slip?', 'a rubber duck', ['bubble wrap', 'a wet floor', 'a parcel']],
    ['What does "roared with laughter" mean?', 'laughed very loudly', ['shouted angrily', 'laughed quietly', 'made a lion noise']],
    ['What is the main message of the story?', 'Funny moments can be shared by everyone, even a robot.', ['Robots are dangerous.', 'Rubber ducks are useful.', 'Work should be serious.']],
  ]);
  passage(4, 'The Romans in Britain', 'information', `
    In AD 43, the Roman army invaded Britain. The Romans came from Italy and ruled a huge empire. They stayed in Britain for almost four hundred years.
    The Romans changed Britain in many ways. They built long, straight roads so that soldiers could march quickly from place to place. They built towns with public baths, where people went to wash, relax and meet friends. Many British towns, such as London, began as Roman towns.
    Not everyone welcomed the Romans. In AD 60, Queen Boudicca of the Iceni tribe led a rebellion and burned several towns. In the end, however, the Romans defeated her army.
    In AD 122, the Emperor Hadrian ordered a wall to be built across the north of England to protect Roman Britain from tribes in the north. Parts of Hadrian's Wall can still be seen today.`, [
    ['When did the Romans invade Britain?', 'AD 43', ['AD 122', 'AD 60', 'AD 400']],
    ['Why did the Romans build straight roads?', 'so soldiers could march quickly', ['to make them pretty', 'to grow crops', 'for horse races']],
    ['Who was Boudicca?', 'a queen who led a rebellion', ['a Roman emperor', 'a Roman soldier', 'a builder']],
    ['Why was Hadrian\'s Wall built?', 'to protect Roman Britain from northern tribes', ['to keep animals in', 'as a road', 'to mark a town']],
    ['What does "rebellion" mean?', 'a fight against the people in charge', ['a big party', 'a building', 'a long journey']],
  ]);
  passage(4, 'The Final Whistle', 'story', `
    With two minutes left, the score was still one-all. Amir's legs felt like jelly. He had run up and down the muddy pitch all afternoon, and his new boots were caked in mud.
    Then the ball came to him. He looked up. The goalkeeper was off his line. Amir remembered what Coach had said at half-time: "Don't panic. Look, then shoot."
    He looked. He shot. The ball curled through the air, over the goalkeeper's fingertips, and into the top corner of the net.
    For a moment there was silence. Then his whole team came running, shouting his name. As the final whistle blew, Amir lay on his back in the mud, staring at the grey sky, grinning from ear to ear.`, [
    ['What was the score with two minutes left?', 'one-all', ['two-one', 'nil-nil', 'one-nil']],
    ['What does "his legs felt like jelly" mean?', 'His legs were very tired and weak.', ['His legs were cold.', 'He had hurt his legs.', 'He was eating jelly.']],
    ['What advice had Coach given?', '"Don\'t panic. Look, then shoot."', ['"Run faster."', '"Pass the ball."', '"Stay in defence."']],
    ['Where did the ball go?', 'into the top corner of the net', ['over the bar', 'to the goalkeeper', 'out of the pitch']],
    ['How did Amir feel at the end?', 'delighted', ['disappointed', 'angry', 'worried']],
  ]);

  // Year 5
  passage(5, 'The Clockmaker\'s Apprentice', 'story', `
    The workshop on Quill Lane was crammed with clocks: grandfather clocks like sentries along the walls, cuckoo clocks above the door, and tiny pocket watches lying open on the bench like silver shells. Every one of them ticked, and the room hummed with their quiet, restless heartbeat.
    Edie had been Master Hobb's apprentice for nearly a year, yet he had never let her touch the great brass clock in the window. "Not until you are ready," he would say, his eyes twinkling behind his spectacles.
    Then, one grey morning, the brass clock stopped. Master Hobb was away in the city. Customers began to gather outside, peering anxiously through the glass; the whole town set its watches by that clock.
    Edie hesitated. She thought of the hundreds of tiny gears she had cleaned, the springs she had wound, the patience she had learned. Slowly, she opened the case. Inside, a single gear had slipped from its place. With steady hands and a pair of tweezers, she eased it back.
    The clock gave a soft click, and began to tick once more. Outside, someone cheered.`, [
    ['What does the writer compare the grandfather clocks to?', 'sentries (guards)', ['silver shells', 'heartbeats', 'birds']],
    ['Why had Edie never touched the brass clock?', 'Master Hobb said she was not ready.', ['It was too high.', 'It was broken.', 'She did not like it.']],
    ['Why were the customers anxious?', 'The town relied on the clock for the time.', ['They wanted to buy it.', 'It was raining.', 'Master Hobb was ill.']],
    ['What does "hesitated" mean?', 'paused because she was unsure', ['ran away', 'shouted for help', 'laughed']],
    ['What helped Edie fix the clock?', 'the skills and patience she had learned', ['a book of instructions', 'Master Hobb on the phone', 'a customer']],
    ['What is the "restless heartbeat" of the room?', 'the ticking of the clocks', ['Edie\'s nerves', 'the customers', 'the rain']],
  ]);
  passage(5, 'Plastic in the Ocean', 'persuasive', `
    Every minute of every day, the equivalent of a rubbish lorry full of plastic ends up in the ocean. This plastic does not simply disappear. A plastic bottle can take around 450 years to break down, and even then it only breaks into smaller and smaller pieces called microplastics.
    Sea creatures are suffering as a result. Turtles mistake floating plastic bags for jellyfish, their favourite food. Seabirds feed bottle tops to their chicks. Tiny microplastics have even been found inside fish that people eat.
    However, there is reason for hope. Many countries now charge for plastic bags, and in the UK the number of single-use bags given out by large shops has fallen dramatically. Beach cleans, refill shops and reusable bottles all make a real difference.
    The ocean gives us food, oxygen and some of the most beautiful sights on Earth. Surely the least we can do is stop filling it with rubbish?`, [
    ['About how long can a plastic bottle take to break down?', '450 years', ['45 years', '4 years', '4,500 years']],
    ['Why do turtles eat plastic bags?', 'They mistake them for jellyfish.', ['They like the taste.', 'They are very hungry.', 'They use them for nests.']],
    ['What are microplastics?', 'very small pieces of plastic', ['plastic bottles', 'tiny fish', 'a type of bag']],
    ['Which word shows the writer has a positive view about change?', 'hope', ['suffering', 'rubbish', 'mistake']],
    ['What is the writer trying to do?', 'persuade readers to stop polluting the ocean', ['sell plastic bottles', 'tell a funny story', 'explain how to swim']],
    ['The last sentence is a rhetorical question. What does that mean?', 'a question asked to make a point, not to get an answer', ['a question with no question mark', 'a question that rhymes', 'a question for the teacher']],
  ]);
  passage(5, 'The Endurance', 'information', `
    In 1914, the explorer Ernest Shackleton set sail for Antarctica in a ship called Endurance. His plan was daring: to be the first to cross the frozen continent on foot.
    But the expedition never reached land. In the Weddell Sea, Endurance became trapped in thick pack ice. For months the crew waited, hoping the ice would release them. Instead, it slowly squeezed the ship until its timbers cracked. In November 1915, Endurance sank beneath the ice.
    The 28 men camped on the drifting ice floes and later rowed three small lifeboats to the bleak, uninhabited Elephant Island. Knowing no one would ever find them there, Shackleton and five companions sailed one tiny boat around 1,300 kilometres across some of the roughest seas in the world to the island of South Georgia. Then they crossed its icy mountains on foot to reach a whaling station.
    Shackleton refused to give up. After several failed attempts, he returned to Elephant Island in August 1916 and rescued every one of his men. Not a single life was lost.`, [
    ['What was Shackleton\'s original plan?', 'to cross Antarctica on foot', ['to find a new island', 'to catch whales', 'to sail around the world']],
    ['What happened to Endurance?', 'It was crushed by ice and sank.', ['It hit a rock.', 'It reached Antarctica.', 'It was sold.']],
    ['What does "uninhabited" mean?', 'with nobody living there', ['very cold', 'very small', 'full of animals']],
    ['Why did Shackleton sail to South Georgia?', 'No one would find them on Elephant Island.', ['He wanted to explore it.', 'His ship was there.', 'It was warmer.']],
    ['Which word best describes Shackleton in this text?', 'determined', ['careless', 'lazy', 'unlucky']],
    ['How many of the 28 men survived?', 'all of them', ['half of them', 'six', 'none']],
  ]);
  passage(5, 'The Night Train', 'story', `
    The train left the city just after midnight. Jonah pressed his forehead against the cold window and watched the lights shrink away until there was nothing outside but darkness and his own pale reflection staring back.
    He had never travelled alone before. In his pocket was a crumpled ticket and a note in his mother's handwriting: Grandma will meet you at the station. Be brave. Eat the sandwiches.
    Somewhere in the night the train slowed, sighed and stopped. Nobody got on. Nobody got off. A single lamp lit an empty platform, and an owl watched from a fence post with enormous, unblinking eyes.
    Jonah realised he wasn't frightened any more. The rhythm of the wheels, the gentle rocking, the hush of the sleeping carriage: it all felt like being carried somewhere safe. He unwrapped a sandwich, smiled at the owl, and waited for morning.`, [
    ['When did the train leave?', 'just after midnight', ['at dawn', 'at lunchtime', 'in the evening']],
    ['Why did Jonah see his own reflection?', 'It was dark outside.', ['The window was a mirror.', 'He was on the platform.', 'It was raining.']],
    ['What does the note suggest about Jonah\'s mother?', 'She cares about him.', ['She is cross with him.', 'She forgot him.', 'She is on the train.']],
    ['"The train slowed, sighed and stopped." What technique is this?', 'personification', ['simile', 'rhyme', 'alliteration only']],
    ['How do Jonah\'s feelings change?', 'from nervous to calm', ['from happy to sad', 'from calm to scared', 'they do not change']],
  ]);

  // Year 6 (stretch)
  passage(6, 'The Cartographer', 'story', `
    Isolde's grandfather had drawn maps for the navy for forty years, and his study still smelled of ink and pipe smoke. After the funeral, the family left the room exactly as it was, as if he might return at any moment and pick up his pen.
    It was Isolde, rummaging for a pencil, who found the map that did not belong. It showed their own village, every lane and hedge rendered in his meticulous hand, but in the corner of Fenwick's field, where Isolde knew there was nothing but nettles, he had drawn a small door, and beside it, in his tiny, slanting capitals, the words: FOR ISOLDE, WHEN SHE IS CURIOUS ENOUGH.
    She stared at it for a long time. Her grandfather had never been a man for jokes. He had been a man for accuracy, for measurement, for truth. If he had drawn a door, then somewhere in Fenwick's field there was a door.
    Isolde folded the map, pulled on her boots, and stepped out into the drizzle.`, [
    ['What was the grandfather\'s job?', 'drawing maps for the navy', ['farming', 'building doors', 'writing stories']],
    ['Why did the family leave the study as it was?', 'They were not ready to accept he had gone.', ['They were too busy.', 'They did not like the room.', 'It was locked.']],
    ['What does "meticulous" suggest about how he drew?', 'with great care and precision', ['quickly and roughly', 'in bright colours', 'very large']],
    ['Why does Isolde believe the door is real?', 'Her grandfather valued accuracy and was not a joker.', ['She has seen it before.', 'Fenwick told her.', 'The map is new.']],
    ['What does the final sentence show about Isolde?', 'She is curious and determined.', ['She is scared of the rain.', 'She is going home.', 'She does not believe the map.']],
  ]);
  passage(6, 'Why Bees Matter', 'information', `
    It is easy to think of bees simply as makers of honey, but their real value to humans is far greater. As bees move between flowers, they carry pollen, allowing plants to produce fruit and seeds. Scientists estimate that around a third of the food we eat depends, at least in part, on pollinators such as bees.
    In recent decades, however, many bee species have declined. The causes are complex. Loss of wildflower meadows has reduced the food available to bees; certain pesticides can harm them; and diseases and changing weather patterns add further pressure.
    The picture is not entirely bleak. Gardeners can plant bee-friendly flowers such as lavender and foxgloves, leave patches of grass uncut, and avoid harmful chemicals. Some farmers now leave wildflower strips at the edges of their fields. Small actions, multiplied across thousands of gardens and farms, could make a significant difference.`, [
    ['According to the text, what is the bees\' greatest value to humans?', 'pollinating plants that produce food', ['making honey', 'eating pests', 'making wax']],
    ['About how much of our food depends partly on pollinators?', 'a third', ['all of it', 'a tenth', 'half']],
    ['Which is NOT given as a cause of bee decline?', 'too much honey being collected', ['loss of meadows', 'pesticides', 'disease']],
    ['What does "the picture is not entirely bleak" mean?', 'There is still some hope.', ['The photo is colourful.', 'Things are hopeless.', 'The bees are invisible.']],
    ['What is the main purpose of the final paragraph?', 'to suggest ways people can help', ['to describe how honey is made', 'to argue bees are dangerous', 'to list types of bee']],
  ]);

  // add the proof snippets to the first passages, then the second set (passages.js)
  P.forEach((p) => { const l = TT.PASSAGE_LOOK[p.title] || []; p.qs = p.qs.map((q, i) => [q[0], q[1], q[2], l[i] || '']); });
  P.push(...TT.PASSAGES_MORE);
  TT.PASSAGES = P;
  const byY = {};
  P.forEach((p) => (byY[p.y] = byY[p.y] || []).push(p));
  const passageQs = (r, p, k) => {
    const qs = r.sample(p.qs, Math.min(k, p.qs.length));
    return qs.map(([q, a, w, look]) => Q.mc(r, { prompt: q, passage: { title: p.title, kind: p.kind, text: p.text }, correct: a, wrong: w, n: 4, cls: 'sentences', hint: 'Look back at the text. Find the part that the question is about.', explain: `Answer: ${a}`, look }));
  };
  [1, 2, 3, 4, 5, 6].forEach((y) => add({ id: 'r.p.y' + y, strand: RC, y, title: `${TT.yearName(y)} reading passages`, passages: byY[y].length, gen: (r) => passageQs(r, r.pick(byY[y]), y <= 1 ? 3 : y <= 2 ? 3 : 4) }));
  TT.passageQs = passageQs;
  TT.passagesFor = (y) => byY[y] || [];

  /* ---------- vocabulary ---------- */
  const OPP1 = 'hot-cold big-small up-down happy-sad fast-slow open-closed day-night wet-dry full-empty old-new light-dark in-out top-bottom loud-quiet hard-soft tall-short'.split(' ').map((x) => x.split('-')).concat(TT.MORE.OPP1);
  const SYN2 = 'big-large small-little happy-glad quick-fast shout-yell begin-start close-shut angry-cross scared-afraid jump-leap sleepy-tired giggle-laugh wet-damp kind-nice'.split(' ').map((x) => x.split('-')).concat(TT.MORE.SYN2);
  const SYN3 = 'brave-courageous enormous-huge silent-quiet furious-angry delighted-pleased ancient-old rapid-quick weary-tired timid-shy stroll-walk grin-smile gloomy-dark tiny-minute peculiar-strange shiver-tremble chuckle-laugh enormous-gigantic hurry-rush'.split(' ').map((x) => x.split('-')).concat(TT.MORE.SYN3);
  const ANT3 = 'generous-mean ancient-modern victory-defeat increase-decrease arrive-depart polite-rude shallow-deep permanent-temporary cautious-reckless include-exclude scarce-plentiful tidy-messy accept-refuse hero-villain'.split(' ').map((x) => x.split('-')).concat(TT.MORE.ANT3);
  const SYN5 = 'abundant-plentiful reluctant-unwilling vivid-bright obstinate-stubborn frail-weak conceal-hide diminish-reduce hostile-unfriendly meticulous-careful ominous-threatening tranquil-calm vacant-empty fragile-delicate candid-honest frugal-thrifty lethargic-sluggish benevolent-kind prosperous-wealthy jubilant-joyful feeble-weak'.split(' ').map((x) => x.split('-')).concat(TT.MORE.SYN5);
  const ANT5 = 'abundant-scarce reluctant-eager vivid-dull hostile-friendly conceal-reveal diminish-increase transparent-opaque frugal-wasteful tranquil-turbulent humble-arrogant optimistic-pessimistic ascend-descend expand-contract artificial-natural novice-expert'.split(' ').map((x) => x.split('-')).concat(TT.MORE.ANT5);
  // words close enough in meaning that they must not be offered as a wrong answer beside each other
  const NEAR = ['happy glad cheerful joyful jubilant elated overjoyed delighted pleased', 'big large enormous huge gigantic vast immense colossal great', 'small little tiny minute short brief thin slender', 'quick fast rapid swift hasty hurried hurry rush', 'angry cross furious annoyed irritated hostile unfriendly', 'quiet silent peaceful calm tranquil', 'weak feeble frail fragile delicate', 'afraid scared timid shy fearful', 'tired weary sleepy lethargic sluggish', 'sad unhappy gloomy dark', 'wet damp soaked drenched', 'cold chilly', 'hide conceal vanish disappear', 'gather collect assemble build construct', 'aid assist help repair mend fix', 'laugh giggle chuckle smile grin', 'kind nice beautiful pretty benevolent', 'begin start commence', 'end finish stop cease shut close', 'odd strange peculiar', 'rich wealthy prosperous', 'shout yell shriek scream', 'brave bold courageous', 'old ancient', 'victory triumph success', 'defeat failure', 'increase expand grow', 'decrease shrink contract diminish reduce', 'cautious careful', 'reckless careless', 'scarce rare', 'plentiful common abundant', 'artificial fake', 'natural genuine', 'up over top', 'down under bottom', 'hard rough', 'soft smooth', 'reveal admit', 'modern new', 'eager', 'many lots plentiful'].map((s) => s.split(' '));
  const near = (a, b) => a === b || NEAR.some((g) => g.includes(a) && g.includes(b));
  TT.nearWords = near;
  const pairQ = (r, list, kind, hint) => {
    const [a, b] = r.pick(list), flip = r.chance(0.5), w = flip ? b : a, ans = flip ? a : b;
    const others = r.shuffle(list.filter((x) => !x.includes(w) && !x.includes(ans))).map((x) => r.shuffle(x).find((y) => !near(y, ans) && (kind === 'opp' || !near(y, w)))).filter(Boolean);
    return Q.mc(r, { prompt: `Which word means ${kind === 'opp' ? 'the opposite of' : 'the same as'} "${w}"?`, correct: ans, wrong: r.sample(others, 3), n: 4, cls: 'words', hint, explain: `"${w}" and "${ans}" are ${kind === 'opp' ? 'opposites' : 'synonyms (they mean nearly the same)'}.` });
  };
  add({ id: 'r.v.opp1', strand: VO, y: 1, title: 'Opposites', gen: (r) => pairQ(r, OPP1, 'opp', 'Opposites mean completely different things, like hot and cold.') });
  add({ id: 'r.v.syn2', strand: VO, y: 2, title: 'Words that mean the same', gen: (r) => pairQ(r, SYN2, 'syn', 'A synonym is a word that means the same, or nearly the same.') });
  add({ id: 'r.v.syn3', strand: VO, y: 3, title: 'Synonyms', gen: (r) => pairQ(r, SYN3, 'syn', 'Try each word in a sentence. Which one means the same?') });
  add({ id: 'r.v.ant3', strand: VO, y: 3, title: 'Antonyms', gen: (r) => pairQ(r, ANT3, 'opp', 'An antonym is a word with the opposite meaning.') });
  const MEAN4 = [['The path was so narrow that we had to walk in single file.', 'narrow', 'not wide', ['very long', 'slippery', 'dark']], ['The cake was delicious, so I had another slice.', 'delicious', 'tasting very nice', ['very big', 'burnt', 'expensive']], ['The puppy was exhausted after the long walk.', 'exhausted', 'very tired', ['excited', 'hungry', 'muddy']], ['She was reluctant to jump into the cold water.', 'reluctant', 'not wanting to', ['happy to', 'too small to', 'quick to']], ['The ancient castle had crumbling walls.', 'ancient', 'very old', ['very tall', 'very new', 'very cold']], ['He peered into the dark cupboard.', 'peered', 'looked closely', ['shouted', 'climbed', 'ran']], ['The audience applauded at the end of the show.', 'applauded', 'clapped', ['left', 'laughed', 'slept']], ['The village was deserted; everyone had gone.', 'deserted', 'empty of people', ['full of sand', 'very hot', 'noisy']], ['The thief tried to conceal the jewels in his coat.', 'conceal', 'hide', ['sell', 'polish', 'drop']], ['The athlete was victorious in the final race.', 'victorious', 'the winner', ['injured', 'the slowest', 'late']], ['The fog was so dense we could barely see.', 'dense', 'thick', ['thin', 'cold', 'bright']], ['The kitten was timid and hid under the sofa.', 'timid', 'shy and nervous', ['brave', 'naughty', 'hungry']]].concat(TT.MORE.MEAN4);
  add({ id: 'r.v.meaning4', strand: VO, y: 4, title: 'Working out word meanings', gen: (r) => { const [s, w, a, ws] = r.pick(MEAN4); return Q.mc(r, { prompt: `What does "${w}" mean in this sentence?`, sub: s, correct: a, wrong: ws, n: 4, cls: 'sentences', hint: 'Read the whole sentence. The other words give you clues.', explain: `"${w}" means ${a}.` }); } });
  const FIG = [['The stars were diamonds in the sky.', 'metaphor'], ['She ran as fast as a cheetah.', 'simile'], ['The wind whispered through the trees.', 'personification'], ['His heart was a drum, pounding in his chest.', 'metaphor'], ['The snow was like a soft white blanket.', 'simile'], ['The old car groaned up the hill.', 'personification'], ['The classroom was a zoo.', 'metaphor'], ['He was as brave as a lion.', 'simile'], ['The sun smiled down on us.', 'personification'], ['Her voice was like honey.', 'simile'], ['Time is a thief.', 'metaphor'], ['The leaves danced in the breeze.', 'personification']].concat(TT.MORE.FIG);
  add({ id: 'r.f.figurative', strand: VO, y: 4, title: 'Similes, metaphors and personification', gen: (r) => { const [s, a] = r.pick(FIG); return Q.mc(r, { prompt: 'What technique is used here?', sub: s, correct: a, wrong: ['simile', 'metaphor', 'personification'], n: 3, sort: 'keep', cls: 'words', hint: 'A simile uses "like" or "as". A metaphor says something IS something else. Personification gives human actions to things.', explain: `"${s}" is a ${a}.` }); } });
  add({ id: 'r.v.syn5', strand: VO, y: 5, title: 'Harder synonyms', gen: (r) => pairQ(r, SYN5, 'syn', 'Think of a sentence using the word. Which option could replace it?') });
  add({ id: 'r.v.ant5', strand: VO, y: 5, title: 'Harder antonyms', gen: (r) => pairQ(r, ANT5, 'opp', 'Which option means the complete opposite?') });
  const IDIOM = [['It is raining cats and dogs.', 'It is raining very heavily.', ['Animals are falling from the sky.', 'It is a little bit wet.', 'The pets are outside.']], ['She let the cat out of the bag.', 'She told a secret.', ['She freed her pet.', 'She went shopping.', 'She lost her bag.']], ['That test was a piece of cake.', 'The test was very easy.', ['The test was about baking.', 'The test was tasty.', 'The test was very hard.']], ['He was over the moon.', 'He was extremely happy.', ['He was an astronaut.', 'He jumped very high.', 'He was very tired.']], ['Break a leg!', 'Good luck!', ['Be careful!', 'Run faster!', 'Go to hospital!']], ['I am feeling under the weather.', 'I feel ill.', ['I am outside in the rain.', 'I love storms.', 'I am very cold.']], ['Hold your horses.', 'Wait a moment.', ['Go horse riding.', 'Hurry up.', 'Be strong.']], ['She has a heart of gold.', 'She is very kind.', ['She is very rich.', 'She is ill.', 'She wears jewellery.']]].concat(TT.MORE.IDIOM);
  add({ id: 'r.v.idioms', strand: VO, y: 5, title: 'Idioms', gen: (r) => { const [s, a, ws] = r.pick(IDIOM); return Q.mc(r, { prompt: 'What does this saying mean?', sub: s, correct: a, wrong: ws, n: 4, cls: 'sentences', hint: 'An idiom does not mean exactly what the words say.', explain: `"${s}" means: ${a}` }); } });
})();
