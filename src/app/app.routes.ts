import type { Routes } from "@angular/router";
import { authGuard, loggedInHomeGuard } from "./auth.guard";
import { Home } from "./pages/home/home";

export const routes: Routes = [
	{
		path: "",
		canActivate: [loggedInHomeGuard],
		component: Home
	},
	{
		path: "dashboard",
		canActivate: [authGuard],
		loadComponent: () => import("./pages/dashboard/dashboard").then((m) => m.Dashboard)
	},
	{
		path: "books/new",
		canActivate: [authGuard],
		loadComponent: () => import("./pages/book-create/book-create").then((m) => m.BookCreate)
	},
	{
		path: "login",
		loadComponent: () => import("./pages/login/login").then((m) => m.Login)
	},
	{
		path: "register",
		loadComponent: () => import("./pages/register/register").then((m) => m.Register)
	},
	{
		path: "**",
		redirectTo: ""
	}
];
