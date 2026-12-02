/* 第1章 8節: chmod の模型。9つの権限（rwx を3組）に、数（755）か記号（u+x,go-w）を当てる。
   「だれに」を書かないとき（+x など）は umask 022 の分を変えない（本物の chmod と同じ）。
   本物の chmod（umask 022）と、すべての始まりの状態の一部 × たくさんの式で、結果が同じになることを確かめた（check-chmod.cjs）。 */
var ChmodModel = (() => {
  const UMASK = 0o022;
  const str = (m) => ['r', 'w', 'x', 'r', 'w', 'x', 'r', 'w', 'x'].map((c, i) => (m & (1 << (8 - i)) ? c : '-')).join('');
  const oct = (m) => m.toString(8).padStart(3, '0');
  function apply(mode, expr) {
    expr = expr.trim();
    if (/^[0-7]{1,3}$/.test(expr)) return parseInt(expr, 8);
    for (const clause of expr.split(',')) {
      const m = /^([ugoa]*)([-+=])([rwx]*)$/.exec(clause);
      if (!m) throw new Error(`chmod: invalid mode: '${expr}'`);
      const [, who, op, perm] = m;
      let mask = 0;
      for (const w of who || 'a') mask |= { u: 0o700, g: 0o070, o: 0o007, a: 0o777 }[w];
      let bits = 0;
      for (const p of perm) bits |= { r: 0o444, w: 0o222, x: 0o111 }[p];
      bits &= mask;
      const keep = who ? 0 : UMASK; // だれにも書かないときは、umask の分を変えない
      if (op === '+') mode |= bits & ~keep;
      else if (op === '-') mode &= ~(bits & ~keep);
      else mode = (mode & ~mask) | (bits & ~keep); // = は、umask に関係なく全部を消してから決める
    }
    return mode;
  }
  return { apply, str, oct };
})();
if (typeof module !== 'undefined') module.exports = ChmodModel;
