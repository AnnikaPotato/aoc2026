const { Data } = require('../readfile.js');

class IndicesMap {
  constructor(indices) {
    this.rcMap = new Map();
    this.treeIndices = [];
    this.rows = indices.length;
    this.cols = indices[0].length;
    for (let r = 0; r < indices.length; r++) {
      for (let c = 0; c < indices[r].length; c++) {
        if (indices[r][c] !== "#") {
          continue;
        }
        if (!this.rcMap.has(r)) {
          this.rcMap.set(r, new Set());
        }
        this.rcMap.get(r).add(c);
        this.treeIndices.push([r, c]);
      }
    }
  }

  isTree(r, c) {
    const row = this.rcMap.get(r);
    return row !== undefined && row.has(c);
  }
}

const data = new Data('d03/data.txt');
//const data = new Data('d03/example.txt');
const indicesMap = new IndicesMap(data.lines);

function part1() {
  let squareCount = 0;
  const { rows, cols } = indicesMap;
  for (const [r, c] of indicesMap.treeIndices) {
    const maxK = Math.min(rows - r, cols - c) - 1;
    for (let k = 1; k <= maxK; k++) {
      if (
        indicesMap.isTree(r, c + k) &&
        indicesMap.isTree(r + k, c) &&
        indicesMap.isTree(r + k, c + k)
      ) {
        squareCount++;
      }
    }
  }
  return squareCount;
}

function part2() {
  const trees = indicesMap.treeIndices;
  let count = 0;
  for (const [r1, c1] of trees) {
    for (const [r2, c2] of trees) {
      if (r1 === r2 && c1 === c2) {
        continue;
      }
      const deltaR = r2 - r1;
      const deltaC = c2 - c1;
      if (
        indicesMap.isTree(r1 - deltaC, c1 + deltaR) &&
        indicesMap.isTree(r2 - deltaC, c2 + deltaR)
      ) {
        count++;
      }
    }
  }
  return count / 4;
}

console.log("Part 1: \n%d", part1());
console.log("Part 2: \n%d", part2());
