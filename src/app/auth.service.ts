import { HttpClient, type HttpErrorResponse } from "@angular/common/http";
import { inject, Service, signal } from "@angular/core";
import { catchError, type Observable, tap, throwError } from "rxjs";
import { environment } from "../environments/environment.development";

export type LoginResponse = {
	accessToken: string;
};

export type RegisterResponse = {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	createdAt: string;
	updatedAt: string;
};

export type RegisterErrorResponse = {
	status: number;
	error: string;
};

export type LoginPayload = {
	email: string;
	password: string;
};

export type RegisterPayload = {
	firstName: string;
	lastName: string;
	email: string;
	password: string;
};

@Service()
export class AuthService {
	private readonly http = inject(HttpClient);
	private readonly baseUrl = environment.apiUrl;

	readonly token = signal<string | null>(localStorage.getItem("accessToken"));
	readonly currentUser = signal<RegisterResponse | null>(null);

	login(creadentials: LoginPayload): Observable<LoginResponse> {
		return this.http
			.post<LoginResponse>(`${this.baseUrl}/login`, creadentials)
			.pipe(tap((response) => this.handleLoginResponse(response)));
	}

	register(userData: RegisterPayload): Observable<RegisterResponse> {
		return this.http.post<RegisterResponse>(`${this.baseUrl}/signup`, userData).pipe(
			tap((response) => this.handleRegisterResponse(response)),
			catchError((error: HttpErrorResponse) => {
				const mappedError = this.mapRegisterError(error);
				return throwError(() => mappedError);
			})
		);
	}

	logout(): void {
		localStorage.removeItem("accessToken");
		this.token.set(null);
		this.currentUser.set(null);
	}

	private mapRegisterError(error: HttpErrorResponse): RegisterErrorResponse {
		return {
			status: error.status,
			error: error.error?.message || "An unknown error occurred during registration."
		};
	}

	private handleLoginResponse(response: LoginResponse): void {
		localStorage.setItem("accessToken", response.accessToken);
		this.token.set(response.accessToken);
	}

	private handleRegisterResponse(response: RegisterResponse): void {
		this.currentUser.set(response);
	}
}
