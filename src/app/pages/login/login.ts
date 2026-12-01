import { Component, inject, signal } from "@angular/core";
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../auth.service";

@Component({
	imports: [ReactiveFormsModule, RouterLink],
	selector: "app-login",
	styleUrl: "./login.css",
	templateUrl: "./login.html"
})
export class Login {
	private readonly formBuilder = inject(NonNullableFormBuilder);
	private readonly authService = inject(AuthService);
	private readonly router = inject(Router);

	protected readonly form = this.formBuilder.group({
		email: ["", [Validators.required, Validators.email]],
		password: ["", [Validators.required, Validators.minLength(6)]]
	});
	protected readonly isLoading = signal(false);
	protected readonly errorMessage = signal<string | null>(null);

	protected onSubmit(): void {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}

		this.isLoading.set(true);
		this.errorMessage.set(null);

		const payload = this.form.getRawValue();
		this.authService.login(payload).subscribe({
			next: () => void this.router.navigate(["/dashboard"]),
			error: () => {
				this.errorMessage.set("Email ou senha incorretos");
				this.isLoading.set(false);
			},
			complete: () => {
				this.isLoading.set(false);
			}
		});
	}
}
