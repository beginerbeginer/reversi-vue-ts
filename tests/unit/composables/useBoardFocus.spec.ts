import { describe, it, expect } from "vitest";
import { useBoardFocus } from "@/composables/useBoardFocus";

describe("useBoardFocus", () => {
  it("初期フォーカスは左上 (0,0)", () => {
    const { focused } = useBoardFocus();
    expect(focused.value).toEqual({ x: 0, y: 0 });
  });

  describe("矢印キーによる移動", () => {
    it("ArrowRight で x が 1 増える", () => {
      const { focused, moveFocus } = useBoardFocus();
      moveFocus("ArrowRight");
      expect(focused.value).toEqual({ x: 1, y: 0 });
    });

    it("ArrowDown で y が 1 増える", () => {
      const { focused, moveFocus } = useBoardFocus();
      moveFocus("ArrowDown");
      expect(focused.value).toEqual({ x: 0, y: 1 });
    });

    it("ArrowLeft で x が 1 減る", () => {
      const { focused, setFocused, moveFocus } = useBoardFocus();
      setFocused(3, 3);
      moveFocus("ArrowLeft");
      expect(focused.value).toEqual({ x: 2, y: 3 });
    });

    it("ArrowUp で y が 1 減る", () => {
      const { focused, setFocused, moveFocus } = useBoardFocus();
      setFocused(3, 3);
      moveFocus("ArrowUp");
      expect(focused.value).toEqual({ x: 3, y: 2 });
    });
  });

  describe("盤の端での停止", () => {
    // WAI-ARIA の grid パターンに合わせて端で止める。行をまたいで折り返すと
    // 「今どの行にいるか」を見失い、8x8 の位置関係を把握できなくなるため
    it("右端で ArrowRight を押しても x は 7 のまま", () => {
      const { focused, setFocused, moveFocus } = useBoardFocus();
      setFocused(7, 3);
      moveFocus("ArrowRight");
      expect(focused.value).toEqual({ x: 7, y: 3 });
    });

    it("左端で ArrowLeft を押しても x は 0 のまま", () => {
      const { focused, setFocused, moveFocus } = useBoardFocus();
      setFocused(0, 3);
      moveFocus("ArrowLeft");
      expect(focused.value).toEqual({ x: 0, y: 3 });
    });

    it("下端で ArrowDown を押しても y は 7 のまま", () => {
      const { focused, setFocused, moveFocus } = useBoardFocus();
      setFocused(3, 7);
      moveFocus("ArrowDown");
      expect(focused.value).toEqual({ x: 3, y: 7 });
    });

    it("上端で ArrowUp を押しても y は 0 のまま", () => {
      const { focused, setFocused, moveFocus } = useBoardFocus();
      setFocused(3, 0);
      moveFocus("ArrowUp");
      expect(focused.value).toEqual({ x: 3, y: 0 });
    });
  });

  describe("キーを処理したかの返り値", () => {
    it("矢印キーは移動できなくても true を返す", () => {
      // 端で false を返すとページ全体がスクロールしてしまい、盤から目が離れるため
      const { setFocused, moveFocus } = useBoardFocus();
      setFocused(7, 7);
      expect(moveFocus("ArrowRight")).toBe(true);
      expect(moveFocus("ArrowDown")).toBe(true);
    });

    it("矢印以外のキーは false を返しフォーカスを動かさない", () => {
      const { focused, setFocused, moveFocus } = useBoardFocus();
      setFocused(3, 3);
      expect(moveFocus("Enter")).toBe(false);
      expect(moveFocus("a")).toBe(false);
      expect(moveFocus("Tab")).toBe(false);
      expect(focused.value).toEqual({ x: 3, y: 3 });
    });
  });

  describe("isFocused", () => {
    it("現在位置だけ true を返す", () => {
      const { setFocused, isFocused } = useBoardFocus();
      setFocused(5, 2);
      expect(isFocused(5, 2)).toBe(true);
      expect(isFocused(2, 5)).toBe(false);
      expect(isFocused(5, 3)).toBe(false);
    });
  });

  describe("setFocused", () => {
    it("盤の外の座標は無視する", () => {
      // focusin イベント経由で盤外の値が来ても壊れないようにする
      const { focused, setFocused } = useBoardFocus();
      setFocused(3, 3);
      setFocused(-1, 3);
      setFocused(8, 3);
      setFocused(3, 8);
      expect(focused.value).toEqual({ x: 3, y: 3 });
    });
  });
});
