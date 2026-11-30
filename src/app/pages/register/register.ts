import { Component, inject } from "@angular/core";
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";

@Component({
	imports: [ReactiveFormsModule, RouterLink],
	selector: "app-register",
	styleUrl: "./register.css",
	templateUrl: "./register.html"
})
export class Register {
	private readonly formBuilder = inject(NonNullableFormBuilder);

	protected readonly form = this.formBuilder.group({
		firstName: ["", [Validators.required, Validators.minLength(3)]],
		lastName: ["", [Validators.required, Validators.minLength(3)]],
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
