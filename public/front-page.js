import { renderStoryCard } from "/articles.mjs";

for (const card of document.querySelectorAll("[data-story]")) {
	renderStoryCard(card);
}
