import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { AiMarkingCard } from "./AiCheck";
import { setState } from "../lib/store";

vi.mock("../lib/store", () => ({ setState: vi.fn(), toastError: vi.fn(), toastInfo: vi.fn() }));
vi.mock("../lib/i18n", () => ({ t: (key: string) => key }));

it("switches AI marking both ways and keeps image checking available", () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const container = document.createElement("div");
    const root = createRoot(container);
    const on_change = vi.fn();
    try {
        for (const enabled of [true, false]) {
            act(() => root.render(<AiMarkingCard enabled={enabled} onChange={on_change} />));
            const toggle = container.querySelector<HTMLButtonElement>('[role="switch"]')!;
            expect(toggle.getAttribute("aria-label")).toBe("aiCheck.markingEnabled");
            expect(toggle.getAttribute("aria-checked")).toBe(String(enabled));
            act(() => toggle.click());
            expect(on_change).toHaveBeenLastCalledWith(!enabled);
        }
        const check = container.querySelector<HTMLButtonElement>("button.btn")!;
        expect(check.disabled).toBe(false);
        act(() => check.click());
        expect(setState).toHaveBeenLastCalledWith({ overlay: "ai-check" });
    } finally {
        act(() => root.unmount());
        vi.unstubAllGlobals();
    }
});
