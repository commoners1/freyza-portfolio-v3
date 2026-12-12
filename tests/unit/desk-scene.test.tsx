import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Car } from "@/components/art/car";
import { DeskScene } from "@/components/art/desk-scene";
import { FaceSticker, RoleBadge } from "@/components/art/stickers";

afterEach(cleanup);

describe("character art", () => {
  it("scenes are images with a text alternative", () => {
    render(
      <>
        <DeskScene />
        <Car />
      </>,
    );
    expect(screen.getByRole("img", { name: /seen from behind/i })).toBeTruthy();
    expect(screen.getByRole("img", { name: /lime convertible/i })).toBeTruthy();
  });

  it("uses no sketch filters or shadows (flat style)", () => {
    const { container } = render(<DeskScene />);
    expect(container.querySelector("filter, feTurbulence, feDropShadow, linearGradient, radialGradient")).toBeNull();
  });

  it("keeps ring-text ids unique when stickers repeat", () => {
    const { container } = render(
      <>
        <RoleBadge />
        <RoleBadge />
        <FaceSticker label="HI" bg="#fff" fg="#000" eyes="chill" mouth="smile" />
        <FaceSticker label="HI" bg="#fff" fg="#000" eyes="chill" mouth="smile" />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
    expect(ids.length).toBe(4);
    expect(new Set(ids).size).toBe(ids.length);
    for (const use of container.querySelectorAll("textPath")) {
      expect(ids).toContain(use.getAttribute("href")!.slice(1));
    }
  });
});
