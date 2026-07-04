import { describe, it, expect } from "vitest";
import {
  normalizeURL,
  getHeadingFromHTML,
  getFirstParagraphFromHTML,
  getURLsFromHTML,
  getImagesFromHTML,
} from "./crawl";

// ---------------- normalizeURL ----------------
describe("normalizeURL", () => {
  it("removes protocol", () => {
    expect(normalizeURL("https://boot.dev/path")).toBe("boot.dev/path");
  });

  it("removes trailing slash", () => {
    expect(normalizeURL("https://boot.dev/path/")).toBe("boot.dev/path");
  });

  it("handles http", () => {
    expect(normalizeURL("http://boot.dev/path")).toBe("boot.dev/path");
  });
});

// ---------------- headings ----------------
describe("getHeadingFromHTML", () => {
  it("returns h1", () => {
    expect(
      getHeadingFromHTML(`<html><body><h1>Hello</h1></body></html>`)
    ).toBe("Hello");
  });

  it("falls back to h2", () => {
    expect(
      getHeadingFromHTML(`<html><body><h2>Title</h2></body></html>`)
    ).toBe("Title");
  });

  it("returns empty string", () => {
    expect(
      getHeadingFromHTML(`<html><body><p>No heading</p></body></html>`)
    ).toBe("");
  });
});

// ---------------- paragraph ----------------
describe("getFirstParagraphFromHTML", () => {
  it("returns first p", () => {
    expect(
      getFirstParagraphFromHTML(`<html><body><p>First</p></body></html>`)
    ).toBe("First");
  });

  it("prefers main", () => {
    const html = `
      <html><body>
        <p>Outside</p>
        <main><p>Main</p></main>
      </body></html>
    `;

    expect(getFirstParagraphFromHTML(html)).toBe("Main");
  });

  it("returns empty string", () => {
    expect(getFirstParagraphFromHTML(`<html></html>`)).toBe("");
  });
});

// ---------------- LINKS ----------------
describe("getURLsFromHTML", () => {
  it("absolute URL handling", () => {
    const inputURL = "https://crawler-test.com";
    const html = `<a href="/path/one">link</a>`;

    expect(getURLsFromHTML(html, inputURL)).toEqual([
      "https://crawler-test.com/path/one",
    ]);
  });

  it("finds multiple links", () => {
    const inputURL = "https://test.com";
    const html = `
      <a href="/a"></a>
      <a href="/b"></a>
    `;

    expect(getURLsFromHTML(html, inputURL)).toEqual([
      "https://test.com/a",
      "https://test.com/b",
    ]);
  });

  it("ignores missing href", () => {
    const inputURL = "https://test.com";
    const html = `<a>no href</a>`;

    expect(getURLsFromHTML(html, inputURL)).toEqual([]);
  });
});

// ---------------- IMAGES ----------------
describe("getImagesFromHTML", () => {
  it("relative image URL", () => {
    const inputURL = "https://crawler-test.com";
    const html = `<img src="/logo.png" />`;

    expect(getImagesFromHTML(html, inputURL)).toEqual([
      "https://crawler-test.com/logo.png",
    ]);
  });

  it("multiple images", () => {
    const inputURL = "https://test.com";
    const html = `
      <img src="/a.png" />
      <img src="/b.png" />
    `;

    expect(getImagesFromHTML(html, inputURL)).toEqual([
      "https://test.com/a.png",
      "https://test.com/b.png",
    ]);
  });

  it("ignores missing src", () => {
    const inputURL = "https://test.com";
    const html = `<img />`;

    expect(getImagesFromHTML(html, inputURL)).toEqual([]);
  });
});