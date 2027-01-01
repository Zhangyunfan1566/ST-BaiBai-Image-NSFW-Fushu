import { describe, expect, it } from 'vitest';
import { applyCharacterWeight, applyCharacterWeightToPlan } from '@/autoTag/bodyWeight';
import type { ImagePlan } from '@/autoTag/protocol';

describe('applyCharacterWeight', () => {
  it('把女角色的整条 tag 用 1.5:: 包住', () => {
    expect(applyCharacterWeight('girl, long black hair, blue eyes, large breasts, white dress')).toBe(
      '1.5::girl, long black hair, blue eyes, large breasts, white dress::',
    );
  });

  it('男角色同样包（1.5::boy, …::）', () => {
    expect(applyCharacterWeight('boy, short black hair, brown eyes, muscular, black shirt')).toBe(
      '1.5::boy, short black hair, brown eyes, muscular, black shirt::',
    );
  });

  it('已经整条包过的不会套两层', () => {
    expect(applyCharacterWeight('1.5::girl, long hair::')).toBe('1.5::girl, long hair::');
  });

  it('里层已有个别权重块时先拍平，再整条包 1.5::', () => {
    expect(applyCharacterWeight('girl, 2::large breasts::, smile')).toBe('1.5::girl, large breasts, smile::');
  });

  it('空串、空白串原样返回', () => {
    expect(applyCharacterWeight('')).toBe('');
    expect(applyCharacterWeight('   ')).toBe('   ');
  });
});

describe('applyCharacterWeightToPlan', () => {
  const plan: Pick<ImagePlan, 'images'> = {
    images: [
      {
        position: 'P1',
        sourceLine: 0,
        tag: '1girl, 1boy, classroom, smile',
        nl: '',
        negative: '',
        size: 'portrait',
        characters: [
          { name: '小雪', tag: 'girl, long hair, blue eyes, large breasts', nl: '' },
          { name: '阿强', tag: 'boy, short hair, muscular', nl: '' },
        ],
      },
    ],
  };

  it('每个角色槽都整条包 1.5::，Base 不动', () => {
    applyCharacterWeightToPlan(plan, true);
    expect(plan.images[0].characters[0].tag).toBe('1.5::girl, long hair, blue eyes, large breasts::');
    expect(plan.images[0].characters[1].tag).toBe('1.5::boy, short hair, muscular::');
    expect(plan.images[0].tag).toBe('1girl, 1boy, classroom, smile');
  });

  it('没有原生角色槽（旧模型 / 单串）时不动', () => {
    const before = JSON.parse(JSON.stringify(plan));
    applyCharacterWeightToPlan(plan, false);
    expect(plan.images).toEqual(before.images);
  });
});
