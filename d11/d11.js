const { Data } = require('../readfile.js');


function part1(x) {
  let node = new Node();
  let c = 0;
  let xSign = 1;
  for (let line of data.lines) {
    node =initializationLine(line);
    if (node.condition === '') {
      c = c * node.xSign + node.opValue
      xSign = node.xSign * xSign
      continue;
    }

    let cutoff = node.condValue - c
    if (node.condition === '>' && xSign * x > cutoff) {
      c = c * node.xSign + node.opValue
      xSign = node.xSign * xSign
      continue;
    }
    if (node.condition === '<' && xSign * x < cutoff) {
      c = c * node.xSign + node.opValue
      xSign = node.xSign * xSign
    }
  }
  return c + xSign * x;
}

function part2(x) {
  let nodes = [];
  for (let i = data.lines.length - 1; i >= 0; i--) {
    nodes.push(initializationLine(data.lines[i]));
  }

  let candidates = new Set();
  candidates.add(x);
  var nextCandidates;
  var possibleX;
  for (let node of nodes) {
    nextCandidates = new Set();
    for (let cand of candidates) {
      if (node.condition === '') {
        nextCandidates.add(getXFromResult(node, cand));
        continue;
      }

      possibleX = getXFromResult(node, cand);
      if (fulfillCondition(node, possibleX)) {
        nextCandidates.add(possibleX);
      }
      if (!fulfillCondition(node, cand)) {
        nextCandidates.add(cand);
      }
    }
    candidates = nextCandidates;
  }
  return nextCandidates.size;
}

function fulfillCondition(node, x) {
  if (node.condition === '>' && x > node.condValue) return true;
  if (node.condition === '<' && x < node.condValue) return true;
  return false;
}

function getXFromResult(node, res) {
  // ax + c = res
  // ax = res - c
  // x = (res - c) / a
  return (res - node.opValue) * node.xSign;
}

class Node {
  constructor() {
    this.condition = '';
    this.condValue = 0;
    this.opValue = 0;
    this.xSign = 1;
  }
}

function initializationLine(line) {
  var eqStr, conditionStr;
  [_, eqStr] = line.split(' = ');
  [eqStr, conditionStr] = eqStr.split(' if ');

  let cond = '';
  var condValue;
  if (conditionStr) {
    [cond, condValue] = parseCondition(conditionStr);
  }
  let [xSign, opValue] = parseEquation(eqStr);

  let node = new Node();
  node.condition = cond;
  node.condValue = condValue;
  node.opValue = opValue;
  node.xSign = xSign;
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

const data = new Data('d11/data.txt');
//const data = new Data('d11/example.txt');
console.log("Part 1: \n%d", part1(2026));
console.log("Part 2: \n%d", part2(2026));
