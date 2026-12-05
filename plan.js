// Plan data – edit here (or ask Claude to). Rotation = next workout in order, NOT fixed weekdays, so a missed day never skips a session.
const PLAN = {
  goals: [], // set on first run in the app (kept on the device, not in this file)
  profile: {diet:'non-veg', gym_time:'morning', min_days:3, target_days:4},
  targets: {kcal:1850, protein:140, steps:9000, water_l:3, sleep_h:7, sat_fat_g_max:15, salt_g_max:5},
  rotation: [
    {id:'A', name:'Upper A', ex:[['Chest press machine / DB bench',3,'8-12'],['Lat pulldown',3,'8-12'],['Seated DB shoulder press',3,'10'],['Seated cable row',3,'10'],['Triceps pushdown',2,'12'],['DB biceps curl',2,'12']]},
    {id:'B', name:'Lower A', ex:[['Leg press',3,'10-12'],['DB Romanian deadlift',3,'10'],['Leg curl',3,'12'],['Standing calf raise',3,'15'],['Plank (sec)',3,'30-45']]},
    {id:'C', name:'Upper B', ex:[['Incline DB press',3,'8-12'],['Assisted pull-up / neutral pulldown',3,'8-10'],['Lateral raise',3,'12-15'],['Chest-supported row',3,'10'],['Face pull',2,'15'],['Hammer curl',2,'12']]},
    {id:'D', name:'Lower B', ex:[['Goblet squat',3,'10-12'],['Hip thrust / glute bridge',3,'10-12'],['Walking lunge (per leg)',2,'10'],['Leg extension',3,'12'],['Back extension',2,'12']]}
  ],
  home: {id:'H', name:'Home 20 min (no equipment)', ex:[['Push-ups (knees ok)',3,'max-2'],['Bodyweight squats',3,'20'],['Reverse lunges (per leg)',3,'10'],['Table / backpack rows',3,'12'],['Glute bridge',3,'15'],['Plank (sec)',3,'30-45']], note:'3 rounds, 45 s rest. Counts as a session. Never zero!'},
  rules: [
    'Miss the morning -> do it in the evening. Miss both -> Home 20 min. 3 sessions a week is the floor, 4 the target.',
    'Warm up 5 min. Last 2 reps hard but clean. When you hit the top reps on all sets, add the smallest weight next time.',
    'Walk 10 min after meals; aim for the daily step target.',
    'Heart-first: chest pain, breathlessness, dizziness or palpitations -> stop and see a doctor. With any family history of heart disease, get a BP / lipid / ECG check before hard training.'
  ],
  // kcal / protein are rough estimates per serving (Indian home + outside food)
  foods: [
    ['Egg boiled',78,6],['Omelette 2 eggs',190,13],['Chicken breast 150g',250,46],['Chicken curry 1 bowl',250,22],['Fish curry 1 bowl',220,20],
    ['Dal 1 katori',130,7],['Roti 1',100,3],['Rice 1 cup',200,4],['Curd 1 cup',100,6],['Paneer 100g',265,18],
    ['Whey 1 scoop',120,24],['Oats 40g + milk',250,12],['Sprouts bowl',120,9],['Milk toned 250ml',150,8],['Banana',105,1],
    ['Peanuts 30g',170,7],['Idli x2',120,4],['Dosa 1',170,4],['Biryani plate (outside)',600,25],['Samosa 1',260,4],
    ['Fried chicken 2pc',450,25],['Chicken roll (outside)',450,22],['Fruit bowl',100,1]
  ]
};
