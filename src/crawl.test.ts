import {
  normalizeURL,
  getH1FromHTML,
  getFirstParagraphFromHTML,
  getURLsFromHTML,
  getImagesFromHTML,
  extractPageData,
} from "./crawl";
import { expect, test } from "vitest";

test("normalizeURL protocol", () => {
  const input = "https://example.com/path";
  const actual = normalizeURL(input);
  const expected = "example.com/path";
  expect(actual).toEqual(expected);
});

test("normalizeURL slash", () => {
  const input = "https://example.com/path/";
  const actual = normalizeURL(input);
  const expected = "example.com/path";
  expect(actual).toEqual(expected);
});

test("normalizeURL capitals", () => {
  const input = "https://EXAMPLE.com/path";
  const actual = normalizeURL(input);
  const expected = "example.com/path";
  expect(actual).toEqual(expected);
});

test("normalizeURL http", () => {
  const input = "http://ExamPLE.com/path";
  const actual = normalizeURL(input);
  const expected = "example.com/path";
  expect(actual).toEqual(expected);
});

test("getH1FromHTML basic", () => {
  const inputBody = `<html><body><h1>Test Title</h1></body></html>`;
  const actual = getH1FromHTML(inputBody);
  const expected = "Test Title";
  expect(actual).toEqual(expected);
});

test("getH1FromHTML no h1", () => {
  const inputBody = `<html><body><p>Test No H1</p></body></html>`;
  const actual = getH1FromHTML(inputBody);
  const expected = "";
  expect(actual).toEqual(expected);
});

test("getH1FromHTML h1 trim", () => {
  const inputBody = `<html><body><h1> Test Title     </h1></body></html>`;
  const actual = getH1FromHTML(inputBody);
  const expected = "Test Title";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML main priority", () => {
  const inputBody = `
    <html><body>
      <p>Outside paragraph.</p>
      <main>
        <p>Main paragraph.</p>
      </main>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Main paragraph.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML no main", () => {
  const inputBody = `
    <html><body>
      <p>1st Body paragraph.</p>
      <p>2nd Body paragraph.</p>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "1st Body paragraph.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML no p", () => {
  const inputBody = `
    <html><body>
      <a href="www.test.com">no paragraph.</a>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML p trim", () => {
  const inputBody = `
    <html><body>
      <p>               Body paragraph.        
          
        </p>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Body paragraph.";
  expect(actual).toEqual(expected);
});

test("getURLsFromHTML base + 3 abs urls", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `
    <html><body>
      <a href="https://www.example.com/test1"><span>example.com</span></a>
      <a href="https://www.example.com/test2"><span>example.com</span></a>
      <a href="https://www.example.com/test3"><span>example.com</span></a>
    </body></html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = [
    "https://www.example.com/test1",
    "https://www.example.com/test2",
    "https://www.example.com/test3",
  ];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML base + 3 rel urls", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `
    <html><body>
      <a href="/test1"><span>example.com</span></a>
      <a href="/test2"><span>example.com</span></a>
      <a href="/test3"><span>example.com</span></a>
    </body></html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = [
    "https://www.example.com/test1",
    "https://www.example.com/test2",
    "https://www.example.com/test3",
  ];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML no href property", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `
    <html><body>
      <a invalid="/test1"><span>example.com</span></a>
      <a invalid="/test2"><span>example.com</span></a>
      <a invalid="/test3"><span>example.com</span></a>
    </body></html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected: string[] = [];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML relative dbl slashes ", () => {
  const inputURL = "https://www.example.com/";
  const inputBody = `<html><body><a href="/test"><span>Boot.dev</span></a></body></html>`;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = ["https://www.example.com/test"];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML relative", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `<html><body><img src="/logo.png" alt="Logo"></body></html>`;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = ["https://www.example.com/logo.png"];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML base + 3 abs urls", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `
    <html><body>
      <img src="https://www.example.com/logo.png"><span>example.com</span></a>
      <img src="https://www.example.com/pic.jpeg"><span>example.com</span></a>
      <img src="https://www.example.com/hello.bmp"><span>example.com</span></a>
    </body></html>
  `;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = [
    "https://www.example.com/logo.png",
    "https://www.example.com/pic.jpeg",
    "https://www.example.com/hello.bmp",
  ];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML base + 3 rel mixed slashes", () => {
  const inputURL = "https://www.example.com/";
  const inputBody = `
    <html><body>
      <img src="logo.png"><span>example.com</span></a>
      <img src="/pic.jpeg"><span>example.com</span></a>
      <img src="/hello.bmp"><span>example.com</span></a>
    </body></html>
  `;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = [
    "https://www.example.com/logo.png",
    "https://www.example.com/pic.jpeg",
    "https://www.example.com/hello.bmp",
  ];

  expect(actual).toEqual(expected);
});

test("extractPageData basic", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://www.example.com",
    h1: "Test Title",
    firstParagraph: "This is the first paragraph.",
    outgoingLinks: ["https://www.example.com/link1"],
    imageURLs: ["https://www.example.com/image1.jpg"],
  };

  expect(actual).toEqual(expected);
});

test("extractPageData missing data", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `
    <html><body>
      <div>No h1, p, links, or images</div>
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://www.example.com",
    h1: "",
    firstParagraph: "",
    outgoingLinks: [],
    imageURLs: [],
  };

  expect(actual).toEqual(expected);
});

test("extractPageData multi urls & images", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <a href="/link2">Link 2</a>
      <img src="/image1.png" alt="Image 1">
      <img src="/image2.png" alt="Image 2">
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://www.example.com",
    h1: "Test Title",
    firstParagraph: "This is the first paragraph.",
    outgoingLinks: ["https://www.example.com/link1", "https://www.example.com/link2"],
    imageURLs: ["https://www.example.com/image1.png", "https://www.example.com/image2.png"],
  };

  expect(actual).toEqual(expected);
});

test("extractPageData main priority", () => {
  const inputURL = "https://www.example.com";
  const inputBody = `
    <html><body>
      <nav><p>Navigation paragraph</p></nav>
      <main>
        <h1>Main Title</h1>
        <p>Main paragraph content.</p>
      </main>
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://www.example.com",
    h1: "Main Title",
    firstParagraph: "Main paragraph content.",
    outgoingLinks: [],
    imageURLs: [],
  };

  expect(actual).toEqual(expected);
});
