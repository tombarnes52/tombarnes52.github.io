/* lessons.js — a short "how to do it" for every skill (original writing).
   One line per skill: id :: step | step | step. Shown before a new skill, on the "Show me how" button, and after a mistake. */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT;
  const RAW = `
m.pv.count10 :: Touch each thing once as you count it. | Say one number for each thing. | The last number you say is how many there are.
m.pv.more1 :: One more is the next number when you count up. | One less is the number just before. | Count in your head to check.
m.pv.order20 :: Say the numbers in order: 1, 2, 3... | "Before" means the number you say just before. | "After" means the number you say next.
m.pv.count100 :: Look at the numbers on each side of the gap. | Count on in ones from the number before the gap. | After a 9, the tens go up: 29, 30.
m.pv.tensones :: A two-digit number has tens and ones. | The first digit tells you how many tens. | The second digit tells you how many ones. So 34 is 3 tens and 4 ones.
m.pv.compare :: Look at the tens first. More tens means a bigger number. | If the tens are the same, look at the ones.
m.pv.skip :: Find the jump: how much do the numbers go up each time? | Add the same jump to get the next number. | Check it fits with the number after the gap.
m.pv.partition :: The place of a digit tells you what it is worth. | In 59, the 5 is in the tens place, so it is worth 50. | The 9 is in the ones place, so it is worth 9.
m.pv.symbols :: < means "is less than". > means "is more than". | The wide, open side faces the bigger number. | = means both sides are worth the same.
m.pv.hundreds :: A three-digit number has hundreds, tens and ones. | In 305 there are 3 hundreds, 0 tens and 5 ones. | A 0 holds the place when there are none of something.
m.pv.more10 :: For 10 more or less, change the tens digit by one. | For 100 more or less, change the hundreds digit by one. | If the tens digit is 9 and you add 10, it becomes 0 and the hundreds go up by one.
m.pv.order1000 :: Compare the hundreds first. | If the hundreds match, compare the tens. | If the tens match too, compare the ones.
m.pv.skip2 :: Find the jump between two numbers that are next to each other. | Add that jump each time. | Check your answer against the next number along.
m.pv.thousands :: The columns are thousands, hundreds, tens and ones. | Find the column the digit is in to see what it is worth. | 1,000 more or less changes only the thousands digit.
m.pv.round :: Find the two "round" numbers it sits between. | Work out the number half way between them. | Half way or more: round up. Less than half way: round down.
m.pv.roman :: I = 1, V = 5, X = 10, L = 50, C = 100. | A smaller letter after a bigger one is added: VI = 6. | A smaller letter before a bigger one is taken away: IV = 4, XL = 40.
m.pv.negative :: Numbers below zero have a minus sign. | Counting back goes down the number line, past 0 to -1, -2, -3. | Counting on goes up the number line, towards 0 and beyond.
m.pv.million :: Read big numbers in groups of three from the right. | Columns from the right: ones, tens, hundreds, thousands, ten thousands, hundred thousands. | A digit is worth itself times its column.
m.pv.round5 :: Find the digit in the place you are rounding to. | Look at the next digit to the right. | 5 or more: round up. 4 or less: round down. Then fill with zeros.
m.pv.negctx :: Picture a thermometer with 0 in the middle. | Rising means count up. Falling means count down. | For a difference, count the steps to 0, then the steps past it.
m.pv.roman1000 :: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. | Split the number into hundreds, tens and ones and write each part. | 4s and 9s use a smaller letter in front: CD = 400, XC = 90, IX = 9.
m.pv.tenmillion :: Put commas in from the right, every three digits. | The parts are millions, thousands, then hundreds, tens and ones. | A digit is worth itself times its column.
m.as.add5 :: Put the two groups together. | Count them all, or start at the bigger number and count on.
m.as.take10 :: Start with how many there are. | Count back one for each thing that goes away. | The number you land on is how many are left.
m.as.bonds10 :: Number bonds to 10 are pairs that make 10. | Hold up 10 fingers and fold down the number you know. | The fingers still up are the other part.
m.as.within20 :: To add, start at the bigger number and count on. | It is quicker to make 10 first, then add what is left. | To take away, count back, or go back to 10 first.
m.as.bonds20 :: Use your bonds to 10 to help: 3 + 7 = 10, so 13 + 7 = 20. | The two parts must add up to 20. | Check by adding them.
m.as.missing :: Work out if the box is the whole or a part. | A missing part: take the part you know away from the whole. | Put your answer in the box and check it works.
m.as.ones :: To add, jump to the next ten first, then add what is left. | To take away, jump back to the ten below first. | The tens only change when you cross a ten.
m.as.tens :: The ones digit stays the same. | Add or take away the tens digits only. | So 37 + 40: 3 tens and 4 tens is 7 tens, giving 77.
m.as.twodigit :: Split the second number into tens and ones. | Add or take away the tens first. | Then add or take away the ones.
m.as.bonds100 :: Use your bonds to 10: 3 + 7 = 10, so 30 + 70 = 100. | The tens in the two numbers must make 10 tens.
m.as.word2 :: Read it twice. What do you need to find out? | "Altogether" and "more" often mean add. "Left" and "fewer" often mean take away. | Write the sum, work it out, then check it makes sense.
m.as.mental3 :: Look at what is being added or taken away: ones, tens or hundreds. | Change only that column. | If you cross a hundred, go to the hundred first, then do the rest.
m.as.column3 :: Line up the ones, tens and hundreds. | Start with the ones and work left. | Adding: if a column makes 10 or more, carry 1 to the next column. | Taking away: if you can't, exchange 1 from the next column.
m.as.inverse :: Adding and taking away undo each other. | If something was added, take it away to get back. If it was taken away, add it back. | Put your answer in the box and check.
m.as.column4 :: Line up the ones, tens, hundreds and thousands. | Start with the ones and work left. | Carry when a column makes 10 or more. Exchange when you can't take away.
m.as.twostep :: Read it all, then find the question. | Work out what you need to know first. That is step one. | Use that answer to do step two.
m.as.big :: Line up the digits from the right, in columns. | Work from right to left, carrying or exchanging. | For numbers ending in 000, work in thousands: 788 thousand - 64 thousand.
m.as.multistep :: Underline the numbers and what the question asks. | Do one step at a time and write each answer down. | Estimate to check: is your answer about the right size?
m.md.double :: Double means the same number twice. | Double 4 is 4 + 4.
m.md.share :: Give one to each friend, then go round again. | Keep going until they are all gone. | Everyone must have the same number.
m.md.groups :: Count how many are in one row. | Count in that number, once for each row. | 3 rows of 5: 5, 10, 15.
m.md.dblhalf :: Double means add the number to itself. | Half means split it into two equal parts. | They undo each other: double 6 is 12, so half of 12 is 6.
m.md.t2510 :: 2 times is double. | 10 times: move the digits one place and put a 0 in the ones. | 5 times is half of 10 times.
m.md.d2510 :: Turn it round: what times this number makes the total? | Dividing by 2 is halving. | Count up in 2s, 5s or 10s until you get there.
m.md.oddeven :: Look only at the last digit. | 0, 2, 4, 6, 8 means even. | 1, 3, 5, 7, 9 means odd.
m.md.t348 :: 3 times is double, plus one more lot. | 4 times is double, then double again. | 8 times is double, double, double.
m.md.d348 :: Turn it into a times table: 8 times what makes 56? | Dividing by 4 is halve, then halve again. | Check by multiplying back.
m.md.2x1 :: Split the bigger number into tens and ones. | Multiply each part. | Add the two answers together.
m.md.word3 :: Equal groups put together: multiply. | A total shared or split into groups: divide. | Check that your answer makes sense in the story.
m.md.all :: Start from a fact you know and build on it. | 6 times is 5 times plus one more lot. 9 times is 10 times take away one lot. | You can swap the numbers round: 7 × 8 is the same as 8 × 7.
m.md.div12 :: Think of the matching times table. | 63 ÷ 7: what times 7 makes 63? | Check by multiplying back.
m.md.x10 :: Multiplying by 10 moves every digit one place left. By 100, two places left. | Dividing moves the digits right instead. | Fill any empty ones or tens with 0.
m.md.3x1 :: Start with the ones and multiply each digit. | If you get 10 or more, write the ones and carry the tens. | Add the carried number after the next multiplication.
m.md.factors :: A factor pair is two whole numbers that multiply to make the number. | Test 1, 2, 3, 4... in order. | Multiply each pair in the answers to check.
m.md.primes :: A multiple of 7 is in the 7 times table. | A prime number has exactly two factors: 1 and itself. | Squared means times itself. Cubed means times itself, then times it again.
m.md.shortdiv :: Start with the first digit on the left. | How many times does the divisor go in? Write it on top. | Carry what is left over to the next digit. | Anything left at the end is the remainder.
m.md.long :: Split the second number into tens and ones. | Multiply by the ones, then multiply by the tens. | Add the two answers.
m.md.x1000 :: Multiplying by 10, 100 or 1,000 moves the digits 1, 2 or 3 places left. | Dividing moves them right. | The decimal point stays still. Fill gaps with 0.
m.md.bodmas :: Brackets come first. | Then multiply and divide. | Then add and take away, from left to right.
m.md.longdiv :: Write out some easy multiples: × 10, × 5, × 2. | Take away the biggest chunks you can. | Add up how many lots you took away.
m.fr.halfshape :: Count how many equal parts there are. | 2 equal parts are halves. 4 equal parts are quarters. | Then count how many parts are coloured.
m.fr.halfnum :: Half: share into 2 equal groups. | A quarter: share into 4 equal groups, or halve and halve again.
m.fr.thirds :: The bottom number says how many equal parts there are. | The top number says how many parts we have. | One half is the same as two quarters.
m.fr.amounts :: Divide by the bottom number to find one part. | Multiply by the top number if you need more than one part.
m.fr.compare :: Same bottom number: the bigger top number wins. | Same top number: the smaller bottom number wins, because the pieces are bigger. | Think of slices of cake.
m.fr.addsame :: If the bottom numbers match, leave them alone. | Add or take away the top numbers only.
m.fr.equiv :: Equivalent fractions are worth the same. | Find what the bottom number was multiplied by. | Do the same to the top number.
m.fr.tenths :: The first place after the point is tenths. The second is hundredths. | 3 tenths is 0.3 and 7 hundredths is 0.07. | Learn these: a half is 0.5, a quarter is 0.25, three quarters is 0.75.
m.fr.decimals :: Compare the whole numbers first, then the tenths, then the hundredths. | A longer decimal is not always bigger: 0.8 is more than 0.35. | To round to a whole number, look at the tenths: 5 or more rounds up.
m.fr.amounts4 :: Divide by the bottom number to find one part. | Multiply that by the top number.
m.fr.mixed :: Divide the top by the bottom to see how many wholes there are. | What is left over stays as the fraction. | Going back: wholes times the bottom number, then add the top.
m.fr.percent :: Percent means "out of 100". | 50% is a half, 25% is a quarter, 10% is a tenth. | Find 10% by dividing by 10, then build up from there.
m.fr.addrelated :: Make the bottom numbers the same first. | Whatever you do to the bottom, do to the top. | Then add or take away the top numbers.
m.fr.dec3 :: Line up the decimal points. | Compare the ones, then tenths, then hundredths, then thousandths. | Add zeros at the end so they all have the same number of digits.
m.fr.ops6 :: Adding: make the bottoms the same, then add the tops. | Multiplying: top × top and bottom × bottom. | Fraction × whole number: multiply only the top. | Then simplify if you can.
m.fr.fdp :: Fraction to percent: make the bottom number 100. | Percent to decimal: divide by 100, so 15% = 0.15. | Find 10% first, then use it to build other percentages.
m.mo.coins :: Read the number on the coin. | p means pence and £ means pounds. £1 is 100p. | A bigger coin is not always worth more: a 5p is small but is worth more than a 2p.
m.mo.total20 :: Start with the coin worth the most. | Count on for each of the other coins.
m.mo.total :: Start with the coins worth the most. | Add them one at a time, keeping count. | Remember £1 is 100p.
m.mo.change :: Change is what you paid take away what it cost. | Count up from the price to the money you gave. | Go to the next ten first, then jump to the total.
m.mo.pounds :: Line up the pounds and the pence. | Add or take away the pence first. | 100p makes another £1.
m.mo.problems :: Work out what the first items cost altogether. | Add the other item to get the total. | Take the total away from the money paid.
m.mo.multi :: Work out each part: how many × the price. | Add the parts to get the total cost. | Take it away from the money paid.
m.ti.oclock :: The short hand shows the hour. | Long hand on 12 means o'clock. | Long hand on 6 means half past, and the short hand is half way to the next hour.
m.ti.days :: Say the days or months in order in your head. | "Before" is the one you say just before it. "After" is the next one. | After Sunday comes Monday. After December comes January.
m.ti.quarter :: Long hand on 3 is quarter past. | Long hand on 9 is quarter to the next hour. | Then read the hour from the short hand.
m.ti.five :: Each number on the clock is 5 minutes for the long hand. | On the right-hand side, it is "past" the hour. | On the left-hand side, it is "to" the next hour.
m.ti.facts :: 60 seconds in a minute. 60 minutes in an hour. 24 hours in a day. | 7 days in a week. 12 months in a year. | 365 days in a year, and 366 in a leap year.
m.ti.minute :: Count in fives round to the number just before the long hand. | Then count on in ones for the small marks. | Read the hour the short hand has just passed.
m.ti.duration :: Count on from the start time to the next o'clock. | Then count on from there to the end time. | Add the two parts together. An hour is 60 minutes.
m.ti.24h :: Morning times look the same: 6:30 am is 06:30. | For afternoon and evening, add 12 to the hour: 7:45 pm is 19:45. | Midnight is 00:00 and midday is 12:00.
m.ti.convert :: Remember the fact, such as 60 minutes in an hour. | Going to a smaller unit: multiply. | Going to a bigger unit: divide.
m.ti.timetable :: Find the row for the place and the column for the bus. | Put your finger where they meet. | For how long, count on from the first time to the second.
m.me.compare :: Think of the real things side by side. | Taller means it reaches higher up. | Heavier means it is harder to lift.
m.me.ruler :: Check that the bar starts at 0. | Look at where the other end is. | Read the number there: that is the length in cm.
m.me.units :: Long things: metres or kilometres. Small things: centimetres or millimetres. | How heavy: grams or kilograms. | How much liquid: millilitres or litres.
m.me.scales :: Find two numbers next to each other on the scale. | Count the spaces between them to see what each mark is worth. | Count up to the arrow.
m.me.convert3 :: 1 km = 1,000 m. 1 m = 100 cm. 1 cm = 10 mm. | 1 kg = 1,000 g. 1 litre = 1,000 ml. | Going to a smaller unit: multiply.
m.me.perimeter :: Perimeter is the distance all the way round. | Add all the sides. | A rectangle has two long sides and two short sides.
m.me.area :: Area is the space inside. | Count the squares, or multiply the number of rows by the number in each row.
m.me.convert4 :: Remember how many small units are in one big unit. | Multiply by 10, 100 or 1,000 by moving the digits left. | 3.7 kg is 3.7 × 1,000 g.
m.me.area5 :: Area of a rectangle = length × width. | For a missing side, divide the area by the side you know. | Perimeter is all the sides added up.
m.me.volume :: Volume of a cuboid = length × width × height. | Area of a triangle = base × height ÷ 2. | Area is in squares (cm²). Volume is in cubes (cm³).
m.sh.2d :: Count the sides. | 3 sides: triangle. 4 equal sides: square. No straight sides: circle.
m.sh.2dmore :: Count the straight sides. | 5 is a pentagon. 6 is a hexagon. 8 is an octagon. | A semicircle is half a circle.
m.sh.3d :: Look at the faces. | A cube has 6 square faces. A cuboid is like a box. | A sphere is a ball. A cylinder is a tin. A cone has a point.
m.sh.turns :: Clockwise is the way clock hands go. | A quarter turn is like going from 12 to 3. | A half turn points you the opposite way. | A three-quarter turn is three quarter turns.
m.sh.props2d :: Put your finger on one side and count round. | Corners are where two sides meet. | A shape with straight sides has the same number of sides and corners.
m.sh.props3d :: Faces are the flat parts. | Edges are where two faces meet. | Vertices are the corners.
m.sh.symmetry :: Imagine folding along the dotted line. | If both halves match exactly, it is a line of symmetry.
m.sh.rightangles :: A right angle is a square corner, like the corner of a book. | Sharper than that is smaller. | More open than that is bigger.
m.sh.lines :: Parallel lines never meet, like train tracks. | Perpendicular lines meet at a right angle. | Horizontal goes across. Vertical goes up and down.
m.sh.angles4 :: Acute: smaller than a right angle. | Right angle: exactly 90°. | Obtuse: bigger than a right angle, but less than a straight line.
m.sh.triangles :: Equilateral: all 3 sides equal. Isosceles: 2 equal. Scalene: none equal. | Parallelogram: 2 pairs of parallel sides. Trapezium: only 1 pair. | Rhombus: 4 equal sides, like a pushed-over square.
m.sh.coords :: Go along first, then up. | "Along the corridor, then up the stairs." | Write it as (along, up).
m.sh.degrees :: Angles on a straight line add up to 180°. | Angles round a point add up to 360°. | Take away the angles you know.
m.sh.polygons :: 5 sides: pentagon. 6: hexagon. 7: heptagon. | 8: octagon. 9: nonagon. 10: decagon. | A regular polygon has equal sides and equal angles.
m.sh.triangle6 :: The angles in a triangle always add up to 180°. | Add the two you know. | Take that away from 180°.
m.st.tally :: Each bundle with a line through it is 5. | Count the bundles in fives. | Then add the lines left over.
m.st.picto :: Find the right row. | Count the pictures in it. Each one is worth 1.
m.st.bar :: Find the bar for the thing you want. | Look across from the top of the bar to the number. | "How many more" means take away. "Altogether" means add.
m.st.pictokey :: Read the key: how many is each picture worth? | Count the pictures, then multiply. | Half a picture is worth half as much.
m.st.line :: Find the time along the bottom. | Go up to the line, then across to read the number. | For a difference, read both and take away.
m.st.table :: Find the right row and the right column. | Read where they cross. | Check whether you need one number, a total or a difference.
m.st.mean :: Add all the numbers together. | Count how many numbers there are. | Divide the total by how many.
m.ps.pattern :: Say the pattern out loud. | Find the part that repeats. | Work out where you are in it to see what comes next.
m.ps.word1 :: Picture the story. | Is it getting bigger or smaller? | Bigger means add. Smaller means take away.
m.ps.numpattern :: Look at two numbers next to each other. | Going up means add. Going down means take away. | Check that the rule works for all the numbers.
m.ps.puzzles :: Start from the answer and work backwards. | Undo the last thing first. | Adding undoes taking away. Dividing undoes multiplying.
m.ps.logic :: Start with a sensible guess. | Check it against every clue. | Too big or too small? Change your guess and try again.
m.ps.algebra :: The box or letter stands for a number. | 4n means 4 times n. | To find a missing number, undo each step, starting with the last.
m.ps.ratio :: Find how many times bigger the new amount is. | Multiply everything by that same number.
ph.p2a :: Say each sound: s, a, t, p, i, n, m, d. | Push the sounds together to hear the word.
ph.p2b :: Say each sound, then blend them. | ck makes one sound, at the end of words like "duck". | An alien word sounds fine but doesn't mean anything.
ph.p2c :: Say each sound, then blend them. | ff, ll and ss are two letters but only one sound.
ph.p3a :: Say each sound, then blend them. | qu is two letters that say "kw", as in "queen". | x sounds like "ks", as in "box".
ph.p3b :: Two letters can make one sound. | ch in chip, sh in ship, th in thin, ng in ring. | Spot the pair first, then blend.
ph.p3c :: ai in rain, ee in see, igh in night, oa in boat, oo in moon or book. | Spot the letters that work together, then blend.
ph.p3d :: ar in car, or in fork, ur in fur, ow in cow, oi in coin. | Spot the letters that work together, then blend.
ph.p3e :: ear in hear, air in hair, ure in pure, er in ladder. | Spot the letters that work together, then blend.
ph.p4a :: Say every sound at the end of the word. | In "lunch" you can hear n and then ch. | Say it slowly so you don't miss one.
ph.p4b :: Say every sound at the start of the word. | In "frog" you can hear f and then r. | Say it slowly so you don't miss one.
ph.p5a :: ay in play, ou in cloud, ie in pie, ea in sea. | Find those letters first, then blend the word.
ph.p5b :: oy in boy, ir in bird, ue in blue, aw in saw. | Find those letters first, then blend the word.
ph.p5c :: wh in when, ph in photo, ew in new, oe in toe, au in August, ey in key. | Find those letters first, then blend the word.
ph.p5d :: The e at the end is silent. | It makes the vowel say its name: hop becomes hope. | So look for vowel, letter, e.
ph.p5e :: One sound can be spelt in different ways. | The long a sound can be ai, ay or a-e. | At the end of a word it is usually ay, not ai.
ph.p5f :: The same letters can make different sounds. | ow says one sound in "cow" and another in "snow". | Try one. If it isn't a real word, try the other.
ph.check :: Say each sound, then blend. | A real word means something. | An alien word is made up, so just read the sounds.
s.y1.cew1 :: These are tricky words: they don't sound how they are spelt. | Say the word, then say the letters out loud. | Find the tricky bit and remember it.
s.y1.cew2 :: Say the word, then say the letters out loud. | Find the tricky bit and remember it. | Cover it, write it, then check.
s.y1.cew3 :: Say the word, then say the letters out loud. | Find the tricky bit. Friend has "fri" then "end". | Cover it, write it, then check.
s.y1.days :: Every day starts with a capital letter. | Every day ends with "day". | Wednesday is tricky. Say it as Wed-nes-day.
s.y2.cew1 :: Say the word, then say the letters. | Door, floor and poor all end in oor. | Because: Big Elephants Can Always Understand Small Elephants.
s.y2.cew2 :: Say the word, then say the letters. | Cold, gold, hold and told all have the same ending. | Cover it, write it, then check.
s.y2.cew3 :: Say the word, then say the letters. | Could, would and should all end in ould: Oh U Lucky Duck. | Cover it, write it, then check.
s.y2.cew4 :: Say the word, then say the letters. | Who and whole start with a silent w. | Cover it, write it, then check.
s.y34.list1 :: Break the word into beats. | Say it the way it is spelt: bus-i-ness. | Look out for double letters.
s.y34.list2 :: Break the word into beats. | Say it the way it is spelt: diff-er-ent. | Cover it, write it, then check.
s.y34.list3 :: Break the word into beats. | Say every letter: Feb-ru-ary. | Cover it, write it, then check.
s.y34.list4 :: Break the word into beats. | Look for a small word inside: is-land, know-ledge. | Cover it, write it, then check.
s.y34.list5 :: Break the word into beats. | Look for the letters you can't hear. | Cover it, write it, then check.
s.y34.list6 :: Break the word into beats. | There is "a rat" in sep-a-rat-e. | Cover it, write it, then check.
s.y56.list1 :: Break the word into beats. | Accommodate has room for two cs and two ms. | Cover it, write it, then check.
s.y56.list2 :: Break the word into beats. | Look for a word inside: con-science. | Cover it, write it, then check.
s.y56.list3 :: Break the word into beats. | Say every beat: mis-chie-vous has three, not four. | Cover it, write it, then check.
s.y56.list4 :: Break the word into beats. | Necessary has one collar and two sleeves: one c, two s. | Cover it, write it, then check.
s.y56.list5 :: Break the word into beats. | Rhythm Helps Your Two Hips Move spells rhythm. | Cover it, write it, then check.
s.y1.plural :: To make more than one, usually just add s. | After s, x, z, ch and sh, add es: foxes, wishes. | If you hear an extra beat, "iz", it is es.
s.y1.ing :: Add ing, ed or er straight on the end. | The first word doesn't change: jump, jumping, jumped.
s.y1.un :: un at the start means "not", or undoing something. | Just add it to the front: un + happy = unhappy.
s.y2.dge :: Straight after a short vowel, use dge: badge, hedge, fudge. | After anything else, use ge: age, huge, orange.
s.y2.le :: le is the most common ending: table, apple. | el often comes after m, n, r, s, v, w: camel, tunnel, travel. | al is common in describing words: metal, hospital, animal.
s.y2.ies :: If there is a consonant before the y, change y to i. | Then add es or ed: cry, cries, cried. | Before ing, keep the y: crying.
s.y2.ing2 :: If the word ends in e, drop the e: hike, hiking. | A short vowel then one consonant? Double it: pat, patting. | Otherwise, just add the ending.
s.y2.suffix :: Add the ending straight on: care, careful. | If the word ends in consonant + y, change y to i: happy, happiness. | The ending ful has only one l.
s.y2.tion :: The "shun" sound at the end is usually spelt tion. | station, fiction, motion, action.
s.y2.contract :: The apostrophe goes where letters are missing. | did not becomes didn't: the o has gone. | I will becomes I'll: the wi has gone.
s.y2.homo :: These words sound the same but mean different things. | there is a place, their means it belongs to them, they're means they are. | Read the sentence and think about the meaning.
s.y2.silent :: Some words start with a letter you can't hear. | kn: knee, knock. gn: gnat, gnaw. wr: write, wrong.
s.y34.prefix :: A prefix goes on the front and changes the meaning. | dis, mis, un and in often mean "not" or "wrongly". | Use il before l, ir before r, im before m or p. | The main word doesn't change: dis + agree = disagree.
s.y34.ation :: ation turns a doing word into a naming word. | If the word ends in e, drop it first: admire, admiration.
s.y34.ly :: Usually just add ly: sad, sadly. | Consonant + y: change y to i: happy, happily. | Ends in le: change le to ly: gentle, gently. | Ends in ic: add ally: basic, basically.
s.y34.ous :: ous means "full of": poison, poisonous. | Drop a final e: fame, famous. | our becomes or: humour, humorous. | Keep the e after a soft g: courageous.
s.y34.sion :: tion is the most common: invent, invention. | ssion if the word ends in ss or mit: discuss, discussion. | sion if it ends in d or se: extend, extension. | cian if it ends in c or cs: music, musician.
s.y34.sure :: sure sounds like "zhuh": treasure, measure. | ture sounds like "chuh": picture, nature. | Say the word slowly and listen.
s.y34.y :: Sometimes y in the middle says "i": gym, myth, Egypt. | Sometimes ou says "u": young, touch, double.
s.y34.ch :: ch can say "k": chorus, echo. It can also say "sh": chef, machine. | gue and que end words like league and antique. | sc can say "s": science, scene.
s.y34.ei :: The long a sound can be ei, eigh or ey. | vein, eight, they.
s.y34.homo :: These words sound the same but mean different things. | Think about what the sentence means. | who's means "who is". whose means "belonging to who".
s.y34.apos :: One owner: add 's, as in the girl's bag. | Many owners ending in s: add just the apostrophe, as in the girls' bags. | Plurals without s: add 's, as in the children's toys.
s.y56.cious :: If the root word ends in ce, use cious: space, spacious. | Otherwise it is often tious: ambitious, nutritious. | Learn the odd ones, such as anxious.
s.y56.cial :: After a vowel, usually cial: special, social. | After a consonant, usually tial: partial, essential. | Watch for the odd ones: initial, financial.
s.y56.ant :: If there is a matching ation word, use ant or ance: observation, observant. | After a soft c, soft g or qu, use ent or ence: innocent, frequent. | Others just need learning.
s.y56.ible :: If you can hear a whole word first, it is usually able: enjoyable. | If not, it is often ible: possible, terrible. | Keep the e after a soft c or g: noticeable.
s.y56.fer :: Say the new word. Is "fer" still the strong part? | Yes: double the r, as in referring. | No: just one r, as in reference.
s.y56.ie :: For the "ee" sound: i before e, except after c. | believe, field, but ceiling, receive. | Learn the odd ones: protein, seize.
s.y56.ough :: ough can say lots of sounds: bought, tough, cough, though, through, plough. | Read the sentence to find which word makes sense. | Learn them in groups that rhyme.
s.y56.homo :: These words sound the same or nearly the same. | Think about the meaning in the sentence. | advice and practice (with c) are nouns. advise and practise (with s) are verbs.
s.y56.silent :: Some letters are there but you can't hear them. | doubt has a b, island has an s, knight has a k and gh. | Say the silent letter in your head to remember it.
g.y1.caps :: A sentence starts with a capital letter. | It ends with a full stop. | Other words don't need capitals unless they are names.
g.y1.names :: Names of people and places start with a capital. | So do days and months. | The word I is always a capital.
g.y1.endmark :: A telling sentence ends with a full stop. | An asking sentence ends with a question mark. | A loud or surprised sentence ends with an exclamation mark.
g.y1.and :: "and" can join two short sentences into one. | Take out the first full stop. | The second part loses its capital letter, unless it is a name or I.
g.y2.class :: A noun names a person, place or thing. | A verb is a doing or being word. | An adjective describes a noun.
g.y2.conj :: Read both parts and think how they fit. | because gives a reason. but shows a surprise. or gives a choice. | when tells you the time. if says what needs to happen first.
g.y2.tense :: Look for clue words: yesterday, now, every day. | Past means it has happened. Present means it happens now. | is + ing means it is happening right now.
g.y2.apos :: Who does it belong to? | Write their name or word, then add 's. | the kite belonging to the boy: the boy's kite.
g.y2.commas :: Put a comma between the things in a list. | Use "and" before the last thing, with no comma there.
g.y2.types :: A statement tells you something. | A question asks something. | A command tells you to do something. | An exclamation starts with What or How and ends with !
g.y2.er :: Comparing two things: add er. | Comparing three or more: add est. | "than" is a clue for er. "the" is a clue for est.
g.y3.class2 :: Noun: a thing. Verb: a doing word. Adjective: describes a noun. | Adverb: tells you how, when or where something is done. | Many adverbs end in ly.
g.y3.prep :: A preposition tells you where or when. | Under, behind, inside, before, after, during. | Try it in the sentence: does it tell you where or when?
g.y3.aan :: Listen to the first sound of the next word. | A vowel sound: use an. | Any other sound: use a. | It is the sound that counts: an hour, a unicorn.
g.y3.conj3 :: although shows a surprise. | until means "up to the time". | while means "at the same time". | since can mean "from that time", or "because".
g.y3.perfect :: Use has or have plus the past form of the verb. | He, she and it use has. I, you, we and they use have. | It means it happened, and it still matters now.
g.y3.speech :: Speech marks go round the words that are said. | Start the speech with a capital letter. | Put a comma, ? or ! before the closing speech marks.
g.y3.wordfam :: Words in a family share a root and a meaning. | sign, signal, signature all share "sign". | Look for the shared part, then check the meaning matches.
g.y4.fronted :: A fronted adverbial starts the sentence and tells you when, where or how. | Put a comma straight after it. | Under the bridge, the door creaked open.
g.y4.pronoun :: A pronoun stands in for a noun: he, she, it, they. | A possessive pronoun shows who owns it: his, hers, theirs. | its (no apostrophe) means belonging to it.
g.y4.standard :: Standard English is what we use in writing. | I was, he was, but we were, they were. | "I did it", not "I done it". "Those books", not "them books".
g.y4.det :: A determiner comes before a noun. | the, a, an, this, those, my, some, every, three. | It tells you which one, whose, or how many.
g.y5.relative :: A relative clause gives more about a noun. | who for people, which for things, where for places. | whose shows something belongs to someone. when is for times.
g.y5.modal :: Modal verbs show how certain something is. | will and must are certain. | might, may and could are only possible.
g.y5.paren :: Extra information can be taken out and the sentence still works. | Put a comma, bracket or dash on both sides of it. | Check: read it without the extra part.
g.y5.advposs :: These adverbs tell you how likely something is. | certainly and definitely mean sure. | perhaps, maybe and possibly mean not sure.
g.y6.passive :: Active: the subject does the action. The dog chased the cat. | Passive: the action is done to the subject. The cat was chased by the dog. | Look for was or were, and sometimes "by".
g.y6.subj :: The subjunctive is used in very formal writing. | After "It is important that he", use the plain verb: arrive, not arrives. | "If I were you", not "If I was you".
g.y6.colon :: A semi-colon joins two complete sentences that are closely linked. | A colon introduces a list or an explanation. | What comes before a colon must be a complete sentence.
g.y6.formal :: Formal writing avoids slang and shortened words. | It uses precise words: purchase, not get. | Ask: would you write this to a head teacher?
r.s.y0 :: Read each word slowly. | Read the whole sentence again. | Find the word that answers the question.
r.s.y1 :: Read it all first. | Read the question. | Look back and find the part that tells you.
r.p.y1 :: Read the whole story first. | Then read the question. | Go back and find the words that give you the answer.
r.p.y2 :: Read it all the way through first. | Pick out the important word in the question and look for it. | If it isn't there word for word, look for clues.
r.p.y3 :: Read it all first, then the question. | Scan the text for the key word. | For "why" and "how do you know", look for clues about feelings and actions.
r.p.y4 :: Read the text, then the question, then go back. | Find proof in the text for your answer. | Cross out the answers that can't be right.
r.p.y5 :: Read the text, then the question, then go back. | Find proof for your answer. | For word meanings, read the sentences before and after.
r.p.y6 :: Read the text, then the question, then go back. | Decide if the answer is stated or if you have to work it out. | Check each choice against the text, not just your own ideas.
r.v.opp1 :: Opposites are as different as can be. | Hot and cold. Up and down. | Say "not..." and think what would fit.
r.v.syn2 :: Find a word that could swap places in a sentence. | big and large mean the same.
r.v.syn3 :: A synonym means nearly the same. | Put each word in a sentence. Does the meaning stay the same? | Watch out for opposites put there to trick you.
r.v.ant3 :: An antonym means the opposite. | First think what the word means. | Then find the word that means the reverse, not the same.
r.v.meaning4 :: Read the whole sentence. | Look for clues around the word. | Try each answer in place of the word. Which one makes sense?
r.f.figurative :: A simile compares using "like" or "as". | A metaphor says something is something else. | Personification makes a thing act like a person.
r.v.syn5 :: A synonym means nearly the same. | Think of the word in a sentence you know. | Look for parts you recognise in long words.
r.v.ant5 :: An antonym means the opposite. | Say what the word means in your own words first. | Then find the reverse.
r.v.idioms :: An idiom doesn't mean what the words say. | Think when someone might say it. | Pick the meaning, not the picture.
vr.odd2 :: Say what each thing is. | Find what most of them have in common. | The odd one out doesn't fit that group.
vr.odd5 :: Say what each word means. | Find the words that mean nearly the same. | The one left over is the odd one out.
vr.compound3 :: Put the two words together and say them. | Is it a real word? | Try each pair until one works: tree + house = treehouse.
vr.analogy3 :: Say how the first two are linked. | Day is the opposite of night. | Use the same link for the second pair.
vr.order3 :: Look at the first letter of each word. | If two start the same, look at the second letter. | Write them in order, then find the place you were asked for.
vr.logic3 :: Draw a line and put the names on it. | Add one clue at a time. | Read the answer from your line.
vr.analogy4 :: Make a sentence that links the first pair: a lamb is a young sheep. | Use the same sentence for the second pair: a calf is a young...
vr.hidden4 :: Look where one word ends and the next one begins. | Run your finger along, reading four letters at a time. | Ignore the spaces.
vr.missing3 :: Try each letter at the end of the first word. | Then check that it starts the second word too. | It must work for both.
vr.move5 :: Cover one letter at a time in the first word. Is what's left a real word? | Then try that letter in the second word. | Both must be real words.
vr.closest5 :: Take the first word and test it against each word in the other group. | Would they swap in a sentence? | Then do the same with the next word.
vr.alpha3 :: Write the alphabet out: A B C D E... | Count the jump from one letter to the next. | Use the same jump again.
vr.numseq3 :: Work out the difference between each pair. | If it is the same every time, use it again. | Check your rule on all the numbers.
vr.numseq4 :: Work out the differences first. | If they aren't the same, are they growing? Or is it doubling? | There may be two patterns taking turns.
vr.code4 :: Compare the first letter with its code letter. | How many steps along the alphabet, and which way? | Check on the next letter, then use the same steps. | To crack a code, go the other way.
vr.numcode5 :: A = 1, B = 2, and so on up to Z = 26. | Write the number above each letter. | Add them up.
vr.pairs5 :: Look at the first letters only and find their jump. | Then look at the second letters only. | Put the two answers together.
vr.equation5 :: Swap each letter for its number. | Work out the sum. | Find which letter has that number.
nvr.pattern2 :: Say what you see, one at a time. | Find the part that repeats. | Start the part again to see what comes next.
nvr.belong2 :: Find one thing that is the same about all three. | It could be the shape, the size, the shading or what is in the middle. | Pick the one that shares it.
nvr.grid3 :: Look at the top row. | What changes from left to right? | Make the same change to the bottom shape.
nvr.code3 :: Find two pictures that share a letter. | See what else they share: that is what the letter means. | Work out each letter of the new code in turn.
nvr.grid4 :: Look along the rows. What stays the same? | Look down the columns. What stays the same? | The missing picture must fit its row and its column.
nvr.cubes4 :: Look at the stacks one at a time. | Count how tall each stack is, with the hidden cubes underneath. | Add the stacks together.
nvr.combine4 :: Slide one picture on top of the other in your head. | Every line stays where it is. | Check that nothing is missing and nothing is extra.
nvr.code5 :: Each letter stands for one thing: the shape, the shading or the size. | Compare two pictures that differ in only one way. | The letter that changes stands for that thing.
nvr.fold5 :: The fold line works like a mirror. | Each hole gets a partner on the other side, the same distance from the fold. | If it was folded twice, unfold it one step at a time.
nvr.nets5 :: Choose one square to be the bottom. | Fold the others up in your head. | Every square must land on a different side.
nvr.plan5 :: Imagine you are a bird looking straight down. | You see one square for each stack. | How tall a stack is makes no difference.
nvr.grid6 :: Look at one thing at a time: shape, then shading, then the extra detail. | See which ones each row has. | The last box has whatever its row is missing.
nvr.opposite6 :: Faces that touch on the net are never opposite. | In a straight line, opposite faces are two squares apart. | For the rest, fold it up in your head.
nvr.seq3 :: Look at one thing at a time: shape, turn, shading, dots. | What changes from one picture to the next? | Make the same change to the last one.
nvr.odd3 :: Look at one thing at a time: shape, size, shading, which way it faces. | Find what most of them share. | The odd one out breaks that rule.
nvr.reflect4 :: A reflection is flipped, like in a mirror. | Parts near the mirror line stay near it. | Parts far away stay far away, on the other side.
nvr.rotate4 :: Turn the picture in your head, or turn your head. | A turned shape is never flipped. | Check which way the bits stick out.
nvr.matrix5 :: See how the first shape changes into the second. | Did it turn, flip, or change shading? | Make the same change to the third shape.
`;
  const M = {};
  for (const line of RAW.split('\n')) { const i = line.indexOf(' :: '); if (i > 0) M[line.slice(0, i).trim()] = line.slice(i + 4).split(' | ').map((x) => x.trim()).filter(Boolean); }
  TT.LESSONS = M;
})();
