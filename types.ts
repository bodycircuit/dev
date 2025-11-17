export type DayOfWeek = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export type UserRole = 'Client' | 'Coach' | 'Admin';

export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    gender?: 'Male' | 'Female' | 'Other';
    dob?: string;
    roles: UserRole[];
    avatarUrl: string;
    assignedClientIds?: number[];
    password?: string; // For mock auth
    createdAt?: string;
    updatedAt?: string;
}

export interface DaySchedule {
    workoutTemplateId: number | null;
    habitIds: number[];
}

export type ClientSchedule = {
    [week: number]: {
        [day: string]: DaySchedule; // Monday, Tuesday, etc.
    }
};

export interface Client {
    id: number;
    firstName: string;
    lastName:string;
    email: string; // Added email for login
    password?: string; // For mock auth
    dob: string;
    gender: 'Male' | 'Female' | 'Other';
    heightCm: number;
    currentWeightKg: number;
    status: 'active' | 'archived';
    avatarUrl: string;
    assignedProgramId?: number | null;
    schedule: ClientSchedule;
    dailyCalorieGoal?: number;
    dailyProteinGoalG?: number;
    dailyFatGoalG?: number;
    dailyFiberGoalG?: number;
    weekStartsOn: DayOfWeek;
    createdAt: string; // For timestamping
    updatedAt?: string;
    onboardingFitnessLevel?: string;
    onboardingLifestyle?: string;
    onboardingSupplements?: string;
    onboardingMedical?: string;
    lifestyleNotes?: string;
    medicalHistory?: string;
    weeklyCallNotes?: string;
}

export interface ClientMetric {
    date: string; // YYYY-MM-DD
    bodyWeightKg?: number;
    waistCm?: number;
    bodyFatPercentage?: number;
    caloriesKcal?: number;
    caloriesTargetKcal?: number;
    proteinG?: number;
    proteinTargetG?: number;
    stepsCt?: number;
    sleepHours?: number;
    deepSleepHours?: number; // Changed from minutes to hours for consistency
    isWorkoutDay?: boolean;
    completedHabitIds?: number[]; // Added for habit tracking

    // Macronutrients & Other
    totalFatG?: number;
    totalFatTargetG?: number;
    carbohydratesG?: number;
    carbohydratesTargetG?: number;
    caffeineMg?: number;
    caffeineTargetMg?: number;
    sugarsG?: number;
    sugarsTargetG?: number;
    dietaryFiberG?: number;
    dietaryFiberTargetG?: number;
    cholesterolMg?: number;
    cholesterolTargetMg?: number;
    saturatedFatG?: number;
    saturatedFatTargetG?: number;
    monounsaturatedFatG?: number;
    monounsaturatedFatTargetG?: number;
    polyunsaturatedFatG?: number;
    polyunsaturatedFatTargetG?: number;
    addedSugarsG?: number;
    addedSugarsTargetG?: number;
    omega3G?: number;
    omega3TargetG?: number;
    omega6G?: number;
    omega6TargetG?: number;
    
    // Minerals
    calciumMg?: number;
    calciumTargetMg?: number;
    ironMg?: number;
    ironTargetMg?: number;
    magnesiumMg?: number;
    magnesiumTargetMg?: number;
    phosphorusMg?: number;
    phosphorusTargetMg?: number;
    potassiumMg?: number;
    potassiumTargetMg?: number;
    sodiumMg?: number;
    sodiumTargetMg?: number;
    zincMg?: number;
    zincTargetMg?: number;
    copperMg?: number;
    copperTargetMg?: number;
    manganeseMg?: number;
    manganeseTargetMg?: number;
    seleniumMcg?: number;
    seleniumTargetMcg?: number;

    // Vitamins
    vitaminAIu?: number;
    vitaminAIuTarget?: number;
    vitaminEMg?: number;
    vitaminETargetMg?: number;
    vitaminDIu?: number;
    vitaminDIuTarget?: number;
    vitaminCMg?: number;
    vitaminCTargetMg?: number;
    thiaminMg?: number;
    thiaminTargetMg?: number;
    riboflavinMg?: number;
    riboflavinTargetMg?: number;
    niacinMg?: number;
    niacinTargetMg?: number;
    pantothenicAcidMg?: number;
    pantothenicAcidTargetMg?: number;
    vitaminB6Mg?: number;
    vitaminB6TargetMg?: number;
    totalFolateMcg?: number;
    totalFolateTargetMcg?: number;
    vitaminB12Mcg?: number;
    vitaminB12TargetMcg?: number;
    vitaminKMcg?: number;
    vitaminKTargetMcg?: number;
}

