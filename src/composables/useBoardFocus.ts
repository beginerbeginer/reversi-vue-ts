import { ref } from "vue";

export type FocusPoint = { x: number; y: number };

const BOARD_SIZE = 8;

// 矢印キーと移動量の対応。キー名から直接引けるようにして
// if の連鎖を避け、対応キーの追加を 1 行で済ませるため
const DELTAS: Record<string, FocusPoint> = {
  ArrowRight: { x: 1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowDown: { x: 0, y: 1 },
  ArrowUp: { x: 0, y: -1 },
};

function clamp(n: number): number {
  return Math.min(BOARD_SIZE - 1, Math.max(0, n));
}

function inBoard(n: number): boolean {
  return Number.isInteger(n) && 0 <= n && n < BOARD_SIZE;
}

/**
 * 盤面の roving tabindex 用フォーカス位置を保持する。
 *
 * 盤面のキーボード操作はゲームの状態ではなく見た目の状態なので、
 * Pinia ストアではなく盤面コンポーネントのローカル状態として持つ。
 * ストアに置くと表示都合の値がドメインモデルに混ざるため。
 */
export function useBoardFocus() {
  const focused = ref<FocusPoint>({ x: 0, y: 0 });

  function isFocused(x: number, y: number): boolean {
    return focused.value.x === x && focused.value.y === y;
  }

  function setFocused(x: number, y: number): void {
    // focusin 経由で data 属性由来の値が来るため、盤外は黙って捨てる
    if (!inBoard(x) || !inBoard(y)) return;
    focused.value = { x, y };
  }

  /** 戻り値はキーを処理したか。呼び出し側が preventDefault の要否を判断する */
  function moveFocus(key: string): boolean {
    const delta = DELTAS[key];
    if (!delta) return false;

    focused.value = {
      x: clamp(focused.value.x + delta.x),
      y: clamp(focused.value.y + delta.y),
    };
    // 端で動けなくても処理済みとして返す。false を返すと
    // ブラウザ既定のスクロールが働き、盤が画面外へ逃げるため
    return true;
  }

  return { focused, isFocused, setFocused, moveFocus };
}
