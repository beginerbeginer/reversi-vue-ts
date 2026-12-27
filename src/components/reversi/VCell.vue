<template>
  <!-- 有効な手はネイティブ button を使う。div + role="button" より意味が明確で linter も通るため -->
  <button
    v-if="isValid"
    class="cell-wrapper"
    role="gridcell"
    :tabindex="isFocused ? 0 : -1"
    :data-x="cell.x"
    :data-y="cell.y"
    :aria-label="ariaLabel"
    @click="onClick"
    @keydown.enter.prevent="onClick"
    @keydown.space.prevent="onClick"
  >
    <div class="cell"></div>
    <div class="stone" :class="stoneClass"></div>
    <div class="valid-hint"></div>
  </button>
  <!-- 石・空きマスは着手できないが、盤面全体を走査できるようフォーカスは受け取る -->
  <div
    v-else
    class="cell-wrapper"
    role="gridcell"
    :tabindex="isFocused ? 0 : -1"
    :data-x="cell.x"
    :data-y="cell.y"
    :aria-label="ariaLabel"
  >
    <div class="cell"></div>
    <div class="stone" :class="stoneClass"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { type Cell } from "@/models/reversi";
import { useGameStore } from "@/stores/game";

// isValid は親から props で受け取る。末端の VCell が store 全体に依存すると
// 単体テストで Pinia の丸ごとセットアップが必要になり結合が強くなるため
// isFocused は既定を false にする。盤面を介さず単体で使われても Tab 順を汚さないため
const props = withDefaults(
  defineProps<{ cell: Cell; isValid: boolean; isFocused?: boolean }>(),
  { isFocused: false },
);

const stoneClass = computed(() => ({
  "white-stone": props.cell.isWhite,
  "black-stone": props.cell.isBlack,
}));

// 座標は 1 始まりで表記する。スクリーンリーダー向けに石の状態を自然言語で伝えるため
// 空きマスにもラベルを付ける。gridcell として走査対象になったため、
// 無言のマスがあると「どこまで動いたか」を追えなくなる
const ariaLabel = computed(() => {
  const pos = `${props.cell.x + 1},${props.cell.y + 1}`;
  if (props.cell.isBlack) return `${pos} 黒の石`;
  if (props.cell.isWhite) return `${pos} 白の石`;
  if (props.isValid) return `${pos} 置けます`;
  return `${pos} 空き`;
});

// store の取得を着手時まで遅らせる。setup で呼ぶと表示だけの VCell も
// Pinia セットアップを要求してしまい、単体テストの負荷が下がらないため
function onClick() {
  useGameStore().put(props.cell.x, props.cell.y);
}
</script>

<style scoped>
.cell-wrapper {
  position: relative;
  /* 行内で 8 等分し正方形を保つ。固定 px だと狭幅画面で盤がはみ出すため */
  flex: 1 1 0;
  aspect-ratio: 1;
  /* button のデフォルトスタイルをリセットする。見た目はセルと同一にするため */
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
}

/* 既定のフォーカスリングは濃緑の盤・黒石・白石のどれに重なるか決まらず
   視認性を保証できないため自前で描く。透明の outline だけ残すのは、
   Windows ハイコントラストでは box-shadow と border 色が置き換わり
   リングが消えるため */
.cell-wrapper:focus-visible {
  outline: 3px solid transparent;
  outline-offset: -3px;
}

.cell-wrapper:focus-visible::after {
  content: "";
  position: absolute;
  inset: 0;
  /* border をセル内に収める。はみ出すと隣のセルに被るため */
  box-sizing: border-box;
  /* 白と黒の二重リングにする。単色だと白石の上で白が、
     黒石や枠線の上で黒が見えなくなるため。
     太さは % ではなく px 固定。WCAG のフォーカス表示は絶対値で最小太さが
     決まるため、セルが縮むと比率では下限を割るため */
  border: 3px solid #fff;
  box-shadow: inset 0 0 0 3px #000;
  pointer-events: none;
}

.cell {
  height: 100%;
  width: 100%;
  /* border をセル幅の内側に収める。relative なセル幅計算とずれないため */
  box-sizing: border-box;
  background-color: darkgreen;
  border: 2px solid black;
}

.stone {
  position: absolute;
  /* 旧 2px/64px ≒ 3% を比率で表現しつつ、下限を border 幅(2px)に揃える。
     狭幅でセルが縮んでも石が枠線に被らないようにするため */
  inset: max(2px, 3%);
  border-radius: 50%;
}

.white-stone {
  background-color: white;
}

.black-stone {
  background-color: black;
}

.valid-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  /* 旧 11px/64px ≒ 17% を比率で表現する */
  width: 17%;
  aspect-ratio: 1;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.4);
  pointer-events: none;
  transition: opacity 0.15s ease;
}
</style>
