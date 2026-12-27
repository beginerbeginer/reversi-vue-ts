import { describe, it, expect, beforeEach } from "vitest";
import { mount } from "@vue/test-utils";
import { setActivePinia, createPinia } from "pinia";
import VCell from "@/components/reversi/VCell.vue";
import { Cell } from "@/models/reversi";
import { useGameStore } from "@/stores/game";

describe("VCell の有効手の操作", () => {
  // put はストアのアクションを直接呼ぶ設計のため、click 系のみ pinia が要る
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("クリックするとストアの put が正しい座標で呼ばれる", async () => {
    const store = useGameStore();
    const initialBlacks = store.board.blacks;
    const cell = new Cell(3, 2);
    const wrapper = mount(VCell, { props: { cell, isValid: true } });
    await wrapper.find(".cell-wrapper").trigger("click");
    expect(store.board.blacks).not.toBe(initialBlacks);
  });

  it("Enter キーで put が呼ばれる", async () => {
    const store = useGameStore();
    const initialBlacks = store.board.blacks;
    const cell = new Cell(3, 2);
    const wrapper = mount(VCell, { props: { cell, isValid: true } });
    await wrapper.find(".cell-wrapper").trigger("keydown.enter");
    expect(store.board.blacks).not.toBe(initialBlacks);
  });

  it("Space キーで put が呼ばれる", async () => {
    const store = useGameStore();
    const initialBlacks = store.board.blacks;
    const cell = new Cell(3, 2);
    const wrapper = mount(VCell, { props: { cell, isValid: true } });
    await wrapper.find(".cell-wrapper").trigger("keydown.space");
    expect(store.board.blacks).not.toBe(initialBlacks);
  });

  it("置けないセルでは Enter を押しても盤面が変わらない", () => {
    // 非合法セルも focusable になったため、Enter が着手に化けないことを固定する
    const store = useGameStore();
    const initialBlacks = store.board.blacks;
    const cell = new Cell(0, 0);
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    wrapper.find(".cell-wrapper").trigger("keydown.enter");
    expect(store.board.blacks).toBe(initialBlacks);
  });
});
