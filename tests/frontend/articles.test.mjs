import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import {
	articleJsonUrl,
	previewBody,
	previewColumnCount,
	validateArticle,
} from "../../public/articles.mjs";

const ARTICLES_DIR = new URL("../../public/articles/", import.meta.url);

function loadAllArticles() {
	const files = readdirSync(ARTICLES_DIR).filter((name) =>
		name.endsWith(".json"),
	);
	return files.map((name) => ({
		name,
		article: JSON.parse(readFileSync(new URL(name, ARTICLES_DIR), "utf8")),
	}));
}

test("articleJsonUrl builds the path to the content file", () => {
	assert.equal(articleJsonUrl("workshop"), "/articles/workshop.json");
	assert.equal(articleJsonUrl("last news"), "/articles/last%20news.json");
});

test("previewBody uses previewParagraphs from the article", () => {
	const article = {
		body: ["one", "two", "three", "four"],
		previewParagraphs: 2,
	};

	assert.deepEqual(previewBody(article), ["one", "two"]);
});

test("previewBody falls back to three paragraphs by default", () => {
	const article = { body: ["one", "two", "three", "four"] };

	assert.deepEqual(previewBody(article), ["one", "two", "three"]);
});

test("previewBody honors an explicit limit", () => {
	const article = { body: ["one", "two"], previewParagraphs: 2 };

	assert.deepEqual(previewBody(article, 1), ["one"]);
	assert.deepEqual(previewBody(article, 0), []);
});

test("previewBody returns an empty list without a body", () => {
	assert.deepEqual(previewBody({}), []);
	assert.deepEqual(previewBody(null), []);
});

test("previewColumnCount follows the number of preview paragraphs", () => {
	assert.equal(previewColumnCount({ body: ["one"], previewParagraphs: 1 }), 1);
	assert.equal(
		previewColumnCount({ body: ["one", "two"], previewParagraphs: 2 }),
		2,
	);
	assert.equal(
		previewColumnCount({
			body: ["one", "two", "three", "four"],
			previewParagraphs: 3,
		}),
		3,
	);
	assert.equal(
		previewColumnCount({
			body: ["one", "two", "three", "four"],
			previewParagraphs: 4,
		}),
		3,
	);
	assert.equal(previewColumnCount({}), 1);
});

test("validateArticle rejects missing fields and bad bodies", () => {
	assert.throws(() => validateArticle(null), /must be an object/);
	assert.throws(
		() => validateArticle({ slug: "x", body: ["text"] }),
		/field "kicker"/,
	);
	assert.throws(
		() =>
			validateArticle({
				slug: "x",
				kicker: "k",
				title: "t",
				deck: "d",
				byline: "b",
				date: "2026",
				body: [],
			}),
		/field "body"/,
	);
	assert.throws(
		() =>
			validateArticle({
				slug: "x",
				kicker: "k",
				title: "t",
				deck: "d",
				byline: "b",
				date: "2026",
				body: ["text"],
				previewParagraphs: -1,
			}),
		/previewParagraphs/,
	);
	assert.throws(
		() =>
			validateArticle({
				slug: "x",
				kicker: "k",
				title: "t",
				deck: "d",
				byline: "b",
				date: "2026",
				body: ["text"],
				figure: { src: "/img.jpg", width: 0, height: 10, alt: "", caption: "" },
			}),
		/field "width"/,
	);
});

test("validateArticle accepts titled sections and rejects malformed ones", () => {
	const base = {
		slug: "x",
		kicker: "k",
		title: "t",
		deck: "d",
		byline: "b",
		date: "2026",
		body: ["intro"],
	};
	const valid = {
		...base,
		sections: [{ title: "One", description: "First workshop" }],
	};

	assert.equal(validateArticle(valid), valid);
	assert.throws(
		() => validateArticle({ ...base, sections: [] }),
		/field "sections"/,
	);
	assert.throws(
		() =>
			validateArticle({ ...base, sections: [{ title: "", description: "x" }] }),
		/field "sections"/,
	);
	assert.throws(
		() => validateArticle({ ...base, sections: [{ title: "One" }] }),
		/field "sections"/,
	);
});

test("every article JSON file is valid and matches its filename", () => {
	const entries = loadAllArticles();

	assert.ok(entries.length >= 4);
	for (const { name, article } of entries) {
		validateArticle(article);
		assert.equal(`${article.slug}.json`, name);
		const preview = previewBody(article);
		assert.ok(preview.length >= 1);
		assert.ok(preview.length <= article.body.length);
	}
});

test("workshop article has four titled sections and keeps its figure", () => {
	const { article: workshop } = loadAllArticles().find(
		({ name }) => name === "workshop.json",
	);

	assert.equal(workshop.sections.length, 4);
	assert.ok(workshop.figure);
	assert.ok(workshop.figure.src);
});
