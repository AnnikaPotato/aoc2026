const { Data } = require('../readfile.js');

const NumberMIN_VALUE = -Number.MAX_VALUE;
const NumberMAX_VALUE = Number.MAX_VALUE;

function part1(x) {
  let nodes = helper(x);
  for (let node of nodes) {
    if (node.lowerBound <= x && x <= node.upperBound) {
      return node.C * node.xSign + x * node.xSign;
    }
  }
  return -1;
}

function part2(x) {
  let count = 0;
  let nodes = helper(x);
  let lowerResult = NumberMIN_VALUE;
  let upperResult = NumberMAX_VALUE;
  for (let node of nodes) {
    if (node.xSign > 0) {
      if (node.lowerBound > NumberMIN_VALUE) {
        lowerResult = node.lowerBound * node.xSign + node.C;
      }
      if (node.upperBound < NumberMAX_VALUE) {
        upperResult = node.upperBound * node.xSign + node.C;
      }
    } else if (node.xSign < 0) {
      if (node.upperBound > NumberMIN_VALUE) {
        lowerResult = node.upperBound * node.xSign + node.C;
      }
      if (node.lowerBound < NumberMAX_VALUE) {
        upperResult = node.lowerBound * node.xSign + node.C;
      }
    }
    if (lowerResult <= x && x <= upperResult) {
      console.log(node);
    }

  }
  return count;
}

class Node {
  constructor() {
    this.lowerBound = NumberMIN_VALUE;
    this.upperBound = NumberMAX_VALUE;
    this.C = 0;
    this.xSign = 1;
  }
}

function helper(x) {
  let nodes = [];
  let node = new Node();
  nodes.push(node);
  for (let line of data.lines) {
    nodes =initializationLine(nodes, line);
  }
  return nodes;
}

function initializationLine(nodes, line) {
  var eqStr, conditionStr;
  [_, eqStr] = line.split(' = ');
  [eqStr, conditionStr] = eqStr.split(' if ');

  let cond = '';
  var condValue;
  if (conditionStr) {
    [cond, condValue] = parseCondition(conditionStr);
  }
  let [xSign, opValue] = parseEquation(eqStr);

  let newNodes = [];

  for (let i = 0; i < nodes.length; i++) {
    newNodes.push(...handleCondition(nodes[i], cond, condValue, xSign, opValue));
  }
  newNodes.sort((a, b) =>  a.lowerBound - b.lowerBound);

  return newNodes;
}

function handleCondition(node, cond, condValue, xSign, opValue) {
  let [validLow, validHigh] = getValidRange(node, cond, condValue);
  let ans = [];
  let updatedNode = new Node();
  updatedNode.lowerBound = Math.max(node.lowerBound, validLow);
  updatedNode.upperBound = Math.min(node.upperBound, validHigh);
  updatedNode.C = node.C * xSign + opValue;
  updatedNode.xSign = node.xSign * xSign;
  if (updatedNode.lowerBound <= updatedNode.upperBound) {
    ans.push(updatedNode);
  }

  let leftLow = node.lowerBound;
  let leftHigh = Math.min(node.upperBound, validLow - 1);
  if (leftLow <= leftHigh && leftHigh > NumberMIN_VALUE) {
    let leftNode = new Node();
    leftNode.lowerBound = leftLow;
    leftNode.upperBound = leftHigh;
    leftNode.C = node.C;
    leftNode.xSign = node.xSign;
    ans.push(leftNode);
  }
  let rightLow = Math.max(node.lowerBound, validHigh + 1);
  let rightHigh = node.upperBound;
  if (rightLow <= rightHigh && rightLow < NumberMAX_VALUE) {
    let rightNode = new Node();
    rightNode.lowerBound = rightLow;
    rightNode.upperBound = rightHigh;
    rightNode.C = node.C;
    rightNode.xSign = node.xSign;
    ans.push(rightNode);
  }
  return ans;
}

function getValidRange(node, cond, condValue) {
  // new value = xSign * x + C
  let cutoff = (condValue - node.C) * node.xSign;
  if (node.xSign > 0) {
    if (cond === '>') {
      return [cutoff + 1, NumberMAX_VALUE];
    } else if (cond === '<') {
      return [NumberMIN_VALUE, cutoff - 1];
    }
  } else if (node.xSign < 0) {
    if (cond === '>') {
      return [NumberMIN_VALUE, cutoff - 1];
    } else if (cond === '<') {
      return [cutoff + 1, NumberMAX_VALUE];
    }
  }
  return [NumberMIN_VALUE, NumberMAX_VALUE];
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
