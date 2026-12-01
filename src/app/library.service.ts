import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import type { Observable } from "rxjs";
import { EMPTY, expand, reduce } from "rxjs";
import { environment } from "../environments/environment.development";

export type Book = {
	id: string;
	title: string;
	author: string;
	isbn: string;
	pages: number;
	createdAt: string;
	updatedAt: string;
};

export type PageMetadata = {
	size: number;
	number: number;
	totalElements: number;
	totalPages: number;
};

export type PagedBooks = {
	content: Book[];
	page: PageMetadata;
};

export type Author = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
};

export type PagedAuthors = {
	content: Author[];
	page: PageMetadata;
};

export type RegisterBookPayload = Pick<Book, "title" | "author" | "isbn" | "pages">;

export type RegisterBookResponse = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
};

@Service()
export class LibraryService {
	private readonly http = inject(HttpClient);
	private readonly baseUrl = environment.apiUrl;

	registerBook(payload: RegisterBookPayload): Observable<RegisterBookResponse> {
		return this.http.post<RegisterBookResponse>(`${this.baseUrl}/book/register`, payload);
	}

	registerAuthor(name: string): Observable<Author> {
		return this.http.post<Author>(`${this.baseUrl}/author/register`, { name });
	}

	getBooks(pageNumber: number, pageSize: number): Observable<PagedBooks> {
		const params = new HttpParams().set("page", pageNumber).set("size", pageSize);

		return this.http.get<PagedBooks>(`${this.baseUrl}/book`, { params });
	}

	getAuthors(pageNumber: number, pageSize: number): Observable<PagedAuthors> {
		const params = new HttpParams().set("page", pageNumber).set("size", pageSize);

		return this.http.get<PagedAuthors>(`${this.baseUrl}/author`, { params });
	}

	getAllAuthors(pageSize: number): Observable<Author[]> {
		return this.getAuthors(0, pageSize).pipe(
			expand((response) =>
				response.page.number + 1 < response.page.totalPages
					? this.getAuthors(response.page.number + 1, pageSize)
					: EMPTY
			),
			reduce((authors, response) => [...authors, ...response.content], [] as Author[])
		);
	}
}
