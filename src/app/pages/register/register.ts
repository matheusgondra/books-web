import { Component, inject, signal } from "@angular/core";
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService, type RegisterErrorResponse } from "../../auth.service";

@Component({
	imports: [ReactiveFormsModule, RouterLink],
	selector: "app-register",
	styleUrl: "./register.css",
	templateUrl: "./register.html"
})
export class Register {
	private readonly formBuilder = inject(NonNullableFormBuilder);
	private readonly authService = inject(AuthService);
	private readonly router = inject(Router);

	protected readonly form = this.formBuilder.group({
		firstName: ["", [Validators.required, Validators.minLength(3)]],
		lastName: ["", [Validators.required, Validators.minLength(3)]],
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

		const registerPayload = this.form.getRawValue();
		this.authService.register(registerPayload).subscribe({
			next: () => this.router.navigate(["/login"]),
			error: (error: RegisterErrorResponse) => this.handleError(error),
			complete: () => this.isLoading.set(false)
		});
	}

	private handleError(error: RegisterErrorResponse): void {
		switch (error.status) {
			case 409:
				this.errorMessage.set("Usuário já cadastrado.");
				break;
			case 400:
				this.errorMessage.set("Dados inválidos. Por favor, verifique os campos.");
				break;
			default:
				this.errorMessage.set("Ocorreu um erro ao registrar o usuário.");
		}
	}
}
