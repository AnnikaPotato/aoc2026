const { Data } = require('../readfile.js');

function matchSubset(end, data) {
  let ptr= 0;
  const subset = [];
  for (let i = 0; i <= end; i++) {
    subset.push(data[i]);
  }

  for (let i = end + 1; i < data.length; i++) {
    ptr = i % (end + 1);
    if (data[i] === "?") {
      continue;
    }
    if (subset[ptr] === "?") {
      subset[ptr] = data[i];
      continue;
    }
    if (subset[ptr] !== data[i]) {
      return false;
    }
  }
  return true;
}

function getMinNumForLine(line) {
  for (let i = 0; i <= line.length; i++) {
    if (matchSubset(i, line)) {
      return i + 1;
    }
  }
  return line.length;
}

function part1() {
  let minNums = 0;
  let curr = 0;
  for (let i = 0; i < data.lines.length; i++) {
    curr= getMinNumForLine(data.lines[i]);
    minNums += curr;
  }
  return minNums;
}

function part2() {
  let newCode = "";
  for (let i = 0; i < data.rows.length; i++) {
    newCode += data.rows[i][0];
  }
  return getMinNumForLine(newCode);
}

const data = new Data('d04/data.txt');
//const data = new Data('d04/example.txt');
console.log("Part 1: \n%d", part1());
console.log("Part 2: \n%d", part2());
