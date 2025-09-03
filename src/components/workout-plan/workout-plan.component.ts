
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkoutPlan } from '../../services/gemini.service';

@Component({
  selector: 'app-workout-plan',
  templateUrl: './workout-plan.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class WorkoutPlanComponent {
  plan = input.required<WorkoutPlan>();
}
