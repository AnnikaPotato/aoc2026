const { Data } = require('../readfile.js');

function part2(x) {
  function countCandidate(v) {
    if (v < minResult || v > maxResult) return 0;
    count = upperBoundIdx(lowers, v) - lowerBoundIdx(uppers, v);
    return count;
  }

  function recursive(eqIdx, res) {
    if (eqIdx < 0) {
      return countCandidate(res);
    }
    let result = 0;
    if (eqs[eqIdx].condition === '') {
      result = recursive(eqIdx - 1, getXFromResult(eqs[eqIdx], res));
    } else {
      let possibleX = getXFromResult(eqs[eqIdx], res);
      if (fulfillCondition(eqs[eqIdx], possibleX)) {
        result += recursive(eqIdx - 1, possibleX);
      }
      if (!fulfillCondition(eqs[eqIdx], res)) {
        result += recursive(eqIdx - 1, res);
      }
    }
    return result;
  }

  const mid = Math.floor(data.lines.length / 2);
  const nodes = moveForward(mid);
  const lowers = Float64Array.from(nodes, (n) => n.lowerResult).sort();
  const uppers = Float64Array.from(nodes, (n) => n.upperResult).sort();
  let minResult = Infinity;
  let maxResult = -Infinity;
  for (const node of nodes) {
    if (node.lowerResult < minResult) minResult = node.lowerResult;
    if (node.upperResult > maxResult) maxResult = node.upperResult;
  }

  const eqs = [];
  for (let i = mid; i < data.lines.length; i++) {
    eqs.push(initializationEq(data.lines[i]));
  }

  return recursive(eqs.length - 1, x);
}

class Node {
  constructor(lowerBound = -Infinity, upperBound = Infinity, C = 0, xSign = 1) {
    this.lowerBound = lowerBound;
    this.upperBound = upperBound;
    this.C = C;
    this.xSign = xSign;
    if (xSign > 0) {
      this.lowerResult = lowerBound + C;
      this.upperResult = upperBound + C;
    } else {
      this.lowerResult = upperBound * xSign + C;
      this.upperResult = lowerBound * xSign + C;
    }
  }
}

class Eq {
  constructor() {
    this.condition = '';
    this.condValue = 0;
    this.opValue = 0;
    this.xSign = 1;
  }
}

// First index with arr[i] > v (i.e. count of elements <= v).
function upperBoundIdx(arr, v) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (arr[m] <= v) lo = m + 1;
    else hi = m;
  }
  return lo;
}

// First index with arr[i] >= v (i.e. count of elements < v).
function lowerBoundIdx(arr, v) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (arr[m] < v) lo = m + 1;
    else hi = m;
  }
  return lo;
}

function moveForward(limit) {
  let nodes = [new Node()];
  for (let i = 0; i < limit; i++) {
    nodes = initializationNode(nodes, data.lines[i]);
  }
  return nodes;
}


function getXFromResult(eq, res) {
  // ax + c = res
  // ax = res - c
  // x = (res - c) / a
  return (res - eq.opValue) * eq.xSign;
}

function fulfillCondition(eq, x) {
  if (eq.condition === '>' && x > eq.condValue) return true;
  if (eq.condition === '<' && x < eq.condValue) return true;
  return false;
}

function initializationEq(line) {
  const [, rhs] = line.split(' = ');
  const [eqStr, conditionStr] = rhs.split(' if ');

  let cond = '';
  let condValue;
  if (conditionStr) {
    [cond, condValue] = parseCondition(conditionStr);
  }
  const [xSign, opValue] = parseEquation(eqStr);

  const eq = new Eq();
  eq.condition = cond;
  eq.condValue = condValue;
  eq.opValue = opValue;
  eq.xSign = xSign;
  return eq;
}

function initializationNode(nodes, line) {
  const [, rhs] = line.split(' = ');
  const [eqStr, conditionStr] = rhs.split(' if ');

  let cond = '';
  let condValue;
  if (conditionStr) {
    [cond, condValue] = parseCondition(conditionStr);
  }
  const [xSign, opValue] = parseEquation(eqStr);

  const newNodes = [];
  for (let i = 0; i < nodes.length; i++) {
    handleCondition(nodes[i], cond, condValue, xSign, opValue, newNodes);
  }
  return newNodes;
}

function handleCondition(node, cond, condValue, xSign, opValue, out) {
  const [validLow, validHigh] = getValidRange(node, cond, condValue);
  const lower = Math.max(node.lowerBound, validLow);
  const upper = Math.min(node.upperBound, validHigh);
  if (lower <= upper) {
    out.push(new Node(lower, upper, node.C * xSign + opValue, node.xSign * xSign));
  }

  const leftHigh = Math.min(node.upperBound, validLow - 1);
  if (node.lowerBound <= leftHigh && leftHigh > -Infinity) {
    out.push(new Node(node.lowerBound, leftHigh, node.C, node.xSign));
  }
  const rightLow = Math.max(node.lowerBound, validHigh + 1);
  if (rightLow <= node.upperBound && rightLow < Infinity) {
    out.push(new Node(rightLow, node.upperBound, node.C, node.xSign));
  }
}

function getValidRange(node, cond, condValue) {
  // new value = xSign * x + C
  const cutoff = (condValue - node.C) * node.xSign;
  if (node.xSign > 0) {
    if (cond === '>') return [cutoff + 1, Infinity];
    if (cond === '<') return [-Infinity, cutoff - 1];
  } else if (node.xSign < 0) {
    if (cond === '>') return [-Infinity, cutoff - 1];
    if (cond === '<') return [cutoff + 1, Infinity];
  }
  return [-Infinity, Infinity];
}

function parseEquation(s) {
  let m = s.match(/(?:([+-]) )?\bacc\b/);
  let xSign;
  if (!m) throw new Error('bad equation: ' + s);
  if (m[1] === '+' || m[1] === undefined) {
    xSign = 1;
  } else if (m[1] === '-') {
    xSign = -1;
  } else {
    throw new Error('bad equation: ' + s);
  }

  m = s.match(/(-?\d+)/);
  const opValue = Number(m[1]);
  return [xSign, opValue];
}

function parseCondition(s) {
  const m = s.match(/^acc ([<>]) (-?\d+)$/);
  if (!m) throw new Error('bad condition: ' + s);
  return [m[1], Number(m[2])];
}

const data = new Data('d11/data.txt');
// const data = new Data('d11/example.txt');
console.log("Part 2: \n%d", part2(2026));
