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
  const trees = indicesMap.treeIndices;
  let squareCount = 0;
  let r1 = 0;
  let c1 = 0;
  let r2 = 0;
  let c2 = 0;

  for (let i = 0; i < trees.length; i++) {
    for (let j = i +1 ; j < trees.length; j++) {
      [r1, c1] = trees[i];
      [r2, c2] = trees[j];
      if (r1 >= r2 || c1 >=c2) {
        continue
      }
      if (r2 - r1 !== c2 - c1) {
        continue;
      }
      if (
        indicesMap.isTree(r1, c2) &&
        indicesMap.isTree(r2, c1)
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
  let r1 = 0;
  let c1 = 0;
  let r2 = 0;
  let c2 = 0;
  let vectorR = 0;
  let vectorC = 0;

  for (let i = 0; i < trees.length; i++) {
    for (let j = 0 ; j < trees.length; j++) {
      if (i === j) {
        continue;
      }
      [r1, c1] = trees[i];
      [r2, c2] = trees[j];
      vectorR = r2 - r1; // (vectorR, vectorC) -> (-vectorC, vectorR) -> (-vectorR, -vectorC)
      vectorC = c2 - c1;

      if (
        indicesMap.isTree(r2 - vectorC, c2 + vectorR) &&
        indicesMap.isTree(r2 - vectorC - vectorR, c2 + vectorR - vectorC)
      ) {
        count++;
      }
    }
  }
  return count / 4;
}

console.log("Part 1: \n%d", part1());
console.log("Part 2: \n%d", part2());
