/* sentences.js — simple example sentences for common primary spelling words (original writing).
   Used when a word in the school's weekly list has no sentence of its own. Each sentence contains the word. */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT;
  const RAW = `
rain|The rain made big puddles.
train|We went to the seaside on a train.
paint|I like to paint pictures.
snail|The snail had a shiny shell.
tail|The dog wagged its tail.
wait|Please wait for me at the gate.
chain|The bike chain came off.
brain|Your brain helps you think.
sail|We watched the boats sail past.
nail|Dad hit the nail with a hammer.
tree|The cat climbed up the tree.
green|The grass is green.
sleep|Babies sleep a lot.
feet|My feet are cold.
seed|I planted a seed in a pot.
week|There are seven days in a week.
sheep|The sheep ate the grass.
bee|A bee landed on the flower.
need|I need a drink of water.
queen|The queen wore a crown.
three|I have three pencils.
free|The park is free to visit.
deep|The pond is very deep.
keep|You can keep the sticker.
sweet|The cake tasted sweet.
night|The stars shine at night.
light|Turn on the light, please.
high|The kite flew high in the sky.
right|Put your right hand up.
bright|The sun is very bright.
might|It might rain later.
sight|The castle was a wonderful sight.
tight|My shoes feel tight.
boat|We rowed the boat across the lake.
coat|Put your coat on.
road|Look both ways before you cross the road.
goat|The goat ate my hat!
soap|Wash your hands with soap.
toast|I had toast for breakfast.
float|Ducks float on the water.
moon|The moon is round tonight.
spoon|Eat your soup with a spoon.
food|The food was hot.
zoo|We saw a lion at the zoo.
room|My room is very tidy.
soon|We will be home soon.
pool|We swam in the pool.
cool|The water was nice and cool.
boot|I lost my boot in the mud.
book|I read a book before bed.
look|Look at that rainbow!
good|That was a good game.
foot|I hurt my foot.
cook|Dad likes to cook pasta.
wood|We walked through the wood.
took|I took my bag to school.
car|Mum parked the car.
star|I saw a shooting star.
park|We played in the park.
farm|There are pigs on the farm.
dark|It gets dark early in winter.
hard|The test was quite hard.
card|I made a birthday card.
shark|A shark has sharp teeth.
garden|We have a swing in the garden.
arm|I hurt my arm.
fork|Eat with a knife and fork.
horse|The horse ran across the field.
storm|The storm blew the fence down.
short|My hair is short.
sport|Football is my favourite sport.
corn|The hens ate the corn.
north|The wind came from the north.
fur|The cat has soft fur.
burn|Be careful, the oven can burn you.
turn|It is your turn now.
hurt|I hurt my knee.
church|The church bells rang.
nurse|The nurse helped me.
purple|My coat is purple.
cow|The cow said moo.
now|Come here now, please.
how|How old are you?
town|We went into town.
down|The ball rolled down the hill.
brown|The bear is brown.
owl|An owl hooted in the night.
crown|The king wore a gold crown.
clown|The clown had a red nose.
flower|I picked a flower for Mum.
tower|The castle had a tall tower.
coin|I found a coin on the floor.
oil|Dad put oil in the car.
boil|Boil the water for the pasta.
soil|Plant the seeds in the soil.
join|Can I join your game?
point|It is rude to point at people.
noise|The drums made a loud noise.
near|We live near the shops.
dear|Oh dear, I spilt my drink.
year|I will be eight next year.
beard|Grandad has a white beard.
clear|The water was very clear.
fear|The brave knight had no fear.
ear|The bee buzzed in my ear.
hear|Can you hear the birds singing?
air|Birds fly through the air.
hair|I brushed my hair.
fair|We went on rides at the fair.
chair|Sit on the chair.
pair|I need a new pair of shoes.
stair|The cat sat on the bottom stair.
letter|I wrote a letter to Gran.
sister|My sister is five.
better|I feel better today.
summer|We go to the beach in summer.
winter|It snowed in winter.
hammer|Hit the nail with the hammer.
ladder|Dad climbed up the ladder.
never|I never eat sprouts.
under|The cat is under the table.
river|We threw sticks in the river.
dinner|We had fish for dinner.
day|It was a sunny day.
play|Can you come out to play?
say|What did you say?
way|Which way is the park?
stay|Can I stay up late?
tray|Carry the cups on a tray.
may|You may go out to play.
away|The bird flew away.
crayon|I drew a picture with a crayon.
out|Let's go out to play.
about|The story is about a dragon.
mouth|Open your mouth wide.
cloud|A big cloud covered the sun.
round|A ball is round.
sound|I heard a funny sound.
found|I found my lost sock.
shout|Please do not shout.
loud|The music was too loud.
ground|The leaves fell to the ground.
count|Can you count to ten?
mouse|A mouse ran across the floor.
pie|We had apple pie.
tie|Dad wore a blue tie.
lie|It is wrong to tell a lie.
cried|The baby cried all night.
tried|I tried my best.
fried|We had fried eggs for breakfast.
sea|We swam in the sea.
see|I can see a rainbow.
eat|I like to eat apples.
tea|Gran drinks a cup of tea.
read|I can read this book.
leaf|A leaf fell off the tree.
meat|The dog ate the meat.
beach|We built a sandcastle on the beach.
clean|Please clean your teeth.
dream|I had a funny dream.
team|Our team won the match.
each|Each child got a sticker.
cream|I like strawberries and cream.
boy|The boy kicked the ball.
toy|My favourite toy is a robot.
joy|She jumped for joy.
enjoy|I enjoy swimming.
girl|The girl rode her bike.
bird|A bird sang in the tree.
first|I came first in the race.
third|I came third in the race.
shirt|Dad ironed his shirt.
skirt|She wore a red skirt.
dirt|My shoes were covered in dirt.
birthday|It is my birthday today.
blue|The sky is blue.
clue|Here is a clue to help you.
glue|Stick it down with glue.
true|Is that story true?
rescue|The firefighter came to rescue the cat.
new|I have new shoes.
few|There are a few biscuits left.
grew|The plant grew very tall.
flew|The bird flew over the house.
blew|The wind blew my hat off.
chew|Chew your food slowly.
drew|I drew a picture of my dog.
threw|He threw the ball to me.
saw|I saw a fox in the garden.
paw|The dog hurt its paw.
draw|Can you draw a cat?
straw|I drank my juice with a straw.
claw|The crab has a big claw.
yawn|I yawn when I am tired.
lawn|Dad mowed the lawn.
crawl|Babies crawl before they walk.
autumn|Leaves fall off the trees in autumn.
sauce|I like tomato sauce on my chips.
when|When is lunch?
what|What is your name?
which|Which one do you want?
white|Snow is white.
whale|A whale is a huge sea animal.
wheel|The bike has a flat wheel.
while|Wait here while I get my coat.
whisper|Please whisper in the library.
phone|Mum is on the phone.
photo|We took a photo of the cake.
dolphin|A dolphin jumped out of the water.
alphabet|There are twenty-six letters in the alphabet.
elephant|An elephant has a long trunk.
make|Let's make a den.
cake|We baked a chocolate cake.
came|My friend came to play.
game|Let's play a game.
gate|Shut the gate, please.
late|Hurry up, we are late!
name|My name is on my peg.
same|We have the same shoes.
plate|Put your plate in the sink.
snake|The snake hissed.
shake|Shake the bottle before you open it.
space|Rockets fly into space.
race|I won the race.
face|Wash your face.
time|What time is it?
like|I like ice cream.
bike|I rode my bike to the park.
kite|We flew a kite on the hill.
five|I am five years old.
line|Stand in a line, please.
nine|The cat had nine kittens.
ride|Can I ride your scooter?
side|Walk on this side of the road.
slide|I went down the slide.
smile|You have a lovely smile.
hide|Let's hide behind the sofa.
prize|I won a prize.
home|It is time to go home.
bone|The dog buried a bone.
hope|I hope it is sunny tomorrow.
nose|I have a runny nose.
rope|We pulled on the rope.
note|I left a note for Dad.
stone|I threw a stone into the pond.
those|Can I have those sweets?
joke|Tell me a funny joke.
broke|I broke my pencil.
close|Please close the door.
cube|An ice cube melted in my drink.
tune|She hummed a happy tune.
huge|The giant was huge.
rude|It is rude to push.
flute|I can play the flute.
use|Can I use your rubber?
cute|The puppy is very cute.
rule|The rule is no running.
happy|I feel happy today.
funny|The clown was very funny.
sunny|It is a sunny day.
party|I am going to a party.
baby|The baby is asleep.
very|It is very cold today.
puppy|The puppy chewed my sock.
jelly|We had jelly for pudding.
family|My family went to the beach.
story|Read me a story, please.
windy|It is too windy for a picnic.
jumping|The frog was jumping in the pond.
jumped|The cat jumped onto the wall.
quicker|A car is quicker than a bike.
quickest|She was the quickest runner.
faster|Can you run faster?
fastest|The cheetah is the fastest animal.
colder|It is colder today than yesterday.
oldest|Grandad is the oldest in our family.
helping|I am helping Dad wash the car.
helped|I helped Mum with the shopping.
played|We played tag at lunchtime.
playing|The children are playing outside.
two|I have two brothers.
four|A dog has four legs.
six|I have six marbles.
seven|There are seven days in a week.
ten|I can count to ten.
eleven|There are eleven players in a football team.
twelve|There are twelve months in a year.
twenty|I have twenty stickers.
hundred|There are a hundred pages in this book.
red|The bus is red.
yellow|The sun is yellow.
orange|I ate an orange.
pink|The pig is pink.
black|The cat is black.
January|My birthday is in January.
April|It often rains in April.
June|It was hot in June.
July|We break up for the summer in July.
August|We went camping in August.
September|I started school in September.
October|Leaves fall in October.
November|Bonfire Night is in November.
December|Christmas is in December.
bridge|We walked over the bridge.
badge|I got a badge for swimming.
fudge|Gran made some fudge.
hedge|The ball went over the hedge.
edge|Don't stand near the edge.
judge|The judge gave us a gold star.
age|What age are you?
cage|The bird sat in its cage.
large|Elephants are very large.
change|I need to change my shoes.
page|Turn to the next page.
giraffe|The giraffe has a long neck.
giant|The giant lived in a castle.
magic|The wizard did a magic trick.
ice|The ice on the pond was thick.
city|London is a big city.
fancy|She wore a fancy dress.
pencil|Can I borrow a pencil?
dance|Let's dance to the music.
prince|The prince lived in a castle.
knock|Knock on the door.
know|I know the answer.
knee|I fell and hurt my knee.
knife|Cut the bread with a knife.
knight|The knight rode a white horse.
gnat|A tiny gnat flew past my nose.
gnaw|The dog likes to gnaw on a bone.
write|I can write my name.
wrote|I wrote a story.
wrong|That answer is wrong.
wrap|Let's wrap the present.
wrist|I wear my watch on my wrist.
table|Put the plates on the table.
apple|I ate a red apple.
bottle|I filled my water bottle.
little|The little mouse ran away.
middle|Stand in the middle.
camel|A camel lives in the desert.
tunnel|The train went into a tunnel.
travel|We travel to school by bus.
towel|Dry your hands on the towel.
metal|The spoon is made of metal.
pedal|Push the pedal to make the bike go.
hospital|The doctor works at the hospital.
animal|A tiger is a wild animal.
fossil|We found a fossil on the beach.
nostril|Air goes in through each nostril.
flies|The bird flies over the sea.
tries|She always tries her best.
cries|The baby cries when she is hungry.
babies|The babies are sleeping.
carries|He carries his bag to school.
copied|I copied the words from the board.
station|We waited at the station for the train.
fiction|I like reading fiction books.
motion|The motion of the boat made me feel sick.
nation|The whole nation watched the match.
action|The film was full of action.
want|I want a drink.
watch|Let's watch a film.
wander|Don't wander off in the shop.
squash|Don't squash the flowers.
swan|A swan swam across the lake.
word|Write a word that rhymes with cat.
work|Dad goes to work by train.
worm|A worm wiggled in the soil.
world|There are many countries in the world.
worth|The old coin is worth a lot of money.
war|The war ended long ago.
warm|It is warm by the fire.
towards|The dog ran towards me.
television|We watched television after tea.
usual|We had pasta, as usual.
enjoyment|The game gave us lots of enjoyment.
payment|Mum made a payment at the till.
sadness|There was sadness when our friend moved away.
kindness|Thank you for your kindness.
darkness|The owl hunts in the darkness.
careful|Be careful on the ice.
playful|The kitten is very playful.
helpful|You have been very helpful.
hopeless|I am hopeless at catching.
careless|It was careless to leave the door open.
badly|I slept badly last night.
slowly|The tortoise walked slowly.
quietly|Please read quietly.
safely|We crossed the road safely.
can't|I can't find my shoes.
didn't|I didn't hear you.
don't|Please don't shout.
it's|It's time for bed.
I'll|I'll help you tidy up.
we're|We're going to the zoo.
they're|They're my best friends.
won't|The lid won't come off.
isn't|It isn't raining any more.
couldn't|I couldn't reach the shelf.
hasn't|The bus hasn't come yet.
their|The children put on their coats.
too|Can I come too?
son|He is their only son.
sun|The sun is shining.
won|We won the match!
bear|The bear lived in a cave.
bare|I walked on the sand in bare feet.
quite|The water is quite cold.
quiet|Please be quiet in the library.
disagree|I disagree with you.
dislike|I dislike cold weather.
dishonest|It is dishonest to cheat.
misbehave|Please don't misbehave in class.
mislead|The sign might mislead people.
misspell|It's easy to misspell this word.
incorrect|That answer is incorrect.
invisible|The wizard made himself invisible.
impossible|It is impossible to lick your elbow.
impatient|Don't be impatient, it's nearly ready.
illegal|It is illegal to drop litter.
irregular|The shape has irregular sides.
redo|I had to redo my sum.
return|Please return your library book.
rebuild|We had to rebuild the tower.
replay|Can we replay the game?
submarine|The submarine went deep under the sea.
subway|We walked through the subway.
superstar|She is a football superstar.
supermarket|We bought food at the supermarket.
anticlockwise|Turn the lid anticlockwise to open it.
autograph|The footballer gave me his autograph.
automatic|The doors are automatic.
international|It was an international football match.
information|The leaflet has lots of information.
sensation|The new toy was a sensation.
preparation|We did lots of preparation for the play.
admiration|I have great admiration for doctors.
happily|The dog wagged its tail happily.
angrily|He shouted angrily.
gently|Stroke the kitten gently.
simply|Simply add water and stir.
humbly|He humbly said thank you.
basically|Basically, we need more glue.
frantically|She searched frantically for her keys.
usually|I usually walk to school.
finally|We finally reached the top.
completely|The jar is completely empty.
sadly|Sadly, the shop was closed.
poisonous|Some berries are poisonous.
dangerous|It is dangerous to play near the road.
various|There were various cakes to choose from.
enormous|The whale was enormous.
jealous|My brother was jealous of my new bike.
humorous|The book was very humorous.
courageous|The courageous firefighter saved the dog.
serious|This is a serious problem.
obvious|The answer was obvious.
curious|The curious cat looked in the box.
tremendous|There was a tremendous storm.
measure|Use a ruler to measure the line.
treasure|The pirates buried their treasure.
pleasure|It was a pleasure to meet you.
enclosure|The lions live in a big enclosure.
creature|A strange creature lived in the cave.
furniture|We bought new furniture for the house.
picture|I drew a picture of my family.
nature|We went on a nature walk.
adventure|We went on an adventure in the woods.
mixture|Stir the mixture with a spoon.
future|In the future, I want to be a vet.
invention|The wheel was a great invention.
injection|The nurse gave me an injection.
hesitation|She answered without hesitation.
completion|The building is near completion.
expression|He had a happy expression on his face.
discussion|We had a class discussion about pets.
confession|The thief made a confession.
permission|You need permission to leave the room.
admission|Admission to the museum is free.
expansion|The school is planning an expansion.
extension|We built an extension on our house.
comprehension|We did a reading comprehension.
tension|There was tension before the final.
musician|The musician played the guitar.
electrician|The electrician fixed the lights.
magician|The magician pulled a rabbit out of a hat.
politician|The politician gave a speech.
mathematician|A mathematician loves numbers.
division|We are learning division in maths.
decision|It was a hard decision to make.
confusion|There was confusion about the time.
explosion|The firework made a loud explosion.
myth|The story is an old Greek myth.
gym|We have PE in the gym.
pyramid|The pyramid was built long ago.
mystery|Who ate the cake is a mystery.
young|The young bird could not fly yet.
touch|Do not touch the oven.
double|Double three is six.
trouble|We got into trouble for being late.
country|France is a country in Europe.
scheme|We have a reading scheme at school.
chorus|We all sang the chorus.
chemist|Mum went to the chemist for some medicine.
echo|We heard an echo in the cave.
character|My favourite character is the dragon.
chef|The chef cooked a lovely meal.
machine|The washing machine is noisy.
brochure|We looked at a holiday brochure.
league|Our team is top of the league.
tongue|Stick out your tongue.
antique|Gran has an antique clock.
unique|Every snowflake is unique.
science|We did an experiment in science.
scene|The play has a funny scene.
fascinate|Dinosaurs fascinate me.
crescent|The moon was a thin crescent.
vein|Blood flows through a vein.
weigh|How much do you weigh?
neighbour|Our neighbour has a big dog.
obey|Dogs should obey their owners.
sleigh|Santa rode on his sleigh.
accept|Please accept my present.
except|Everyone came except my sister.
affect|The rain will affect our picnic.
effect|The medicine had a good effect.
ball|Kick the ball to me.
bawl|The baby began to bawl.
berry|I picked a berry from the bush.
bury|Dogs like to bury bones.
brake|Press the brake to stop the bike.
break|Don't break the window.
fare|The bus fare was two pounds.
grate|Grate the cheese for the pizza.
great|We had a great time.
groan|He gave a groan when he saw the homework.
grown|You have grown so tall!
heel|I have a blister on my heel.
heal|The cut will heal soon.
knot|Tie a knot in the rope.
mail|The mail came early today.
male|A male lion has a mane.
main|The main road was busy.
mane|The horse has a long mane.
meet|Let's meet at the park.
medal|She won a gold medal.
meddle|Don't meddle with my things.
missed|I missed the bus.
mist|The hills were covered in mist.
peace|The war ended in peace.
piece|Can I have a piece of cake?
plain|I like plain biscuits.
plane|The plane flew over the clouds.
rein|Hold the rein tightly when you ride.
reign|The queen had a long reign.
seen|Have you seen my shoes?
weather|The weather is cold today.
whether|I don't know whether to laugh or cry.
whose|Whose coat is this?
forgetting|I keep forgetting my reading book.
forgotten|I have forgotten my lunch.
beginning|Start at the beginning of the story.
beginner|I am a beginner at swimming.
preferred|I preferred the red one.
gardening|Gran loves gardening.
gardener|The gardener planted some roses.
limited|There is limited space on the bus.
precious|The ring is very precious.
delicious|The soup was delicious.
suspicious|The dog was suspicious of the stranger.
ambitious|She is an ambitious young scientist.
cautious|Be cautious near the cliff edge.
nutritious|Fruit is a nutritious snack.
infectious|Chickenpox is infectious.
spacious|The new classroom is spacious.
official|This is the official school website.
special|Today is a special day.
artificial|The flowers are artificial.
partial|There was a partial eclipse of the sun.
confidential|The letter is confidential.
essential|Water is essential for life.
financial|The bank gives financial advice.
observant|Be observant and look for clues.
hesitant|He was hesitant to jump in the pool.
tolerant|Be tolerant of other people's ideas.
innocent|The man said he was innocent.
confident|I feel confident about my test.
frequent|There are frequent buses into town.
assistance|Ask a teacher for assistance.
obedience|The dog won a prize for obedience.
independence|Older children have more independence.
appearance|He changed his appearance with a wig.
adorable|The puppy is adorable.
considerable|It took a considerable amount of time.
changeable|The weather is very changeable.
noticeable|The stain is not very noticeable.
comfortable|This chair is very comfortable.
reasonable|That is a reasonable price.
possible|Is it possible to finish today?
horrible|The medicine tasted horrible.
terrible|There was a terrible storm.
visible|The stars were visible last night.
incredible|The magic trick was incredible.
sensible|Wear sensible shoes for the walk.
referring|Which book are you referring to?
referred|The doctor referred me to the hospital.
reference|Use the dictionary for reference.
preference|Do you have a preference for apples or pears?
transferred|He transferred to a new school.
receive|Did you receive my letter?
deceive|The magician tried to deceive us.
ceiling|A spider hung from the ceiling.
perceive|Owls perceive things in the dark.
conceited|He was conceited about his new trainers.
field|The cows are in the field.
chief|The chief wore a feather headdress.
protein|Eggs are full of protein.
seize|Seize the rope and pull!
bought|I bought a new book.
thought|I thought it was funny.
brought|She brought cakes for the class.
tough|The meat was tough to chew.
cough|I have a bad cough.
enough|Have you had enough to eat?
dough|We kneaded the bread dough.
through|We walked through the forest.
plough|The farmer used a plough in the field.
rough|The sea was rough today.
doubt|There is no doubt she will win.
island|We sailed to a small island.
lamb|The lamb stayed close to its mother.
solemn|It was a solemn occasion.
thistle|A thistle has prickly leaves.
ghost|The ghost story was spooky.
scissors|Cut the paper with scissors.
castle|The king lived in a castle.
whistle|The referee blew the whistle.
advice|Can you give me some advice?
advise|I advise you to wear a coat.
practice|Football practice is on Monday.
practise|I practise the piano every day.
licence|Dad has a driving licence.
license|The council will license the new taxi.
stationary|The car was stationary at the lights.
stationery|Pens and paper are stationery.
principal|The principal reason is safety.
principle|Honesty is an important principle.
father|My father is tall.
farther|The shop is farther than the park.
guessed|I guessed the answer.
guest|We have a guest for dinner.
herd|A herd of cows crossed the road.
led|She led the team onto the pitch.
lead|Put the lead on the dog.
morning|I eat breakfast in the morning.
mourning|The town was in mourning for the old king.
passed|I passed my swimming test.
profit|The cake sale made a profit.
prophet|The prophet told the people what would happen.
steal|It is wrong to steal.
steel|The bridge is made of steel.
wary|Be wary of strangers.
weary|The walkers were weary after the long hike.
who's|Who's coming to the party?
aisle|We walked down the aisle in the supermarket.
isle|They sailed to a small isle.
aloud|Read the poem aloud.
allowed|We are allowed to play outside.
altar|Candles stood on the altar.
alter|I need to alter my plan.
cereal|I eat cereal for breakfast.
serial|We watched a serial on TV.
compliment|She gave me a nice compliment.
complement|The sauce will complement the fish.
desert|A camel can live in the desert.
dessert|We had ice cream for dessert.
draught|There is a cold draught from the window.
draft|I wrote a first draft of my story.
`;
  const M = {};
  for (const line of RAW.split('\n')) { const i = line.indexOf('|'); if (i > 0) M[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim(); }
  TT.SPELL_SENT_MORE = M;
})();
