export type Sex='male'|'female'; export type Goal='lose'|'maintain'|'gain'; export type Intensity='light'|'moderate'|'vigorous'; export type Diet='veg'|'non-veg'|'vegan'|'eggetarian'; export type Experience='beginner'|'intermediate'|'advanced'; export type Equipment='bodyweight'|'dumbbells'|'full-gym'; export type Allergy='nuts'|'dairy'|'gluten'|'eggs'|'soy'; export type MealType='breakfast'|'lunch'|'snack'|'dinner';
export interface Profile{sex:Sex;age:number;weight:number;height:number;goal:Goal;workoutDays:number;intensity:Intensity;diet:Diet;experience:Experience;equipment:Equipment;allergies:Allergy[]}
export interface FitnessStats{bmi:number;bmiCategory:string;bmr:number;tdee:number;calories:number;protein:number;carbs:number;fat:number;water:number;idealWeightMin:number;idealWeightMax:number}
export interface Ingredient{name:string;quantity:string}
export interface Recipe{id:string;name:string;emoji:string;mealType:MealType;diet:Diet[];allergens:Allergy[];kcal:number;protein:number;carbs:number;fat:number;prepMinutes:number;ingredients:Ingredient[];steps:string[];aiGenerated?:boolean;whyItFits?:string}
export interface PlannedDay{day:string;date:string;meals:Recipe[]}
export interface Exercise{id:string;name:string;muscle:string;equipment:string[];difficulty:Experience[];sets:number;reps:string;steps:string[];mistake:string}
export interface CustomExercise{id:string;name:string;muscle:string;equipment:string}
export interface WorkoutExercise{id:string;name:string;muscle:string;sets:number;reps:string;rest:number;equipment:string}
export interface WorkoutDay{day:string;focus:string;completed:boolean;warmup:string[];exercises:WorkoutExercise[];cooldown:string[];cardio:string;cardioCalories:number}
export interface ToastMessage{id:string;message:string;type:'success'|'error'|'info'}