export interface ProgressPhoto {
    id: number;
    date: string; // YYYY-MM-DD
    url: string;
    caption?: string;
}

export interface MicronutrientIntake {
    nutrientCode: string;
    name: string;
    amount: number;
    unit: string;
    target: number;
}

export interface ChatMessage {
    id: number;
    sender: 'coach' | 'client';
    text: string;
    sentAt: string; // ISO 8601
    imageUrl?: string;
}

export interface AiRecommendation {
    id: number;
    messageText: string;
    tone: string;
}

export interface WorkoutFeedback {
    id: number;
    date: string; // YYYY-MM-DD
    workoutName: string;
    intensityRating: number; // 1-10
    clientNotes: string;
    audioNoteUrl?: string;
}

// Habit Builder Types
export interface Habit {
    id: number;
    name: string;
    description: string;
}

export interface AssignedHabit {
    habitId: number;
    days: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday')[];
}


// Meal Logging Types
export interface FoodSearchResult {
  fdcId: number;
  description: string;
  brandOwner?: string;
}

export interface ServingOption {
  name: string; // e.g., '1 cup', '1 oz', '100g'
  grams: number;
}

export interface FoodDetails {
  fdcId: number;
  description: string;
  servingOptions: ServingOption[];
  // Nutrients are per 100g
  nutrients: {
    caloriesKcal: number;
    proteinG: number;
    totalFatG: number;
    carbohydratesG: number;
  };
}

export interface MealFoodItem {
  details: FoodDetails;
  quantity: number;
  selectedServing: ServingOption;
}

export interface MealEntry {
  id: number;
  clientId: number;
  loggedAt: string; // ISO 8601
  mealName: string;
  items: MealFoodItem[];
}

// Activity Logging Types
export interface ActivityEntry {
    id: number;
    clientId: number;
    loggedAt: string; // ISO 8601
    activityName: string;
    durationMinutes: number;
}

export interface AiAnalysis {
    summary: string;
    actions: string[];
    priorityScore: number;
    priorityReasons: string[];
    recommendations: AiRecommendation[];
}

export interface ClientData {
    metrics: ClientMetric[];
    photos: ProgressPhoto[];
    micronutrients: MicronutrientIntake[];
    chatHistory: ChatMessage[];
    lifestyleNotes: string;
    medicalHistory: string;
    weeklyCallNotes: string;
    workoutFeedback: WorkoutFeedback[];
    assignedHabits: AssignedHabit[];
    mealHistory: MealEntry[];
    activityLog: ActivityEntry[];
    aiAnalysis: AiAnalysis;
}

// Program Builder Types
export interface Exercise {
    id: number;
    name: string;
    description: string;
    primaryMuscles: string[];
    videoUrl?: string;
}

export interface WorkoutExercise {
    id: number; 
    exercise: Exercise;
    sets: number | string;
    reps: string; 
    rir?: number | string; 
    durationSeconds?: number | string;
    restSeconds: number | string;
    notes?: string;
    videoUrl?: string;
}

export interface ExerciseBlock {
    id: number;
    type: 'exercise';
    workoutExercise: WorkoutExercise;
}

export interface CircuitBlock {
    id: number;
    type: 'circuit';
    exercises: WorkoutExercise[];
    rounds: number;
    restBetweenRoundsSeconds?: number;
}

export type WorkoutBlock = ExerciseBlock | CircuitBlock;

export interface WorkoutTemplate {
    id: number;
    name: string;
    description: string;
    blocks: WorkoutBlock[];
}

export interface Program {
    id: number;
    name: string;
    description: string;
    durationWeeks: number;
    startDate: string; // YYYY-MM-DD
}

// Active Workout Types
export interface LoggedSet {
    weight: string;
    reps: string;
    completed: boolean;
}