import { NgOptimizedImage } from "@angular/common";
import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component({
	imports: [NgOptimizedImage, RouterLink],
	selector: "app-home",
	styleUrl: "./home.css",
	templateUrl: "./home.html"
})
export class Home {}
