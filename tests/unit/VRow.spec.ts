import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import VRow from "@/components/reversi/VRow.vue";
import { Row, Point } from "@/models/reversi";

describe("VRow", () => {
  // validMoves を props で受け取り各 VCell の isValid を算出するため store 不要
  it("row の cells の数だけ VCell が描画される", () => {
    const row = new Row(0);
    const wrapper = mount(VRow, { props: { row, validMoves: [] } });
    expect(wrapper.findAll(".cell-wrapper").length).toBe(8);
  });

  it("validMoves に含まれるセルだけ button（有効手）になる", () => {
    const row = new Row(0);
    // (2,0) と (5,0) を有効手として渡す
    const validMoves = [new Point(2, 0), new Point(5, 0)];
    const wrapper = mount(VRow, { props: { row, validMoves } });
    const buttons = wrapper.findAll("button.cell-wrapper");
    expect(buttons.length).toBe(2);
  });

  it("validMoves が空なら button は 0 個", () => {
    const row = new Row(0);
    const wrapper = mount(VRow, { props: { row, validMoves: [] } });
    expect(wrapper.findAll("button.cell-wrapper").length).toBe(0);
  });

  it("x が一致しても y が異なるなら有効手にならない", () => {
    const row = new Row(0); // この行のセルは y=0
    // x=2 は一致するが y=5 の別行の手。座標は x,y の両方で一致させる必要がある
    const validMoves = [new Point(2, 5)];
    const wrapper = mount(VRow, { props: { row, validMoves } });
    expect(wrapper.findAll("button.cell-wrapper").length).toBe(0);
  });

  it("行は role='row' を持つ", () => {
    const row = new Row(0);
    const wrapper = mount(VRow, { props: { row, validMoves: [] } });
    expect(wrapper.find(".d-flex").attributes("role")).toBe("row");
  });

  it("focused と同じ行のセルだけ tabindex='0' になる", () => {
    const row = new Row(3);
    const wrapper = mount(VRow, {
      props: { row, validMoves: [], focused: { x: 5, y: 3 } },
    });
    const tabbable = wrapper.findAll('[tabindex="0"]');
    expect(tabbable.length).toBe(1);
    expect(tabbable[0].attributes("data-x")).toBe("5");
  });

  it("focused が別の行を指していれば tabindex='0' は無い", () => {
    const row = new Row(3);
    const wrapper = mount(VRow, {
      props: { row, validMoves: [], focused: { x: 5, y: 6 } },
    });
    expect(wrapper.findAll('[tabindex="0"]').length).toBe(0);
  });
});
