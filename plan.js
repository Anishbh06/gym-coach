// Plan data. Rotation = next workout in order (not fixed weekdays), so a missed day never skips a session.
// Beginner logic (ACSM novice guidance): start with 2 sets, machines first, effort RPE 6, 3 full-body days; add volume after 2 weeks.
const PLAN = {
  profile: {diet:'non-veg', gym_time:'any', min_days:3, goal_days:4, gym_days:[3,6,0], gym_days_week:{'2026-12-07':[5,6,0]}}, // gym_days: JS getDay (3=Wed 6=Sat 0=Sun), any time. gym_days_week: one-off swap for the week starting that Monday (catch-up week),
  targets: {kcal:1850, protein:140, steps:9000, water_l:3, sleep_h:7, sat_fat_g_max:15, salt_g_max:5},
  phases: [
    {id:1, name:'Foundation', label:'Weeks 1-2', days:3, effort:'RPE 6 - stop with 3-4 reps still in the tank', rotation:['FA','FB','FC'],
     why:'You are restarting. 2 sets on machines teach the movements, wake up the muscles and keep soreness low. Consistency beats intensity now.'},
    {id:2, name:'Build', label:'Week 3 onwards', days:4, effort:'RPE 7-8 - last 2 reps hard but clean', rotation:['A','B','C','D'],
     why:'Body has adapted. 3 sets, 4 days (upper / lower split), add weight when you hit the top reps on every set.'}
  ],
  workouts: {
    FA:{name:'Full body A', ex:[['Leg press',2,'10-12'],['Chest press machine',2,'10-12'],['Lat pulldown',2,'10-12'],['Plank (sec)',2,'20-30'],['Treadmill incline walk (min)',1,'10']]},
    FB:{name:'Full body B', ex:[['Goblet squat to bench',2,'10-12'],['Seated row machine',2,'10-12'],['Shoulder press machine',2,'10-12'],['Glute bridge',2,'12-15'],['Treadmill incline walk (min)',1,'10']]},
    FC:{name:'Full body C', ex:[['Leg curl',2,'10-12'],['Chest press machine',2,'10-12'],['Lat pulldown',2,'10-12'],['Leg press',2,'10-12'],['Treadmill incline walk (min)',1,'10']]},
    A:{name:'Upper A', ex:[['Chest press machine',3,'8-12'],['Lat pulldown',3,'8-12'],['Shoulder press machine',3,'10'],['Seated row machine',3,'10'],['Triceps pushdown',2,'12'],['DB biceps curl',2,'12']]},
    B:{name:'Lower A', ex:[['Leg press',3,'10-12'],['DB Romanian deadlift',3,'10'],['Leg curl',3,'12'],['Standing calf raise',3,'15'],['Plank (sec)',3,'30-45']]},
    C:{name:'Upper B', ex:[['Incline DB press',3,'8-12'],['Assisted pull-up',3,'8-10'],['Lateral raise',3,'12-15'],['Chest-supported row',3,'10'],['Face pull',2,'15'],['Hammer curl',2,'12']]},
    D:{name:'Lower B', ex:[['Goblet squat to bench',3,'10-12'],['Hip thrust',3,'10-12'],['Walking lunge',2,'10'],['Leg extension',3,'12'],['Back extension',2,'12']]},
    H:{name:'Home 20 min (no equipment)', note:'3 rounds, 45 s rest. Counts as a session. Never zero!', ex:[['Push-ups (knees ok)',3,'6-10'],['Bodyweight squat to chair',3,'12-15'],['Reverse lunge',3,'8'],['Table row',3,'10'],['Home glute bridge',3,'15'],['Plank (sec)',3,'20-30']]}
  },
  // How-to library. m = where / which machine. s = steps. t = tip. w = how to pick the weight. alt = easier option.
  info: {
    'Leg press':{m:'Leg press machine - a seat you lie back in, you push a foot platform away',s:['Sit with your back and hips flat on the pad; set the seat so knees are about 90 degrees at the bottom','Feet shoulder-width, in the middle of the platform','Put the pin in the lightest plate, pick the weight, release the safety handles','Push through your heels until legs are almost straight - do not lock the knees','Lower slowly (2-3 seconds) back to 90 degrees. Breathe out when pushing'],t:'Hips and lower back must stay on the pad. Knees point the same way as your toes.',w:'Start with the lightest weight you can do 12 slow reps with, then add 1 plate per side when it feels easy.',alt:'Bodyweight squat to a chair'},
    'Chest press machine':{m:'Chest press machine - seated, two handles at chest height, you push forward',s:['Adjust the seat so the handles are level with the middle of your chest','Sit back, shoulders down and back, feet flat','Push the handles forward until arms are almost straight','Return slowly (2-3 seconds) until you feel a light chest stretch'],t:'Do not shrug your shoulders or let your back arch off the pad.',w:'Pick a weight you can push for 12 clean reps with 3-4 left in the tank.',alt:'Push-ups on knees or against a wall'},
    'Lat pulldown':{m:'Lat pulldown machine - tall cable machine with a wide bar overhead and a thigh pad',s:['Set the thigh pad so your legs are locked in snugly','Grab the bar a little wider than your shoulders, palms forward','Sit tall, lean back very slightly, chest up','Pull the bar to your upper chest, driving elbows down towards your hips','Let it back up slowly until arms are straight'],t:'Do not yank with your body. If you have to lean far back, the weight is too heavy.',w:'About half your bodyweight is too much for now - start light and feel your back working.',alt:'Assisted pull-up machine or towel row at home'},
    'Seated row machine':{m:'Seated row machine - chest pad, handles in front, you pull towards your body',s:['Adjust the seat so the chest pad sits on your breastbone and arms reach the handles','Sit tall, shoulders down','Pull handles back by squeezing shoulder blades together','Pause 1 second, return slowly with arms fully straight'],t:'Lead with your elbows, not your hands. Do not lean back.',w:'Light first - the squeeze matters more than the weight.',alt:'Table row at home'},
    'Shoulder press machine':{m:'Shoulder press machine - seated, handles at shoulder height, you push overhead',s:['Set the seat so the handles are at shoulder height','Back flat on the pad, core tight','Press up until arms are almost straight','Lower slowly to shoulder level'],t:'Do not arch your back. Breathe out as you press.',w:'Start light - shoulders tire fast.',alt:'Lateral raises with very light dumbbells'},
    'Leg curl':{m:'Leg curl machine - seated (pad on top of ankles) or lying face down',s:['Adjust the pad to sit just above your heels','Back flat on the seat, knees lined up with the machine pivot','Curl your heels towards your glutes','Pause, then lower slowly'],t:'Do not lift your hips. Slow on the way down.',w:'Light - hamstrings cramp easily when you restart.',alt:'Glute bridge'},
    'Leg extension':{m:'Leg extension machine - seated, pad on the front of your ankles',s:['Set the back so your knees line up with the pivot','Pad just above your ankles','Straighten legs until almost locked, squeeze the thighs','Lower slowly'],t:'No swinging. Keep your hips on the seat.',w:'Light - knees dislike heavy extensions at the start.',alt:'Bodyweight squat to chair'},
    'Plank (sec)':{m:'Floor / mat',s:['Forearms on the floor, elbows under shoulders','Legs straight (or knees down if too hard)','Squeeze glutes and belly so your body is one straight line','Hold the seconds shown, breathe normally'],t:'Hips not sagging, not high. Stop when form breaks.',w:'Time, not weight. Start with 20 s.',alt:'Knees on the floor'},
    'Treadmill incline walk (min)':{m:'Treadmill',s:['Set speed 4-5 km/h and incline 4-6 %','Stand tall, do not hold the rails (or only lightly)','Walk for the minutes shown - you should be able to talk'],t:'This is easy fat-burning cardio, not a test. Stop if dizzy.',w:'Comfortable pace. Add 1 minute each week.',alt:'Walk outside'},
    'Goblet squat to bench':{m:'One dumbbell + a bench (or chair) behind you',s:['Hold one dumbbell upright against your chest with both hands','Feet shoulder-width, toes slightly out','Sit back and down like sitting on the bench, chest up','Lightly touch the bench, then stand up pushing through the whole foot'],t:'Knees follow your toes. The bench makes depth safe and repeatable.',w:'Start with 5-8 kg or even no weight.',alt:'Bodyweight squat to chair'},
    'Glute bridge':{m:'Floor / mat',s:['Lie on your back, knees bent, feet flat hip-width','Push through heels and squeeze glutes to lift hips','Hold the top for 1 second - straight line from knees to shoulders','Lower slowly'],t:'Do not arch your lower back. Feel it in the glutes, not the back.',w:'Bodyweight first.',alt:'Hip thrust when stronger'},
    'Home glute bridge':{m:'Floor / mat',s:['Lie on your back, knees bent, feet flat','Squeeze glutes and lift hips','Pause 1 s at the top, lower slowly'],t:'Squeeze, do not arch.',w:'Bodyweight.',alt:'-'},
    'Triceps pushdown':{m:'Cable machine with a rope or short bar at the top',s:['Stand close to the cable, elbows tucked at your sides','Push the handle down until arms are straight','Slowly let it back up to chest height - elbows do not move'],t:'Only the forearms move.',w:'Light - 10-15 kg to start.',alt:'Bench dips later'},
    'DB biceps curl':{m:'Dumbbells',s:['Stand tall, dumbbells at your sides, palms forward','Curl up without moving your elbows forward','Lower slowly'],t:'No swinging your back.',w:'Start 4-6 kg each.',alt:'-'},
    'Hammer curl':{m:'Dumbbells',s:['Hold dumbbells with palms facing each other','Curl up keeping elbows still','Lower slowly'],t:'Same as curl, different grip.',w:'4-6 kg each.',alt:'-'},
    'DB Romanian deadlift':{m:'Dumbbells (or a barbell) - in the free-weights area',s:['Stand tall holding dumbbells in front of thighs','Push hips back, soft knees, back flat - dumbbells slide down your legs','Go down until you feel a hamstring stretch (about knee height)','Squeeze glutes to stand tall'],t:'The movement is a hip hinge, not a squat. Keep a flat back - stop if it rounds.',w:'Light dumbbells (6-10 kg each). Learn the hinge first.',alt:'Glute bridge'},
    'Standing calf raise':{m:'Calf raise machine, or the edge of a step',s:['Balls of your feet on the edge, heels hanging','Rise onto your toes as high as you can','Pause 1 s, lower below the step level slowly'],t:'Full range, no bouncing.',w:'Bodyweight at first.',alt:'-'},
    'Incline DB press':{m:'Adjustable bench (30 degrees) + dumbbells',s:['Set the bench to a low incline, dumbbells on your thighs, lie back','Press the dumbbells up over your upper chest','Lower slowly until elbows are about 90 degrees'],t:'Wrists stay straight, shoulder blades pinched.',w:'Start 6-8 kg each - dumbbells are harder than the machine.',alt:'Chest press machine'},
    'Assisted pull-up':{m:'Assisted pull-up machine - knee pad and a weight stack (MORE weight = EASIER)',s:['Pick a high assist weight so the first reps are easy','Kneel on the pad, grab the handles','Pull your chest towards the bar','Lower slowly. Reduce the assist weight over weeks'],t:'Do not kick or swing.',w:'Choose assist so you can do 8 reps with good form.',alt:'Lat pulldown'},
    'Lateral raise':{m:'Light dumbbells',s:['Stand tall, dumbbells at your sides','Lift arms out to the side to shoulder height with a slight elbow bend','Lower slowly'],t:'Light weight. Do not shrug.',w:'2-4 kg each.',alt:'-'},
    'Chest-supported row':{m:'Row machine with a chest pad, or an incline bench + dumbbells',s:['Chest on the pad, feet planted','Pull elbows back, squeeze shoulder blades','Lower slowly'],t:'The pad protects your back - no body swing.',w:'Light first.',alt:'Seated row machine'},
    'Face pull':{m:'Cable station with a rope at face height',s:['Set the cable at face height with the rope','Pull the rope to your face, elbows high, hands apart','Squeeze shoulder blades, return slowly'],t:'Good for posture. Keep it light.',w:'Light, 8-12 kg.',alt:'-'},
    'Hip thrust':{m:'Bench + dumbbell or barbell (or just bodyweight)',s:['Upper back on the bench edge, feet flat','Drive through heels, squeeze glutes until hips are level with knees','Pause 1 s, lower slowly'],t:'Chin tucked, ribs down. Do not arch your lower back.',w:'Bodyweight, then a dumbbell on your hips.',alt:'Glute bridge'},
    'Walking lunge':{m:'Open floor, optional dumbbells',s:['Step forward and lower until both knees are about 90 degrees','Push through the front foot and step into the next lunge','Keep your torso upright'],t:'Take a long enough step so the front knee stays over the ankle.',w:'Bodyweight first. Hold a wall if balance is shaky.',alt:'Reverse lunge'},
    'Back extension':{m:'45-degree back extension bench (Roman chair)',s:['Hips on the pad, ankles hooked, arms crossed over your chest','Lower your torso with a flat back','Raise until your body is in a straight line - do not over-arch'],t:'Slow and controlled. Straight line at the top is enough.',w:'Bodyweight.',alt:'Glute bridge'},
    'Push-ups (knees ok)':{m:'Floor',s:['Hands slightly wider than shoulders, body straight (knees down is fine)','Lower your chest towards the floor, elbows about 45 degrees from your body','Push back up'],t:'Make it easier: hands on a bench or wall.',w:'Bodyweight.',alt:'Wall push-ups'},
    'Bodyweight squat to chair':{m:'Chair or sofa edge',s:['Stand in front of the chair, feet shoulder-width','Sit back and down, touch the chair lightly','Stand up pushing through your heels'],t:'Knees follow your toes.',w:'Bodyweight.',alt:'-'},
    'Reverse lunge':{m:'Floor',s:['Step one foot back and lower the back knee towards the floor','Push through the front heel to stand','Alternate legs'],t:'Hold a wall if you wobble.',w:'Bodyweight.',alt:'-'},
    'Table row':{m:'A sturdy table',s:['Lie under a sturdy table, grab the edge','Keep your body straight, pull your chest to the table','Lower slowly'],t:'Make it easier by bending your knees.',w:'Bodyweight.',alt:'Backpack row'}
  },
  rules: [
    'Miss the morning -> do it in the evening. Miss both -> Home 20 min. 3 sessions a week is the floor.',
    'Effort scale (RPE): 6 = you could do 4 more reps, 8 = 2 more reps. Stay near 6-7 for the first weeks.',
    'Progress: when you hit the top reps on every set, add the smallest weight next time.',
    'Soreness 1-3 days after is normal. Sharp or joint pain = stop that exercise and swap it.',
    'Chest pain, breathlessness, dizziness or palpitations -> stop and see a doctor. With any family history of heart disease, get a BP / lipid / ECG check before hard training.'
  ],
  meals: {
    breakfast:['3-egg omelette + banana + glass of milk (~25 g protein)','Oats 40 g + milk + 1 whey scoop (~36 g)','Curd bowl + 2 boiled eggs + sprouts (~27 g)'],
    lunch:['Ask mom: dal + roti + sabzi + curd - and add 2 boiled eggs or 100 g paneer','Rice 1 cup + chicken / fish curry bowl + salad','If outside: chicken / egg thali, skip extra rice and fried items'],
    snack:['Whey + banana (~25 g)','2 boiled eggs','Roasted chana 40 g + curd','Peanuts 30 g + fruit'],
    dinner:['Tandoori / grilled chicken 150 g + 2 roti + salad (~50 g)','Egg bhurji (3 eggs) + 2 roti + curd','Fish curry + 1 cup rice','Outside rule: tandoori, egg roll, grilled - skip biryani, fries, cola']
  },
  foods: [
    ['Egg boiled',78,6],['Omelette 2 eggs',190,13],['Chicken breast 150g',250,46],['Chicken curry 1 bowl',250,22],['Fish curry 1 bowl',220,20],
    ['Dal 1 katori',130,7],['Roti 1',100,3],['Rice 1 cup',200,4],['Curd 1 cup',100,6],['Paneer 100g',265,18],
    ['Whey 1 scoop',120,24],['Oats 40g + milk',250,12],['Sprouts bowl',120,9],['Milk toned 250ml',150,8],['Banana',105,1],
    ['Peanuts 30g',170,7],['Idli x2',120,4],['Dosa 1',170,4],['Biryani plate (outside)',600,25],['Samosa 1',260,4],
    ['Fried chicken 2pc',450,25],['Chicken roll (outside)',450,22],['Fruit bowl',100,1],['Roasted chana 40g',150,8]
  ]
};
PLAN.start={
'Leg press':[50,'Pick 50 kg. OK range 40-70 (plate-loaded: count the plates + sled)'],
'Chest press machine':[25,'Pick 25 kg. OK range 20-35'],'Lat pulldown':[30,'Pick 30 kg. OK range 25-40'],'Seated row machine':[30,'Pick 30 kg. OK range 25-40'],
'Shoulder press machine':[15,'Pick 15 kg. OK range 10-25'],'Leg curl':[25,'Pick 25 kg. OK range 20-35'],'Leg extension':[25,'Pick 25 kg. OK range 20-35'],
'Plank (sec)':[0,'Bodyweight - hold 20-30 sec'],'Treadmill incline walk (min)':[0,'Speed 4-5 km/h, incline 5-8%'],
'Goblet squat to bench':[10,'Pick one 10 kg dumbbell at chest (or bodyweight first). OK range 8-14'],'Glute bridge':[0,'Bodyweight'],'Home glute bridge':[0,'Bodyweight'],
'Triceps pushdown':[15,'Pick 15 kg. OK range 10-25'],'DB biceps curl':[6,'Pick 6 kg in each hand. OK range 4-8'],'Hammer curl':[6,'Pick 6 kg in each hand. OK range 4-8'],
'DB Romanian deadlift':[10,'Pick 10 kg in each hand. OK range 8-14'],'Standing calf raise':[0,'Bodyweight first; machine 25-40 kg later'],
'Incline DB press':[10,'Pick 10 kg in each hand. OK range 8-12'],'Assisted pull-up':[40,'ASSIST 40 kg (more assist = easier). OK range 30-50'],
'Lateral raise':[4,'Pick 4 kg in each hand (2-4 only) - strict form'],'Chest-supported row':[10,'Pick 10 kg in each hand. OK range 8-12'],
'Face pull':[10,'Pick 10 kg rope on the cable. OK range 8-15'],'Hip thrust':[20,'Empty 20 kg bar. OK range bodyweight-40'],
'Walking lunge':[0,'Bodyweight first, then 4-6 kg each hand'],'Back extension':[0,'Bodyweight'],
'Push-ups (knees ok)':[0,'Bodyweight'],'Bodyweight squat to chair':[0,'Bodyweight'],'Reverse lunge':[0,'Bodyweight'],'Table row':[0,'Bodyweight']
};
PLAN.source='Starting weights come from beginner strength standards: a male beginner 1RM is ~1.0x bodyweight on leg press and ~0.5x on lat pulldown; 10-12 rep working weight is ~60-70% of that. Gym stacks differ, so treat as a starting point and use Find your weight.';
PLAN.findWeight=['Pick a light weight and do 12 slow reps.','Ask: could I have done 3-4 more? YES = right weight. Could do 6+ more = add 1 plate/2.5 kg and retry next set. Struggled by rep 8 = go lighter.','Write what you used. Week 1 is for learning the movement - light is correct, not weak. Add weight only when every set hits the top reps.'];
PLAN.warmup=['5 min easy walk on the treadmill','Arm circles x10 each way, hip circles x10','1 very light practice set of your first exercise (12 reps)'];
PLAN.cooldown=['2-3 min slow walk','Stretch chest, quads and hamstrings 20-30 sec each','Drink water, eat protein within 1-2 hours'];
PLAN.day1=['Arrive 10 min early and ask the trainer to show you each machine once - it is free and normal.','Sets = rounds, reps = lifts per round. 2x10-12 means 10-12 lifts, rest 60-90 sec, repeat once.','Lift for 1-2 sec, lower for 2-3 sec. Never jerk the weight. Breathe out on the effort.','Stop a set if you feel sharp pain, dizziness or chest pain. Dull muscle ache the next 1-2 days is normal.','You should finish feeling you could do 3-4 more reps. If wrecked, you went too heavy.'];
// tag: P = you prepare (2 min, no cooking), M = ask mom, O = order / buy outside
PLAN.diet=[
 {d:'Mon',m:[['Oats 40 g + 250 ml milk + 1 whey scoop + banana (microwave 2 min)',500,37,'P'],["Mom's lunch: dal + 2 roti + sabzi + curd. ASK: add 2 boiled eggs",640,32,'M'],['Roasted chana 40 g + 1 cup curd',250,14,'P'],['Tandoori / grilled chicken 150 g + 2 roti + salad',560,50,'O']]},
 {d:'Tue',m:[['3 boiled eggs + banana + 250 ml milk',440,28,'P'],["Mom's lunch + 100 g paneer or 2 eggs on the side",640,32,'M'],['Whey scoop in water + 1 banana',210,25,'P'],['Chicken curry bowl + 2 roti + salad',620,40,'O']]},
 {d:'Wed',m:[['1 cup curd + 2 boiled eggs + sprouts bowl',420,30,'P'],['Outside: chicken / egg thali, skip extra rice and fried items',650,38,'O'],['Whey scoop in water + 1 fruit',210,25,'P'],['Fish curry + 1 cup rice + salad',560,35,'O']]},
 {d:'Thu',m:[['Oats 40 g + milk + 1 whey scoop + banana',500,37,'P'],["Mom's lunch: rice + dal/sabzi + curd. ASK: 2 boiled eggs",630,30,'M'],['Whey scoop + banana',210,25,'P'],['Chicken curry bowl + 2 roti + salad',620,40,'O']]},
 {d:'Fri',m:[['Idli x3 + sambar + 2 boiled eggs',480,24,'O'],["Mom's lunch + curd. ASK: add chicken / egg",630,30,'M'],['Whey scoop + banana',210,25,'P'],['Tandoori chicken 150 g + 2 roti + salad',560,50,'O']]},
 {d:'Sat',m:[['3 boiled eggs + toast x2 + milk',520,30,'P'],['Chicken roll (egg-less, light mayo) or chicken rice bowl',600,38,'O'],['Whey scoop + banana',210,25,'P'],['Egg curry (3 eggs) + 2 roti',600,28,'O']]},
 {d:'Sun',m:[['Curd + 2 boiled eggs + fruit bowl',400,22,'P'],["Home lunch: chicken or fish curry + 1 cup rice + dal",750,42,'M'],['Whey scoop + banana',210,25,'P'],['Chicken tikka / grilled chicken 150 g + 2 roti + salad',560,50,'O']]}
];
PLAN.shop=['Eggs - 2 dozen (boiled in batches, or ask mom to boil 6 on Sunday)','Milk - toned, 250 ml/day','Curd - 1 cup/day','Oats - 1 packet','Whey protein - 1 tub (24 g/scoop)','Bananas + 1 other fruit','Peanuts, roasted chana (ready packs)','Sprouts packet, paneer 200 g','Bread / roti-ready: whole wheat toast'];
