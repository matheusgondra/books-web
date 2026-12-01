import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import type { Observable } from "rxjs";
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

@Service()
export class LibraryService {
	private readonly http = inject(HttpClient);
	private readonly baseUrl = environment.apiUrl;

	getBooks(pageNumber: number, pageSize: number): Observable<PagedBooks> {
		const params = new HttpParams().set("page", pageNumber).set("size", pageSize);

		return this.http.get<PagedBooks>(`${this.baseUrl}/book`, { params });
	}
}
