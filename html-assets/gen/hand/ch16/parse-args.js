/* Node.js の util.parseArgs（strict: true、allowPositionals の有無、type・short・multiple・default）を、
   同じ手順・同じエラーメッセージになるように書き写したもの（Node.js の lib/internal/util/parse_args を元にした） */
const parseArgs = (() => {
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const optType = (options, name) => (hasOwn(options, name) ? options[name].type : undefined);
  function longForShort(short, options) {
    for (const name of Object.keys(options)) if (options[name].short === short) return name;
    return short;
  }
  const isLoneShort = (a) => a.length === 2 && a[0] === '-' && a[1] !== '-';
  const isLoneLong = (a) => a.length > 2 && a.startsWith('--') && !a.includes('=', 3);
  const isLongAndValue = (a) => a.length > 2 && a.startsWith('--') && a.includes('=', 3);
  const isShortGroup = (a, options) => {
    if (a.length <= 2 || a[0] !== '-' || a[1] === '-') return false;
    return optType(options, longForShort(a[1], options)) !== 'string';
  };
  const isShortAndValue = (a, options) => {
    if (a.length <= 2 || a[0] !== '-' || a[1] === '-') return false;
    return optType(options, longForShort(a[1], options)) === 'string';
  };
  const isOptionLikeValue = (v) => v != null && v.length > 1 && v[0] === '-';

  function tokenize(args, options) {
    const tokens = [];
    const rest = [...args];
    let index = -1;
    let groupCount = 0;
    while (rest.length > 0) {
      const arg = rest.shift();
      const next = rest[0];
      if (groupCount > 0) groupCount--; else index++;
      if (arg === '--') {
        tokens.push({ kind: 'option-terminator', index });
        for (const a of rest) tokens.push({ kind: 'positional', index: ++index, value: a });
        break;
      }
      if (isLoneShort(arg)) {
        const short = arg[1];
        const name = longForShort(short, options);
        let value, inlineValue;
        if (optType(options, name) === 'string' && next != null) { value = rest.shift(); inlineValue = false; }
        tokens.push({ kind: 'option', name, rawName: arg, index, value, inlineValue });
        if (value != null) ++index;
        continue;
      }
      if (isShortGroup(arg, options)) {
        const expanded = [];
        for (let i = 1; i < arg.length; i++) {
          const short = arg[i];
          const name = longForShort(short, options);
          if (optType(options, name) !== 'string' || i === arg.length - 1) expanded.push(`-${short}`);
          else { expanded.push(`-${short}`, arg.slice(i + 1)); break; }
        }
        rest.unshift(...expanded);
        groupCount = expanded.length;
        continue;
      }
      if (isShortAndValue(arg, options)) {
        const short = arg[1];
        const name = longForShort(short, options);
        tokens.push({ kind: 'option', name, rawName: `-${short}`, index, value: arg.slice(2), inlineValue: true });
        continue;
      }
      if (isLoneLong(arg)) {
        const name = arg.slice(2);
        let value, inlineValue;
        if (optType(options, name) === 'string' && next != null) { value = rest.shift(); inlineValue = false; }
        tokens.push({ kind: 'option', name, rawName: arg, index, value, inlineValue });
        if (value != null) ++index;
        continue;
      }
      if (isLongAndValue(arg)) {
        const eq = arg.indexOf('=');
        const name = arg.slice(2, eq);
        tokens.push({ kind: 'option', name, rawName: `--${name}`, index, value: arg.slice(eq + 1), inlineValue: true });
        continue;
      }
      tokens.push({ kind: 'positional', index, value: arg });
    }
    return tokens;
  }

  return function parseArgs({ args, options = {}, strict = true, allowPositionals = !strict }) {
    const tokens = tokenize(args, options);
    const values = Object.create(null);
    const positionals = [];
    for (const token of tokens) {
      if (token.kind === 'option') {
        if (strict) {
          const { name, rawName } = token;
          if (!hasOwn(options, name)) {
            const hint = allowPositionals
              ? `. To specify a positional argument starting with a '-', place it at the end of the command after '--', as in '-- ${JSON.stringify(rawName)}`
              : '';
            throw new TypeError(`Unknown option '${rawName}'${hint}`);
          }
          const short = options[name].short;
          const shortAndLong = short ? `-${short}, --${name}` : `--${name}`;
          const type = options[name].type;
          if (type === 'string' && typeof token.value !== 'string') throw new TypeError(`Option '${shortAndLong} <value>' argument missing`);
          if (type === 'boolean' && token.value != null) throw new TypeError(`Option '${shortAndLong}' does not take an argument`);
          if (!token.inlineValue && isOptionLikeValue(token.value)) {
            const example = rawName.startsWith('--') ? `'${rawName}=-XYZ'` : `'--${name}=-XYZ' or '${rawName}-XYZ'`;
            throw new TypeError(`Option '${rawName}' argument is ambiguous.\nDid you forget to specify the option argument for '${rawName}'?\nTo specify an option argument starting with a dash use ${example}.`);
          }
        }
        if (token.name === '__proto__') continue;
        const v = token.value ?? true;
        if (options[token.name]?.multiple) {
          if (values[token.name] === undefined) values[token.name] = [];
          values[token.name].push(v);
        } else values[token.name] = v;
      } else if (token.kind === 'positional') {
        if (!allowPositionals) throw new TypeError(`Unexpected argument '${token.value}'. This command does not take positional arguments`);
        positionals.push(token.value);
      }
    }
    for (const name of Object.keys(options)) {
      if (options[name].default !== undefined && values[name] === undefined) values[name] = options[name].default;
    }
    return { values, positionals };
  };
})();
