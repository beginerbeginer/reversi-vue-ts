import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import VCell from "@/components/reversi/VCell.vue";
import { Cell, CellState } from "@/models/reversi";

describe("VCell のロールとラベル", () => {
  // isValid を props で受け取るため store セットアップは不要
  it("有効な手のマス（isValid=true）は <button> 要素でレンダリングされる", () => {
    const cell = new Cell(3, 2);
    const wrapper = mount(VCell, { props: { cell, isValid: true } });
    expect(wrapper.find("button.cell-wrapper").exists()).toBe(true);
  });

  it("有効な手のマスも role='gridcell' を持つ", () => {
    // grid の子は gridcell でなければならない。button の既定ロールを上書きする
    const cell = new Cell(3, 2);
    const wrapper = mount(VCell, { props: { cell, isValid: true } });
    expect(wrapper.find("button.cell-wrapper").attributes("role")).toBe(
      "gridcell",
    );
  });

  it("石のあるセルは role='gridcell' の <div> でレンダリングされる", () => {
    const cell = new Cell(0, 0);
    cell.state = CellState.Black;
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find("div.cell-wrapper").attributes("role")).toBe(
      "gridcell",
    );
  });

  it("置けない空きマスも role='gridcell' を持つ", () => {
    const cell = new Cell(0, 0);
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find("div.cell-wrapper").attributes("role")).toBe(
      "gridcell",
    );
  });

  it("有効な手のマスの aria-label は '座標 置けます'", () => {
    const cell = new Cell(3, 2); // (3,2) → 表示は 4,3
    const wrapper = mount(VCell, { props: { cell, isValid: true } });
    expect(wrapper.find(".cell-wrapper").attributes("aria-label")).toBe(
      "4,3 置けます",
    );
  });

  it("黒石のセルの aria-label は '座標 黒の石'", () => {
    const cell = new Cell(2, 3);
    cell.state = CellState.Black;
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find(".cell-wrapper").attributes("aria-label")).toBe(
      "3,4 黒の石",
    );
  });

  it("白石のセルの aria-label は '座標 白の石'", () => {
    const cell = new Cell(4, 5);
    cell.state = CellState.White;
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find(".cell-wrapper").attributes("aria-label")).toBe(
      "5,6 白の石",
    );
  });

  it("置けない空きマスの aria-label は '座標 空き'", () => {
    // 盤面全体を走査できるようになったため、空きマスも読み上げ対象にする。
    // ロール無しの要素に aria-label を付けると axe の aria-prohibited-attr で
    // 落ちるので、gridcell ロールとセットで付与する
    const cell = new Cell(0, 0);
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find(".cell-wrapper").attributes("aria-label")).toBe(
      "1,1 空き",
    );
  });
});
