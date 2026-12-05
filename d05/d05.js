const { Data } = require('../readfile.js');

class KeyPad {
  constructor() {
  }

  calculate(base, inStr) {
    if (inStr.match(/^\d+$/g)) {
      return this.appendValue(base, Number(inStr));
    }

    if (inStr.match(/^\*\d+$/g)) {
      return this.multiplyValue(base, Number(inStr.replace('*', '')));
    }

    if (inStr.match(/^\/\d+$/g)) {
      return this.divideValue(base, Number(inStr.replace('/', '')));
    }

    if (inStr.match(/^\d+\-\>\d+$/g)) {
      const [a, b] = inStr.replace('->', ',').split(',').map(Number);
      return this.replaceDigit(base, a, b);
    }
    if (inStr.match(/^oct$/g)) {
      return this.octal(base);
    }
    if (inStr.match(/^bksp$/g)) {
      return this.bksp(base);
    }
    throw new Error(`Invalid input string: ${inStr}`)
  }

  appendValue(base, newValue) {
    return base * 10 + newValue;
  }

  multiplyValue(base, factor) {
    return base * factor;
  }

  divideValue(base, divisor) {
    return Math.trunc(base / divisor);
  }

  replaceDigit(base, a, b) {
    return Number(base.toString().replaceAll(a.toString(), b.toString()));
  }

  octal(value) {
    return Number(value.toString(8));
  }

  bksp(value) {
    return Math.floor(value / 10);
  }

}

function part1() {
  const seen = new Set();
  seen.add(0);
  const keypad = new KeyPad();
  let ans = 0;
  let currStack = [0];
  let nextStack = [];
  let level = 0;
  var value;
  var newValue;
  while (true) {
    while (currStack.length > 0) {
      value = currStack.pop();
      for (let i = 0; i < cleaned.length; i++) {
        newValue = keypad.calculate(value, cleaned[i]);
        if (!seen.has(newValue)) {
          seen.add(newValue);
          ans += newValue;
          nextStack.push(newValue);
        }
      }
    }

    level++;
    currStack = nextStack;
    nextStack = [];

    if (currStack.length === 0 || level >= 3) {
      break;
    }
  }
  return ans;
}

function part2() {
  const seen = new Set();
  seen.add(0);
  const keypad = new KeyPad();
  let ans = 0;
  let currStack = [0];
  let nextStack = [];
  var value;
  var newValue;
  while (true) {
    while (currStack.length > 0) {
      value = currStack.pop();
      for (let i = 0; i < cleaned.length; i++) {
        newValue = keypad.calculate(value, cleaned[i]);
        if (newValue > 9999) {
          continue;
        }
        if (!seen.has(newValue)) {
          seen.add(newValue);
          ans += newValue;
          nextStack.push(newValue);
        }
      }
    }
    currStack = nextStack;
    nextStack = [];

    if (currStack.length === 0) {
      break;
    }
  }
  return ans;
}

const data = new Data('d05/data.txt');
//const data = new Data('d05/example.txt');
const cleaned = data.rows[0].map(s => s.replace(/[\[\]]/g, ''));
console.log("Part 1: \n%d", part1());
console.log("Part 2: \n%d", part2());
