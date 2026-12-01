import type { HttpErrorResponse } from "@angular/common/http";
import { Component, computed, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../auth.service";
import { AppLogo } from "../../components/app-logo/app-logo";
import { type Book, LibraryService, type PageMetadata } from "../../library.service";

const PAGE_SIZE = 8;

@Component({
	imports: [AppLogo, RouterLink],
	selector: "app-dashboard",
	styleUrl: "./dashboard.css",
	templateUrl: "./dashboard.html"
})
export class Dashboard {
	private readonly authService = inject(AuthService);
	private readonly libraryService = inject(LibraryService);
	private readonly router = inject(Router);

	protected readonly books = signal<Book[]>([]);
	protected readonly page = signal<PageMetadata | null>(null);
	protected readonly requestedPage = signal(0);
	protected readonly isLoading = signal(true);
	protected readonly errorMessage = signal<string | null>(null);
	protected readonly totalBooks = computed(() => this.page()?.totalElements ?? 0);

	constructor() {
		this.loadBooks();
	}

	protected loadBooks(pageNumber = 0): void {
		this.requestedPage.set(pageNumber);
		this.isLoading.set(true);
		this.errorMessage.set(null);

		this.libraryService.getBooks(pageNumber, PAGE_SIZE).subscribe({
			next: (response) => {
				this.books.set(response.content);
				this.page.set(response.page);
			},
			error: (error: HttpErrorResponse) => {
				if (error.status === 401) {
					this.authService.logout();
					void this.router.navigate(["/login"]);
					return;
				}

				this.errorMessage.set("Não foi possível carregar sua estante. Tente novamente.");
				this.isLoading.set(false);
			},
			complete: () => this.isLoading.set(false)
		});
	}

	protected logout(): void {
		this.authService.logout();
		void this.router.navigate(["/"]);
	}

	protected previousPage(): void {
		const currentPage = this.page();
		if (currentPage && currentPage.number > 0) {
			this.loadBooks(currentPage.number - 1);
		}
	}

	protected nextPage(): void {
		const currentPage = this.page();
		if (currentPage && currentPage.number + 1 < currentPage.totalPages) {
			this.loadBooks(currentPage.number + 1);
		}
	}
}
