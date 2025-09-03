
import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from '@google/genai';

export interface Exercise {
  name: string;
  sets: string;
  reps: string;
}

export interface WorkoutDay {
  day: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  plan: WorkoutDay[];
}

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // WARNING: This is for demonstration purposes only. 
    // In a real application, securely manage your API key.
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error('API_KEY environment variable not set.');
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateWorkoutPlan(prompt: string): Promise<WorkoutPlan> {
    const workoutPlanSchema = {
      type: Type.OBJECT,
      properties: {
        plan: {
          type: Type.ARRAY,
          description: 'لیست روزهای تمرینی در هفته.',
          items: {
            type: Type.OBJECT,
            description: 'یک روز تمرینی مشخص.',
            properties: {
              day: {
                type: Type.STRING,
                description: 'عنوان روز تمرین (مثال: روز اول: سینه و پشت بازو).',
              },
              exercises: {
                type: Type.ARRAY,
                description: 'لیست حرکات تمرینی برای این روز.',
                items: {
                  type: Type.OBJECT,
                  description: 'یک حرکت تمرینی.',
                  properties: {
                    name: {
                      type: Type.STRING,
                      description: 'نام حرکت (مثال: پرس سینه هالتر).',
                    },
                    sets: {
                      type: Type.STRING,
                      description: 'تعداد ست‌ها (مثال: "4").',
                    },
                    reps: {
                      type: Type.STRING,
                      description: 'محدوده تکرارها (مثال: "10-12").',
                    },
                  },
                  required: ['name', 'sets', 'reps'],
                },
              },
            },
            required: ['day', 'exercises'],
          },
        },
      },
      required: ['plan'],
    };

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: workoutPlanSchema,
        temperature: 0.7,
      },
    });

    try {
      const jsonText = response.text.trim();
      return JSON.parse(jsonText) as WorkoutPlan;
    } catch (e) {
      console.error('Failed to parse JSON response:', response.text);
      throw new Error('Invalid JSON response from API.');
    }
  }
}
