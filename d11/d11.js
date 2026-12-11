const { Data } = require('../readfile.js');

const NumberMIN_VALUE = -Number.MAX_VALUE;
const NumberMAX_VALUE = Number.MAX_VALUE;

function part1(x) {
  return helper(x)
}

function part2(x) {

}

class Node {
  constructor() {
      this.C = 0;
      this.xSign = 1;
  }
}

function helper(x) {
  let node = new Node();
  for (let line of data.lines) {
    node =initializationLine(x, node, line);
  }
  return node.C + node.xSign * x;
}

function initializationLine(x, node, line) {
  var eqStr, conditionStr;
  [_, eqStr] = line.split(' = ');
  [eqStr, conditionStr] = eqStr.split(' if ');

  let cond = '';
  var condValue;
  if (conditionStr) {
    [cond, condValue] = parseCondition(conditionStr);
  }
  let [xSign, opValue] = parseEquation(eqStr);
  
  if (cond === '') {
    node.C = node.C * xSign + opValue
    node.xSign = node.xSign * xSign
  }

  let cutoff = condValue - node.C
  if (cond === '>' && node.xSign * x > cutoff) {
    node.C = node.C * xSign + opValue
    node.xSign = node.xSign * xSign
  }
  if (cond === '<' && node.xSign * x < cutoff) {
    node.C = node.C * xSign + opValue
    node.xSign = node.xSign * xSign
  }
  return node;
}



function parseEquation(s) {
  let m = s.match(/(?:([+-]) )?\bacc\b/);
  var xSign, opValue;
  if (!m) throw new Error('bad equation: ' + s);
  if (m[1] === '+' || m[1] === undefined) {
    xSign = 1;
  } else if (m[1] === '-') {
    xSign = -1;
  } else {
    throw new Error('bad equation: ' + s);
  }

  m = s.match(/(-?\d+)/)
  opValue = Number(m[1]);
  return [xSign, opValue ];
}

function parseCondition(s) {
  const m = s.match(/^acc ([<>]) (-?\d+)$/);
  if (!m) throw new Error('bad condition: ' + s);
  return [m[1], Number(m[2])];
}

//const data = new Data('d11/data.txt');
const data = new Data('d11/example.txt');
console.log("Part 1: \n%d", part1(2026));
console.log("Part 2: \n%d", part2(2026));
