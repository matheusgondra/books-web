import type { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { environment } from "../environments/environment.development";
import { AuthService } from "./auth.service";

export const authInterceptor: HttpInterceptorFn = (request, next) => {
	const authService = inject(AuthService);

	const token = authService.token();
	if (!token || !request.url.startsWith(`${environment.apiUrl}/`)) {
		return next(request);
	}

	return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
