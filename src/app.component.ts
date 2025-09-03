
import { ChangeDetectionStrategy, Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { GeminiService, WorkoutPlan } from './services/gemini.service';
import { WorkoutPlanComponent } from './components/workout-plan/workout-plan.component';
import { LoaderComponent } from './components/loader/loader.component';

interface WorkoutForm {
  goal: 'muscle_building' | 'fat_loss' | 'strength_gain';
  level: 'beginner' | 'intermediate' | 'advanced';
  days: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    CommonModule,
    WorkoutPlanComponent,
    LoaderComponent
  ],
})
export class AppComponent {
  private readonly geminiService = inject(GeminiService);

  formModel = signal<WorkoutForm>({
    goal: 'muscle_building',
    level: 'intermediate',
    days: 3,
  });

  isLoading = signal(false);
  error = signal<string | null>(null);
  workoutPlan = signal<WorkoutPlan | null>(null);

  async generatePlan(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);
    this.workoutPlan.set(null);

    const goalMap = {
      muscle_building: 'عضله سازی و هایپرتروفی',
      fat_loss: 'کاهش وزن و چربی سوزی',
      strength_gain: 'افزایش قدرت',
    };

    const levelMap = {
      beginner: 'مبتدی (کمتر از ۶ ماه سابقه)',
      intermediate: 'متوسط (۶ ماه تا ۲ سال سابقه)',
      advanced: 'پیشرفته (بیش از ۲ سال سابقه)',
    };
    
    const prompt = `
      یک برنامه تمرینی بدنسازی برای یک فرد با مشخصات زیر ایجاد کن:
      - هدف اصلی: ${goalMap[this.formModel().goal]}
      - سطح تجربه: ${levelMap[this.formModel().level]}
      - تعداد روزهای تمرین در هفته: ${this.formModel().days}
      
      برنامه باید شامل تقسیم بندی عضلات برای هر روز تمرین باشد. برای هر تمرین، نام حرکت، تعداد ست و تعداد تکرار را مشخص کن.
      لطفا پاسخ را فقط و فقط در قالب ساختار JSON که برایت تعریف شده برگردان.
    `;

    try {
      const plan = await this.geminiService.generateWorkoutPlan(prompt);
      this.workoutPlan.set(plan);
    } catch (err) {
      console.error(err);
      this.error.set('خطا در ایجاد برنامه. لطفا دوباره تلاش کنید.');
    } finally {
      this.isLoading.set(false);
    }
  }

  startOver(): void {
    this.workoutPlan.set(null);
    this.error.set(null);
    this.isLoading.set(false);
  }
}
