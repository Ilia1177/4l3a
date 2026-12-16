import { renderArticlePage } from "/articles.mjs";

const root = document.querySelector("[data-article]");
if (root) {
	renderArticlePage(root);
}
