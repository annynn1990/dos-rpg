/* 太康年間：原生 JavaScript 像素繪製器
 * 不載入外部圖檔、不使用 Canvas 幾何圖案冒充人物。
 * 人物以低解析度色塊、逐像素細節與角色色盤即時繪製。
 * ES5 語法，供 1990 年代 DOS/VGA 風格遊戲使用。
 */
(function (global) {
  "use strict";

  var PALETTE = {
    hero: { hair:"#21170f", hairHi:"#68452c", skin:"#e8bd94", skinSh:"#b97857", coat:"#315b88", shade:"#1c3d60", light:"#6489a8", trim:"#e1d0a6", belt:"#51331f", gold:"#d2ad68", pants:"#34313a", boot:"#211812", metal:"#d8d6c8", metalSh:"#65717a", red:"#a73d34" },
    woman:{ hair:"#24150f", hairHi:"#80502f", skin:"#f0c7a1", skinSh:"#c17f64", coat:"#a94e70", shade:"#713047", light:"#d9829d", trim:"#f0d6c3", belt:"#573126", gold:"#e0bb75", pants:"#493044", boot:"#2a1b1b", metal:"#d7d1c1", metalSh:"#776a62", red:"#c44c58" },
    warrior:{ hair:"#21170f", hairHi:"#63452f", skin:"#d9a77f", skinSh:"#a96b4c", coat:"#65794a", shade:"#354d31", light:"#a2b273", trim:"#d9d0a6", belt:"#3e3020", gold:"#c9a25b", pants:"#38362d", boot:"#201910", metal:"#c8c4ad", metalSh:"#58635b", red:"#9b4933" },
    guard:{ hair:"#25180f", hairHi:"#76502d", skin:"#d9a77f", skinSh:"#a96c4e", coat:"#8a6742", shade:"#59412b", light:"#c19a62", trim:"#e0c78b", belt:"#47301e", gold:"#d7b36c", pants:"#393127", boot:"#21180f", metal:"#c9c3aa", metalSh:"#716b5e", red:"#9e4735" },
    old:{ hair:"#b7b6a5", hairHi:"#eee3c8", skin:"#d8ad8d", skinSh:"#aa745d", coat:"#aaa18c", shade:"#696a61", light:"#d7cbb1", trim:"#e8dfc8", belt:"#554435", gold:"#c4a46c", pants:"#555047", boot:"#29221a", metal:"#d6d2c1", metalSh:"#74736a", red:"#8d5142" },
    courier:{ hair:"#2a1b13", hairHi:"#775033", skin:"#d9a77f", skinSh:"#a96b4c", coat:"#496b77", shade:"#294653", light:"#91b0ac", trim:"#d9d0a8", belt:"#513322", gold:"#cda968", pants:"#34383b", boot:"#1d1c1b", metal:"#cacfc4", metalSh:"#667678", red:"#9c3730" },
    bandit:{ hair:"#21140f", hairHi:"#73432a", skin:"#d1a07a", skinSh:"#9c6046", coat:"#88442f", shade:"#54271f", light:"#bd7650", trim:"#d8b17b", belt:"#352318", gold:"#b98c4d", pants:"#342b25", boot:"#211710", metal:"#bcb7a7", metalSh:"#665b52", red:"#bb4435" },
    boss:{ hair:"#1b1210", hairHi:"#593125", skin:"#d8a27d", skinSh:"#98593e", coat:"#57364b", shade:"#302238", light:"#92617e", trim:"#d4b47c", belt:"#2f211e", gold:"#d7ae65", pants:"#29232a", boot:"#1b1413", metal:"#d5cbb9", metalSh:"#665c5a", red:"#b52f36" },
    wolf:{ hair:"#4a4a43", hairHi:"#999488", skin:"#c4b7a0", skinSh:"#756e63", coat:"#686e68", shade:"#3c4645", light:"#aab0a6", trim:"#d5cdb8", belt:"#393832", gold:"#b69d70", pants:"#4a4d49", boot:"#2b302e", metal:"#d7d1c1", metalSh:"#666b66", red:"#9a4938" }
  };

  function rect(ctx, x, y, w, h, color, unit) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x * unit), Math.round(y * unit), Math.max(1, Math.ceil(w * unit)), Math.max(1, Math.ceil(h * unit)));
  }
  function pixel(ctx, x, y, color, unit) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x * unit), Math.round(y * unit), Math.max(1, Math.ceil(unit)), Math.max(1, Math.ceil(unit)));
  }

  function humanSprite(ctx, kind, unit, dir, frame) {
    var p = PALETTE[kind] || PALETTE.hero;
    var back = dir === "up";
    var side = dir === "left" || dir === "right";
    var step = frame === 1 ? 1 : (frame === 2 ? -1 : 0);
    var i, rows, x, w, y;
    /* 鞋影 */
    rect(ctx, 4, 25, 12, 1, "#17120f", unit);
    /* 長劍／刀鞘：分段像素高光 */
    if (kind === "hero" || kind === "warrior" || kind === "guard" || kind === "bandit" || kind === "boss") {
      rect(ctx, 16, 9, 1, 11, p.belt, unit);
      pixel(ctx, 16, 8, p.gold, unit);
      pixel(ctx, 16, 7, p.metal, unit);
      pixel(ctx, 17, 6, p.metal, unit);
      pixel(ctx, 17, 5, "#eee9d8", unit);
      rect(ctx, 15, 18, 3, 1, p.gold, unit);
    }
    /* 髮束與後腦 */
    rect(ctx, 6, 1, 8, 8, p.hair, unit);
    rect(ctx, 7, 1, 6, 2, p.hairHi, unit);
    rect(ctx, 6, 3, 1, 6, p.hair, unit);
    rect(ctx, 13, 3, 1, 6, p.hair, unit);
    if (kind === "woman") {
      rect(ctx, 5, 4, 2, 10, p.hair, unit);
      rect(ctx, 13, 4, 2, 10, p.hair, unit);
      rect(ctx, 5, 12, 2, 2, p.hairHi, unit);
      pixel(ctx, 14, 3, p.gold, unit);
      pixel(ctx, 15, 2, p.gold, unit);
    } else if (kind === "old") {
      rect(ctx, 6, 8, 2, 4, p.hair, unit);
      rect(ctx, 12, 8, 2, 4, p.hair, unit);
      rect(ctx, 8, 8, 4, 4, "#d6d2c1", unit);
      rect(ctx, 9, 9, 2, 3, "#eee5d1", unit);
    } else if (kind === "guard") {
      rect(ctx, 5, 1, 10, 3, p.gold, unit);
      rect(ctx, 6, 0, 8, 2, p.hair, unit);
      rect(ctx, 7, 1, 6, 1, p.light, unit);
      pixel(ctx, 10, 0, p.gold, unit);
    } else if (kind === "boss") {
      rect(ctx, 5, 1, 10, 3, p.red, unit);
      rect(ctx, 7, 0, 6, 2, p.hair, unit);
      pixel(ctx, 10, 0, p.gold, unit);
      pixel(ctx, 6, 2, p.gold, unit);
      pixel(ctx, 14, 2, p.gold, unit);
    } else if (kind === "courier") {
      rect(ctx, 6, 0, 8, 3, p.shade, unit);
      pixel(ctx, 8, 1, p.light, unit);
      pixel(ctx, 12, 1, p.light, unit);
      rect(ctx, 5, 4, 2, 5, p.red, unit);
    } else if (kind === "bandit") {
      rect(ctx, 5, 2, 10, 2, p.red, unit);
      rect(ctx, 6, 1, 8, 2, p.hair, unit);
      rect(ctx, 7, 4, 6, 1, p.red, unit);
    } else {
      rect(ctx, 9, 0, 3, 2, p.hair, unit);
      pixel(ctx, 10, 0, p.gold, unit);
      pixel(ctx, 11, 1, p.hairHi, unit);
    }
    /* 面部：背向時只留後髮；側向時露出半側臉 */
    if (!back) {
      if (side) {
        rect(ctx, 8, 4, 5, 6, p.skin, unit);
        rect(ctx, 8, 4, 5, 1, p.skinSh, unit);
        rect(ctx, 8, 9, 4, 1, p.skinSh, unit);
        pixel(ctx, 11, 6, "#24150f", unit);
        pixel(ctx, 12, 8, p.skinSh, unit);
      } else {
        rect(ctx, 7, 4, 6, 6, p.skin, unit);
        rect(ctx, 7, 4, 6, 1, p.skinSh, unit);
        rect(ctx, 7, 9, 6, 1, p.skinSh, unit);
        pixel(ctx, 8, 7, "#20140f", unit);
        pixel(ctx, 11, 7, "#20140f", unit);
        pixel(ctx, 9, 8, p.skinSh, unit);
        pixel(ctx, 10, 9, "#7c4538", unit);
      }
      if (kind === "old") {
        rect(ctx, 8, 9, 4, 3, "#d8d2c1", unit);
        pixel(ctx, 9, 10, "#eee5d1", unit);
        pixel(ctx, 11, 10, "#eee5d1", unit);
      }
      if (kind === "bandit" || kind === "boss") {
        rect(ctx, 7, 8, 6, 2, p.red, unit);
        if (!side) { pixel(ctx, 8, 7, "#f3d3ad", unit); pixel(ctx, 11, 7, "#f3d3ad", unit); }
      }
    } else {
      rect(ctx, 7, 4, 6, 6, p.hair, unit);
      rect(ctx, 8, 5, 4, 2, p.hairHi, unit);
    }
    /* 頸與衣領 */
    rect(ctx, 8, 10, 4, 2, p.skinSh, unit);
    pixel(ctx, 9, 10, p.skin, unit);
    pixel(ctx, 10, 10, p.skin, unit);
    /* 外袍輪廓，逐行定義寬度 */
    rows = [
      [7, 6], [6, 8], [5, 10], [4, 12], [4, 12],
      [4, 12], [5, 10], [5, 10], [4, 12], [3, 14],
      [3, 14], [4, 12]
    ];
    for (i = 0; i < rows.length; i++) {
      y = 12 + i; x = rows[i][0]; w = rows[i][1];
      rect(ctx, x - 1, y, w + 2, 1, "#241710", unit);
      rect(ctx, x, y, w, 1, p.coat, unit);
      if (i > 2 && i < 10) {
        rect(ctx, x + 1, y, 2, 1, p.shade, unit);
        rect(ctx, x + w - 3, y, 2, 1, p.light, unit);
      }
    }
    /* 袖口與手 */
    rect(ctx, 3, 13, 3, 4, p.shade, unit);
    rect(ctx, 4, 13, 2, 3, p.coat, unit);
    rect(ctx, 14, 13, 3, 4, p.shade, unit);
    rect(ctx, 14, 13, 2, 3, p.coat, unit);
    pixel(ctx, 3, 17, p.skin, unit);
    pixel(ctx, 16, 17, p.skin, unit);
    /* 內襟、衣褶、盤扣 */
    for (i = 0; i < 5; i++) {
      pixel(ctx, 9 + (i % 2), 12 + i, p.trim, unit);
      pixel(ctx, 11 - (i % 2), 12 + i, p.trim, unit);
    }
    rect(ctx, 8, 17, 5, 1, p.belt, unit);
    rect(ctx, 8, 17, 5, 1, p.gold, unit);
    rect(ctx, 9, 18, 3, 1, p.belt, unit);
    pixel(ctx, 11, 18, p.gold, unit);
    if (kind === "woman") {
      rect(ctx, 12, 16, 2, 4, p.red, unit);
      pixel(ctx, 13, 19, p.gold, unit);
    } else if (kind === "courier") {
      rect(ctx, 6, 15, 2, 4, p.red, unit);
      pixel(ctx, 7, 16, p.trim, unit);
    } else if (kind === "boss") {
      rect(ctx, 5, 15, 2, 4, p.red, unit);
      rect(ctx, 13, 15, 2, 4, p.red, unit);
      pixel(ctx, 10, 18, p.gold, unit);
    }
    /* 下襬金線與破損布紋 */
    rect(ctx, 4, 22, 12, 1, p.trim, unit);
    pixel(ctx, 5, 20, p.gold, unit);
    pixel(ctx, 14, 21, p.gold, unit);
    pixel(ctx, 7, 14, p.light, unit);
    pixel(ctx, 13, 15, p.shade, unit);
    /* 褲腿與鞋：三影格改變站姿 */
    rect(ctx, 7 + step, 23, 3, 2, p.pants, unit);
    rect(ctx, 11 - step, 23, 3, 2, p.pants, unit);
    rect(ctx, 6 + step, 24, 4, 2, p.boot, unit);
    rect(ctx, 11 - step, 24, 4, 2, p.boot, unit);
    pixel(ctx, 7 + step, 24, p.gold, unit);
    pixel(ctx, 12 - step, 24, p.gold, unit);
    /* 武器柄、護手、刃光 */
    if (kind === "hero" || kind === "warrior" || kind === "guard" || kind === "bandit" || kind === "boss") {
      pixel(ctx, 17, 19, p.gold, unit);
      pixel(ctx, 17, 20, p.belt, unit);
      pixel(ctx, 16, 7, p.metal, unit);
      pixel(ctx, 17, 5, "#f4eee0", unit);
      if (frame === 1) pixel(ctx, 18, 8, p.metal, unit);
    }
    /* 角色專屬裝飾 */
    if (kind === "hero") {
      rect(ctx, 7, 12, 1, 8, p.light, unit);
      pixel(ctx, 10, 16, p.gold, unit);
      pixel(ctx, 12, 13, p.gold, unit);
    } else if (kind === "woman") {
      pixel(ctx, 7, 5, p.gold, unit);
      pixel(ctx, 14, 5, p.gold, unit);
      rect(ctx, 7, 20, 1, 2, p.light, unit);
    } else if (kind === "warrior") {
      rect(ctx, 5, 12, 2, 3, p.shade, unit);
      rect(ctx, 13, 12, 2, 3, p.light, unit);
      pixel(ctx, 10, 15, p.gold, unit);
    } else if (kind === "guard") {
      rect(ctx, 7, 3, 6, 1, p.gold, unit);
      pixel(ctx, 10, 1, p.red, unit);
    } else if (kind === "old") {
      rect(ctx, 8, 10, 4, 3, "#d8d2c1", unit);
      pixel(ctx, 10, 12, "#eee5d1", unit);
      rect(ctx, 16, 13, 1, 11, p.hairHi, unit);
      pixel(ctx, 16, 12, p.gold, unit);
    } else if (kind === "courier") {
      pixel(ctx, 8, 14, p.red, unit);
      pixel(ctx, 12, 19, p.gold, unit);
    } else if (kind === "bandit") {
      rect(ctx, 8, 18, 4, 1, p.red, unit);
      pixel(ctx, 10, 14, p.gold, unit);
    } else if (kind === "boss") {
      rect(ctx, 5, 11, 10, 2, p.shade, unit);
      pixel(ctx, 10, 2, p.gold, unit);
      pixel(ctx, 10, 19, p.gold, unit);
    }
  }

  function wolfSprite(ctx, unit, frame) {
    var p = PALETTE.wolf;
    var shift = frame === 1 ? 1 : 0;
    rect(ctx, 3, 25, 14, 1, "#17120f", unit);
    /* 尾、背脊、身軀 */
    rect(ctx, 3, 13, 2, 6, p.shade, unit);
    rect(ctx, 2, 12, 2, 2, p.hair, unit);
    rect(ctx, 5, 11, 10, 7, "#303a39", unit);
    rect(ctx, 6, 10, 8, 7, p.coat, unit);
    rect(ctx, 7, 11, 6, 4, p.light, unit);
    /* 肩、頸、頭 */
    rect(ctx, 13, 10, 4, 5, p.shade, unit);
    rect(ctx, 14, 8, 5, 5, p.coat, unit);
    rect(ctx, 15, 7, 2, 2, p.hair, unit);
    pixel(ctx, 16, 9, "#e0cdb0", unit);
    pixel(ctx, 18, 10, "#c7bba4", unit);
    pixel(ctx, 18, 9, "#b94c3a", unit);
    /* 四足，步行時交替抬腳 */
    rect(ctx, 6, 17, 2, 6 + shift, p.shade, unit);
    rect(ctx, 11, 17, 2, 6, p.shade, unit);
    rect(ctx, 5, 22 + shift, 3, 2, p.hair, unit);
    rect(ctx, 10, 22, 3, 2, p.hair, unit);
    rect(ctx, 14, 14, 2, 7, p.shade, unit);
    rect(ctx, 15, 20, 3, 2, p.hair, unit);
    pixel(ctx, 8, 12, p.trim, unit);
    pixel(ctx, 10, 13, p.trim, unit);
  }

  function drawSprite(ctx, kind, anchorX, anchorY, scale, direction, frame) {
    var dir = direction, mirror = false, unit = 1.6 * (scale || 1);
    if (dir === 0 || dir === "down" || dir === undefined || dir === null) dir = "down";
    else if (dir === 1 || dir === "left") { dir = "left"; mirror = true; }
    else if (dir === 2 || dir === "up") dir = "up";
    else if (dir === 3 || dir === "right") dir = "right";
    else dir = "down";
    ctx.save();
    ctx.translate(anchorX, anchorY);
    if (mirror) ctx.scale(-1, 1);
    ctx.translate(-10 * unit, -26 * unit);
    ctx.imageSmoothingEnabled = false;
    if (kind === "wolf") wolfSprite(ctx, unit, frame || 0);
    else humanSprite(ctx, kind, unit, dir, frame || 0);
    ctx.restore();
  }

  function drawPortrait(ctx, kind, x, y, w, h) {
    var p = PALETTE[kind] || PALETTE.hero;
    var unit = Math.min(w / 20, h / 24);
    var ox = x + (w - unit * 20) / 2;
    var oy = y + (h - unit * 24) / 2;
    ctx.save();
    ctx.translate(ox, oy);
    rect(ctx, 0, 0, 20, 24, "#182329", unit);
    rect(ctx, 1, 1, 18, 22, "#30483f", unit);
    rect(ctx, 2, 2, 16, 20, "#65765a", unit);
    /* 山水屏風的像素背景 */
    rect(ctx, 2, 13, 5, 4, "#8a8060", unit);
    rect(ctx, 12, 11, 6, 6, "#9c8a61", unit);
    pixel(ctx, 4, 12, "#c2a36b", unit);
    pixel(ctx, 15, 10, "#c2a36b", unit);
    /* 肩甲與衣領 */
    rect(ctx, 3, 16, 14, 8, "#211811", unit);
    rect(ctx, 4, 17, 12, 7, p.coat, unit);
    rect(ctx, 5, 18, 3, 5, p.shade, unit);
    rect(ctx, 12, 18, 3, 5, p.light, unit);
    rect(ctx, 8, 17, 4, 5, p.trim, unit);
    rect(ctx, 9, 18, 2, 4, p.coat, unit);
    /* 後髮 */
    rect(ctx, 6, 4, 9, 12, p.hair, unit);
    rect(ctx, 7, 3, 7, 2, p.hairHi, unit);
    if (kind === "woman" || kind === "old") {
      rect(ctx, 5, 8, 2, 9, p.hair, unit);
      rect(ctx, 14, 8, 2, 9, p.hair, unit);
    }
    if (kind === "guard") rect(ctx, 5, 3, 11, 3, p.gold, unit);
    if (kind === "boss") rect(ctx, 5, 3, 11, 3, p.red, unit);
    if (kind === "courier") rect(ctx, 6, 3, 9, 3, p.shade, unit);
    if (kind === "bandit") rect(ctx, 5, 5, 11, 2, p.red, unit);
    /* 面容細節 */
    rect(ctx, 7, 6, 7, 9, p.skin, unit);
    rect(ctx, 7, 6, 7, 1, p.skinSh, unit);
    rect(ctx, 7, 13, 7, 1, p.skinSh, unit);
    pixel(ctx, 8, 10, "#24160f", unit);
    pixel(ctx, 12, 10, "#24160f", unit);
    pixel(ctx, 10, 11, p.skinSh, unit);
    if (kind === "old") {
      rect(ctx, 8, 12, 5, 4, "#d8d2c1", unit);
      pixel(ctx, 10, 14, "#f0eadb", unit);
      pixel(ctx, 11, 14, "#f0eadb", unit);
    }
    if (kind === "bandit" || kind === "boss") rect(ctx, 7, 12, 7, 2, p.red, unit);
    /* 頭飾與衣襟徽記 */
    pixel(ctx, 15, 7, p.gold, unit);
    pixel(ctx, 15, 8, p.gold, unit);
    pixel(ctx, 10, 19, p.gold, unit);
    rect(ctx, 1, 1, 18, 22, "transparent", unit);
    ctx.strokeStyle = "#d7b878";
    ctx.lineWidth = Math.max(1, unit * 0.6);
    ctx.strokeRect(unit / 2, unit / 2, 19 * unit, 23 * unit);
    ctx.restore();
  }

  global.TaiKangPixelArt = {
    drawSprite: drawSprite,
    drawPortrait: drawPortrait,
    palette: PALETTE
  };
}(window));