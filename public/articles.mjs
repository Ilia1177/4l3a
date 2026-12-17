export const DEFAULT_PREVIEW_PARAGRAPHS = 3;

export function articleJsonUrl(slug) {
	return `/articles/${encodeURIComponent(slug)}.json`;
}

export function previewBody(article, limit = article?.previewParagraphs) {
	const count =
		Number.isInteger(limit) && limit >= 0 ? limit : DEFAULT_PREVIEW_PARAGRAPHS;
	return Array.isArray(article?.body) ? article.body.slice(0, count) : [];
}

export function previewColumnCount(article) {
	const count = previewBody(article).length;
	return Math.max(1, Math.min(count, 3));
}

export function validateArticle(article) {
	if (article === null || typeof article !== "object") {
		throw new Error("Article must be an object");
	}
	for (const field of ["slug", "kicker", "title", "deck", "byline", "date"]) {
		if (typeof article[field] !== "string" || article[field].trim() === "") {
			throw new Error(`Article field "${field}" must be a non-empty string`);
		}
	}
	if (
		!Array.isArray(article.body) ||
		article.body.length === 0 ||
		article.body.some(
			(paragraph) => typeof paragraph !== "string" || paragraph.trim() === "",
		)
	) {
		throw new Error(
			'Article field "body" must be a non-empty array of non-empty strings',
		);
	}
	if (
		article.previewParagraphs !== undefined &&
		(!Number.isInteger(article.previewParagraphs) ||
			article.previewParagraphs < 0)
	) {
		throw new Error(
			'Article field "previewParagraphs" must be a non-negative integer',
		);
	}
	if (article.figure !== undefined) {
		const { figure } = article;
		if (figure === null || typeof figure !== "object") {
			throw new Error('Article field "figure" must be an object');
		}
		for (const field of ["src", "alt", "caption"]) {
			if (typeof figure[field] !== "string") {
				throw new Error(`Figure field "${field}" must be a string`);
			}
		}
		for (const field of ["width", "height"]) {
			if (!Number.isInteger(figure[field]) || figure[field] <= 0) {
				throw new Error(`Figure field "${field}" must be a positive integer`);
			}
		}
	}
	if (article.sections !== undefined) {
		if (
			!Array.isArray(article.sections) ||
			article.sections.length === 0 ||
			article.sections.some(
				(section) =>
					section === null ||
					typeof section !== "object" ||
					typeof section.title !== "string" ||
					section.title.trim() === "" ||
					typeof section.description !== "string" ||
					section.description.trim() === "",
			)
		) {
			throw new Error(
				'Article field "sections" must be a non-empty array of objects with non-empty "title" and "description" strings',
			);
		}
	}
	return article;
}

export async function loadArticle(slug) {
	const response = await fetch(articleJsonUrl(slug));
	if (!response.ok) {
		throw new Error(
			`Failed to load article "${slug}" (HTTP ${response.status})`,
		);
	}
	return validateArticle(await response.json());
}

function setText(root, selector, text) {
	const element = root.querySelector(selector);
	if (element) {
		element.textContent = text;
	}
	return element;
}

function createFigure(figure, className) {
	const element = document.createElement("figure");
	element.className = className;

	const image = document.createElement("img");
	image.src = figure.src;
	image.width = figure.width;
	image.height = figure.height;
	image.alt = figure.alt;
	element.append(image);

	const caption = document.createElement("figcaption");
	caption.textContent = figure.caption;
	element.append(caption);

	return element;
}

function applyFigure(
	container,
	article,
	figureSelector,
	bodySelector,
	className,
) {
	const existing = container.querySelector(figureSelector);
	if (!article.figure) {
		existing?.remove();
		return;
	}
	const figure = createFigure(article.figure, className);
	if (existing) {
		existing.replaceWith(figure);
		return;
	}
	const body = container.querySelector(bodySelector);
	if (body) {
		body.before(figure);
	}
}

function fillBody(container, paragraphs) {
	const elements = paragraphs.map((text) => {
		const paragraph = document.createElement("p");
		paragraph.textContent = text;
		return paragraph;
	});
	container.replaceChildren(...elements);
}

function showError(container, bodySelector) {
	const body = container.querySelector(bodySelector);
	if (!body) {
		return;
	}
	const doc = container.ownerDocument;
	const message = doc.createElement("p");
	message.className = "load-error";
	message.setAttribute("role", "alert");
	message.textContent = "Could not load this article.";
	body.replaceChildren(message);
	container.dataset.error = "true";
}

export function hydrateArticlePage(root, article) {
	const doc = root.ownerDocument;
	if (doc) {
		doc.title = `${article.title} — Hazardous Editorial`;
	}
	setText(root, ".kicker", article.kicker);
	setText(root, ".article__title", article.title);
	setText(root, ".article__deck", article.deck);
	setText(root, ".article__byline", article.byline);
	setText(root, ".article__date", article.date);
	applyFigure(
		root,
		article,
		".article__figure",
		".article__body",
		"article__figure",
	);
	const body = root.querySelector(".article__body");
	if (body) {
		fillBody(body, article.body);
	}
	const sections = root.querySelector(".article__sections");
	if (sections) {
		sections.replaceChildren(
			...(article.sections ?? []).map((section) => {
				const element = document.createElement("section");
				element.className = "article__section";

				const heading = document.createElement("h2");
				heading.textContent = section.title;

				const description = document.createElement("p");
				description.textContent = section.description;

				element.append(heading, description);
				return element;
			}),
		);
	}
	root.dataset.loaded = "true";
}

export function hydrateStoryCard(card, article) {
	const articleUrl = `/${article.slug}.html`;
	setText(card, ".kicker", article.kicker);
	const headline = setText(card, ".story__headline a", article.title);
	if (headline) {
		headline.href = articleUrl;
	}
	setText(card, ".story__deck", article.deck);
	setText(card, ".story__byline", article.byline);
	applyFigure(card, article, ".story__figure", ".story__body", "story__figure");
	const body = card.querySelector(".story__body");
	if (body) {
		fillBody(body, previewBody(article));
		body.dataset.previewColumns = String(previewColumnCount(article));
	}
	for (const link of card.querySelectorAll(".story__more")) {
		link.href = articleUrl;
	}
	card.dataset.loaded = "true";
}

export async function renderArticlePage(root, slug = root.dataset.article) {
	try {
		const article = await loadArticle(slug);
		hydrateArticlePage(root, article);
	} catch (error) {
		console.error(error);
		showError(root, ".article__body");
	}
}

export async function renderStoryCard(card, slug = card.dataset.story) {
	try {
		const article = await loadArticle(slug);
		hydrateStoryCard(card, article);
	} catch (error) {
		console.error(error);
		showError(card, ".story__body");
	}
}
