// AI Recommendation Engine for Gym Management System

/**
 * Calculate BMI
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 */
export const calculateBMI = (weight, height) => {
  const heightInMeters = height / 100;
  return parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));
};

/**
 * Calculate BMR and caloric goals based on member metrics
 */
export const getFitnessProfile = (metrics) => {
  const { weight, height, age, gender, goal } = metrics;
  
  // 1. Calculate BMI
  const bmi = calculateBMI(weight, height);
  let bmiCategory = 'Normal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi >= 25 && bmi < 29.9) bmiCategory = 'Overweight';
  else if (bmi >= 30) bmiCategory = 'Obese';

  // 2. Calculate BMR (Mifflin-St Jeor Equation)
  let bmr = 10 * weight + 6.25 * height - 5 * age;
  if (gender === 'Male') {
    bmr += 5;
  } else {
    bmr -= 161;
  }
  bmr = Math.round(bmr);

  // 3. Determine TDEE (Total Daily Energy Expenditure) and Target Calories
  // Activity multiplier assumed moderate (1.375)
  const tdee = Math.round(bmr * 1.375);
  let targetCalories = tdee;
  let fitnessGoal = goal || 'General Fitness';

  if (fitnessGoal === 'Weight Loss') {
    targetCalories = tdee - 500; // 500 kcal deficit
  } else if (fitnessGoal === 'Muscle Gain') {
    targetCalories = tdee + 400; // 400 kcal surplus
  }

  // Ensure minimum calories
  if (targetCalories < 1200) targetCalories = 1200;

  // 4. Calculate Macronutrient Split
  // Weight Loss: 40% Protein, 35% Carbs, 25% Fat
  // Muscle Gain: 30% Protein, 50% Carbs, 20% Fat
  // Maintenance: 30% Protein, 40% Carbs, 30% Fat
  let pPct = 0.3, cPct = 0.4, fPct = 0.3;
  if (fitnessGoal === 'Weight Loss') {
    pPct = 0.35; cPct = 0.40; fPct = 0.25;
  } else if (fitnessGoal === 'Muscle Gain') {
    pPct = 0.30; cPct = 0.50; fPct = 0.20;
  }

  const protein = Math.round((targetCalories * pPct) / 4);
  const carbs = Math.round((targetCalories * cPct) / 4);
  const fat = Math.round((targetCalories * fPct) / 9);

  return {
    bmi,
    bmiCategory,
    bmr,
    targetCalories,
    protein,
    carbs,
    fat,
    goal: fitnessGoal,
  };
};

/**
 * Generate Workout Recommendations based on BMI and Goals
 */
