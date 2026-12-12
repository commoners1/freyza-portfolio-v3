import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: () => {} }) }));
const { curtainLabel, transitionTarget } = await import("@/components/layout/curtain");

// Links resolve against the document's address, as in a browser.
beforeAll(() => window.history.pushState({}, "", "/journey"));
const here = () => new URL(window.location.href);

function clickOn(html: string, init: MouseEventInit = {}) {
  document.body.innerHTML = html;
  const target = document.body.querySelector("a span") ?? document.body.querySelector("a")!;
  const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  Object.defineProperty(event, "target", { value: target });
  return event;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("page curtain", () => {
  it("names the destination after its nav item", () => {
    expect(curtainLabel("/work/notch-erp")).toBe("Work");
    expect(curtainLabel("/lab/cipher")).toBe("Lab");
    expect(curtainLabel("/")).toBe("Home");
  });

  it("takes over plain clicks on internal links to another page", () => {
    expect(transitionTarget(clickOn('<a href="/work"><span>Work</span></a>'), here())?.pathname).toBe("/work");
    expect(transitionTarget(clickOn('<a href="/#contact">Say hi</a>'), here())?.hash).toBe("#contact");
  });

  it("leaves everything else to the browser", () => {
    expect(transitionTarget(clickOn('<a href="/work">x</a>', { metaKey: true }), here())).toBeNull();
    expect(transitionTarget(clickOn('<a href="/work">x</a>', { button: 1 }), here())).toBeNull();
    expect(transitionTarget(clickOn('<a href="/work" target="_blank">x</a>'), here())).toBeNull();
    expect(transitionTarget(clickOn('<a href="/cv.pdf" download>x</a>'), here())).toBeNull();
    expect(transitionTarget(clickOn('<a href="https://www.linkedin.com/in/x">x</a>'), here())).toBeNull();
    expect(transitionTarget(clickOn('<a href="#main">skip</a>'), here())).toBeNull();
    expect(transitionTarget(clickOn('<a href="/journey">same</a>'), here())).toBeNull();
  });
});
