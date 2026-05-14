import config from "../savage.js";
import App from "./App.js";
import { Svg } from "./Svg/Svg.js";
import SvgElement from "./Svg/SvgElement.js";

App.init(config);

// SvgElement.init().then(() => {
	Svg.fetch("img/test1.svg").then(svg => {
		console.log(svg.toString());

		// app.appendChild(svg);
	});
// });