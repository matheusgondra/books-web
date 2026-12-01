import type { HttpErrorResponse } from "@angular/common/http";
import { Component, inject, signal } from "@angular/core";
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../auth.service";
import { type Author, LibraryService } from "../../library.service";

const AUTHORS_PAGE_SIZE = 100;

@Component({
	imports: [ReactiveFormsModule, RouterLink],
	selector: "app-book-create",
	styleUrl: "./book-create.css",
	templateUrl: "./book-create.html"
})
export class BookCreate {
	private readonly formBuilder = inject(NonNullableFormBuilder);
	private readonly authService = inject(AuthService);
	private readonly libraryService = inject(LibraryService);
	private readonly router = inject(Router);

	protected readonly form = this.formBuilder.group({
		title: ["", [Validators.required, Validators.pattern(/\S/)]],
		authorId: ["", Validators.required],
		isbn: ["", [Validators.required, Validators.pattern(/\S/)]],
		pages: [10, [Validators.required, Validators.min(10), Validators.pattern(/^\d+$/)]]
	});
	protected readonly authorForm = this.formBuilder.group({
		name: ["", [Validators.required, Validators.pattern(/\S/)]]
	});
	protected readonly authors = signal<Author[]>([]);
	protected readonly isLoadingAuthors = signal(true);
	protected readonly authorLoadError = signal<string | null>(null);
	protected readonly isCreatingAuthor = signal(false);
	protected readonly isSavingAuthor = signal(false);
	protected readonly authorErrorMessage = signal<string | null>(null);
	protected readonly isSaving = signal(false);
	protected readonly errorMessage = signal<string | null>(null);

	constructor() {
		this.loadAuthors();
	}

	protected loadAuthors(): void {
		this.isLoadingAuthors.set(true);
		this.authorLoadError.set(null);

		this.libraryService.getAllAuthors(AUTHORS_PAGE_SIZE).subscribe({
			next: (authors) => this.authors.set([...authors].sort((first, second) => first.name.localeCompare(second.name))),
			error: (error: HttpErrorResponse) => {
				if (this.handleUnauthorized(error)) {
					return;
				}

				this.authorLoadError.set("Não foi possível carregar os autores.");
				this.isLoadingAuthors.set(false);
			},
			complete: () => this.isLoadingAuthors.set(false)
		});
	}

	protected toggleAuthorForm(): void {
		this.isCreatingAuthor.update((isCreating) => !isCreating);
		this.authorErrorMessage.set(null);
		this.authorForm.reset();
	}

	protected createAuthor(): void {
		if (this.authorForm.invalid) {
			this.authorForm.markAllAsTouched();
			return;
		}

		this.isSavingAuthor.set(true);
		this.authorErrorMessage.set(null);

		const name = this.authorForm.controls.name.value.trim();
		this.libraryService.registerAuthor(name).subscribe({
			next: (author) => {
				this.authors.update((authors) =>
					[...authors, author].sort((first, second) => first.name.localeCompare(second.name))
				);
				this.authorLoadError.set(null);
				this.form.controls.authorId.setValue(author.id);
				this.isCreatingAuthor.set(false);
				this.authorForm.reset();
			},
			error: (error: HttpErrorResponse) => this.handleAuthorError(error),
			complete: () => this.isSavingAuthor.set(false)
		});
	}

	protected onSubmit(): void {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}

		const values = this.form.getRawValue();
		const author = this.authors().find((item) => item.id === values.authorId);
		if (!author) {
			this.form.controls.authorId.setErrors({ required: true });
			this.form.controls.authorId.markAsTouched();
			return;
		}

		this.isSaving.set(true);
		this.errorMessage.set(null);

		this.libraryService
			.registerBook({
				title: values.title.trim(),
				author: author.name,
				isbn: values.isbn.trim(),
				pages: values.pages
			})
			.subscribe({
				next: () => void this.router.navigate(["/dashboard"]),
				error: (error: HttpErrorResponse) => this.handleError(error),
				complete: () => this.isSaving.set(false)
			});
	}

	private handleAuthorError(error: HttpErrorResponse): void {
		this.isSavingAuthor.set(false);

		if (this.handleUnauthorized(error)) {
			return;
		}

		switch (error.status) {
			case 400:
				this.authorErrorMessage.set("Informe um nome de autor válido.");
				break;
			case 409:
				this.authorErrorMessage.set("Esse autor já está cadastrado. Selecione-o na lista.");
				this.loadAuthors();
				break;
			default:
				this.authorErrorMessage.set("Não foi possível cadastrar o autor. Tente novamente.");
		}
	}

	private handleError(error: HttpErrorResponse): void {
		this.isSaving.set(false);

		if (this.handleUnauthorized(error)) {
			return;
		}

		switch (error.status) {
			case 400:
				this.errorMessage.set("Confira os dados informados e tente novamente.");
				break;
			case 409:
				this.errorMessage.set("Este livro já está cadastrado na sua estante.");
				break;
			default:
				this.errorMessage.set("Não foi possível cadastrar o livro. Tente novamente.");
		}
	}

	private handleUnauthorized(error: HttpErrorResponse): boolean {
		if (error.status !== 401) {
			return false;
		}

		this.authService.logout();
		void this.router.navigate(["/login"]);
		return true;
	}
}
