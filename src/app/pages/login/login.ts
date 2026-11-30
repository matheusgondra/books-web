import { Component, inject } from "@angular/core";
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";

@Component({
	imports: [ReactiveFormsModule, RouterLink],
	selector: "app-login",
	styleUrl: "./login.css",
	templateUrl: "./login.html"
})
export class Login {
	private readonly formBuilder = inject(NonNullableFormBuilder);

	protected readonly form = this.formBuilder.group({
		email: ["", [Validators.required, Validators.email]],
		password: ["", [Validators.required, Validators.minLength(6)]]
	});

	protected onSubmit(): void {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}

		const payload = this.form.getRawValue();
		console.log("Dados do formulário:", payload);
	}
}