export const generateAIWorkoutPlan = (metrics) => {
  const profile = getFitnessProfile(metrics);
  const { goal, bmi } = profile;
  
  let difficulty = 'Intermediate';
  if (bmi > 30 || bmi < 18.5) difficulty = 'Beginner';

  let exercises = [];

  if (goal === 'Weight Loss') {
    exercises = [
      { name: 'Treadmill Interval Run', sets: 1, reps: '20 mins', duration: 20, difficulty, notes: 'Warm-up running: 1 min jog, 1 min sprint intervals' },
      { name: 'Kettlebell Swings', sets: 4, reps: '15 reps', duration: 8, difficulty, notes: 'Focus on hip hinge and core engagement' },
      { name: 'Goblet Squats', sets: 4, reps: '12-15 reps', duration: 10, difficulty, notes: 'Use a moderate weight, keep chest upright' },
      { name: 'Dumbbell Thrusters', sets: 3, reps: '12 reps', duration: 8, difficulty, notes: 'Combines front squat with overhead press' },
      { name: 'Burpees', sets: 3, reps: '10-12 reps', duration: 6, difficulty, notes: 'Cardio burner; step back instead of jumping if beginner' },
      { name: 'Plank Hold', sets: 3, reps: '45 secs', duration: 5, difficulty, notes: 'Keep body in straight line, squeeze glutes' }
    ];
  } else if (goal === 'Muscle Gain') {
    exercises = [
      { name: 'Barbell Back Squats', sets: 4, reps: '8-10 reps', duration: 12, difficulty, notes: 'Focus on depth, rest 90s between sets' },
      { name: 'Barbell Bench Press', sets: 4, reps: '8 reps', duration: 10, difficulty, notes: 'Keep elbows at 45 degrees, drive with legs' },
      { name: 'Conventional Deadlift', sets: 3, reps: '6-8 reps', duration: 12, difficulty, notes: 'Neutral spine, drive through your heels' },
      { name: 'Pull-Ups / Lat Pulldowns', sets: 4, reps: '8-12 reps', duration: 8, difficulty, notes: 'Squeeze shoulder blades at the bottom' },
      { name: 'Overhead Barbell Press', sets: 3, reps: '8-10 reps', duration: 8, difficulty, notes: 'Core tight, no bending back' },
      { name: 'Incline Dumbbell Bicep Curls', sets: 3, reps: '12 reps', duration: 6, difficulty, notes: 'Control the eccentric (lowering) phase' }
    ];
  } else {
    // General Fitness / Maintenance
    exercises = [
      { name: 'Elliptical Trainer', sets: 1, reps: '15 mins', duration: 15, difficulty, notes: 'Steady state moderate pace' },
      { name: 'Dumbbell Lunges', sets: 3, reps: '10 reps each leg', duration: 8, difficulty, notes: 'Ensure knee does not go past toe' },
      { name: 'Push-ups', sets: 3, reps: '12-15 reps', duration: 6, difficulty, notes: 'Perform on knees or incline if needed' },
      { name: 'Seated Cable Row', sets: 3, reps: '12 reps', duration: 8, difficulty, notes: 'Keep back straight, pull to lower chest' },
      { name: 'Dumbbell Lateral Raises', sets: 3, reps: '15 reps', duration: 6, difficulty, notes: 'Light weight, focus on lateral deltoids' },
      { name: 'Bicycle Crunches', sets: 3, reps: '20 reps', duration: 5, difficulty, notes: 'Slow and controlled rotation' }
    ];
  }

  return {
    goal,
    difficulty,
    exercises,
    notes: `AI generated plan for ${difficulty} level. Aim to complete this routine 3 times a week, tracking weight loads and resting 60-90s between sets.`
  };
};

/**
 * Generate Diet Recommendations based on Calories & Goal
 */
export const generateAIDietPlan = (metrics) => {
  const profile = getFitnessProfile(metrics);
  const { goal, targetCalories, protein, carbs, fat } = profile;

  let breakfast = '';
  let lunch = '';
  let dinner = '';
  let snacks = '';

  if (goal === 'Weight Loss') {
    breakfast = '3 Egg White Omelet with spinach, mushrooms, and 1 slice of whole-wheat toast. 1 cup of unsweetened green tea.';
    lunch = 'Grilled chicken breast salad (150g) with mixed greens, cherry tomatoes, cucumbers, and 1 tbsp olive oil dressing.';
    dinner = 'Baked Salmon fillet (150g) with roasted asparagus and 1/2 cup of steamed quinoa.';
    snacks = '1 cup of plain Greek yogurt with a handful of blueberries and 10 almonds.';
  } else if (goal === 'Muscle Gain') {
    breakfast = '4 Scrambled Eggs (3 whole, 1 white), 1 cup of oatmeal with 1 sliced banana, 1 tbsp honey, and 1 scoop of whey protein powder.';
    lunch = 'Lean ground beef (200g) stir-fry with brown rice (1.5 cups) and mixed vegetables (broccoli, bell peppers).';
    dinner = 'Grilled Turkey breasts (200g), large baked sweet potato (250g), and steamed green beans with butter.';
    snacks = 'Peanut butter (2 tbsp) on 2 slices of whole wheat toast and a protein shake.';
  } else {
    // General Fitness / Maintenance
    breakfast = '2 poached eggs, 1/2 avocado spread on 2 slices of sourdough toast, and a serving of mixed berries.';
    lunch = 'Tuna salad wrap in a whole wheat tortilla with lettuce, tomato, onions, and light mayo. A side of carrot sticks.';
    dinner = 'Baked chicken breast (150g) with roasted sweet potato cubes and stir-fried zucchini and carrots.';
    snacks = 'Apple slices with 1 tbsp of almond butter or a handful of mixed walnuts.';
  }

  return {
    goal,
    targetCalories,
    protein,
    carbs,
    fat,
    breakfast,
    lunch,
    dinner,
    snacks,
  };
};
