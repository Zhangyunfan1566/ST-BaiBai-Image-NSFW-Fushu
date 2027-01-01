/**
 * NAI 角色槽整体加权（1.4）。
 *
 * 1.3 及以前：正文命中丰满关键词就补「超级肥美」体型词，再把这组体型词单独套 2::…::。
 * 1.4：不再动单个词，直接把整个 Character Prompt tag（characters[].tag）用
 * NovelAI 的精确权重语法 1.5::…:: 包住——发色、瞳色、肤色、体型、服装一起被加强。
 * 男角色 1.5::boy, …::、女角色 1.5::girl, …::，一视同仁，不会只顾女角色把男角色压没。
 *
 * 只在 NAI 4.5/V5 有原生角色槽时调用；ComfyUI 不认 x::tag:: 语法，Base 也不加权。
 */

import type { ImagePlan } from '@/autoTag/protocol';

/** 整条角色槽的权重（用户指定 3.0）。 */
export const CHARACTER_WEIGHT = '1.5';

/** 剥掉已有的 x::…:: 权重标记（避免嵌套），裸露的 tag 原样保留。 */
function stripWeightMarkers(tag: string): string {
  return tag
    .replace(/-?\d*\.?\d+::/g, '')
    .replace(/::/g, '')
    .trim();
}

/**
 * 给一整条 Character Prompt tag 套上 1.5::…::。
 * 已经带权重的先剥再包（幂等，不会套两层，也不会留下里层权重）。
 */
export function applyCharacterWeight(tag: string): string {
  const bare = stripWeightMarkers(tag);
  if (!bare) return tag;
  return `${CHARACTER_WEIGHT}::${bare}::`;
}

/**
 * 对整份 ImagePlan 的每个角色槽做整体加权；Base 与 layout（漫画）不动。
 * `naiCharPrompts` = 当前模型有没有原生角色槽（NAI 4.5/V5 才有）。
 */
export function applyCharacterWeightToPlan(
  plan: Pick<ImagePlan, 'images'>,
  naiCharPrompts = true,
): void {
  if (!naiCharPrompts) return;
  for (const image of plan.images) {
    if (image.layout) continue;
    for (const character of image.characters) {
      character.tag = applyCharacterWeight(character.tag);
    }
  }
}
