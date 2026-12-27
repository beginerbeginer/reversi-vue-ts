import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import VCell from "@/components/reversi/VCell.vue";
import { Cell, CellState } from "@/models/reversi";

describe("VCell の石の描画", () => {
  // 表示系は isValid を props で受け取るため store のセットアップが不要
  it("石がないセルは white-stone / black-stone クラスを持たない", () => {
    const cell = new Cell(0, 0);
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find(".white-stone").exists()).toBe(false);
    expect(wrapper.find(".black-stone").exists()).toBe(false);
  });

  it("白石のセルは white-stone クラスを持つ", () => {
    const cell = new Cell(0, 0);
    cell.state = CellState.White;
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find(".white-stone").exists()).toBe(true);
  });

  it("黒石のセルは black-stone クラスを持つ", () => {
    const cell = new Cell(0, 0);
    cell.state = CellState.Black;
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find(".black-stone").exists()).toBe(true);
  });
});
