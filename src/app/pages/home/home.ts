import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AppLogo } from "../../components/app-logo/app-logo";

@Component({
	imports: [RouterLink, AppLogo],
	selector: "app-home",
	styleUrl: "./home.css",
	templateUrl: "./home.html"
})
export class Home {}
