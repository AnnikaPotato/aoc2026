const { Data } = require('../readfile.js');

function part1() {
  let corners = getCorners(matrix);
  let counts = [];
  for (let i = 0; i < corners.length; i++) {
    counts.push(countPathsFromPoint(matrix, corners[i]));
  }

  for (let key of matrix.keys()) {
    let isMiddle = true;
    for (let i = 0; i < counts.length; i++) {
      if (!counts[i].has(key) || counts[i].get(key) !== counts[0].get(key)) {
        isMiddle = false;
        break;
      }
    }
    if (isMiddle) {
      return key;
    }
  }
  return -1;
}

function part2() {
  let grid = [];
  let len = Math.sqrt(matrix.size);
  for (let i = 0; i < len; i++) {
    grid.push(new Array(len).fill(0));
  }
  
  let corners = getCorners(matrix);
  // randomly assign the first corner to the top-left of the grid
  grid[0][0] = corners[0];
  corners.splice(0, 1);
  // the bottom-right corner should be the farthest from the top-left corner. not interchangable with other corners
  let nodeByDist = [...countPathsFromPoint(matrix, grid[0][0]).entries()].sort((a, b) => a[1] - b[1]).map(([key]) => key);
  grid[len-1][len-1] = nodeByDist[nodeByDist.length - 1];
  for (let i = 0; i < corners.length; i++) {
    if (corners[i] == nodeByDist[nodeByDist.length - 1]) {
      corners.splice(i, 1);
      break;
    }
  }
  // assign the remaining two corners. order does not matter.
  grid[len-1][0] = corners[0];
  grid[0][len-1] = corners[1];

  // fill two vertical borders.
  for (let c of [0, len - 1]) {
    let fromTop = countPathsFromPoint(matrix, grid[0][c]);
    let fromBottom = countPathsFromPoint(matrix, grid[len-1][c]);
    for (let [node, dTop] of fromTop.entries()) {
      let dBottom = fromBottom.get(node);
      if (dBottom !== undefined && dTop + dBottom === len - 1) {
        grid[dTop][c] = node;
      }
    }
  }

  // fill others row by row
  var distLeftMap
  var distRightMap
  for (let i = 0; i < len; i++) {
    distLeftMap = countPathsFromPoint(matrix, grid[i][0]);
    distRightMap = countPathsFromPoint(matrix, grid[i][len-1]);
    for (let [node, distLeft] of distLeftMap.entries()) {
      let distRight = distRightMap.get(node);
      if (distRight === undefined) {
        continue;
      }
      if (distLeft + distRight === len - 1) {
        grid[i][distLeft] = node;
      }
    }
  }

  let target = new Map();
  target.set(1, [])
  target.set(2, [])
  target.set(3, [])
  target.set(2026, [])

  for (let r = 0; r < len; r++) {
    for (let c = 0; c < len; c++) {
      let node = grid[r][c];
      if (target.has(node)) {
        target.get(node).push([r, c]);
      }
    }
  }
  // Ax1 + C = 47; Ax2 + C = 29; Ax3 + C = 56;
  // Ay1 + C = 30; Ay2 + C = 59; Ay3 + C = 35;
  let solve = (p1, v1, p2, v2) => {
    const a = (v1 - v2) / (p1 - p2);
    return { a, c: v1 - a * p1 };
  };
  let [[r1, c1]] = target.get(1);
  let [[r2, c2]] = target.get(2);
  let [[r3, c3]] = target.get(3);
  let [[r4, c4]] = target.get(2026);
  let fx = solve(c1, 47, c2, 29);
  let fy = solve(r1, 30, r2, 59);
  console.log('x:', fx, 'check', fx.a * c3 + fx.c === 56);
  console.log('y:', fy, 'check', fy.a * r3 + fy.c === 35);
  console.log('2026 ->', [fx.a * c4 + fx.c, fy.a * r4 + fy.c]);
  return 0;
}

function getMatrix(data) {
  let matrix = new Map();
  var key;
  var temp;
  var values;
  for (let i = 0; i < data.lines.length; i++) {
    [key, temp] = data.lines[i].split('-');
    key = Number(key.trim());
    values = temp.split(',').map(s => Number(s.trim()));
    for (let j = 0; j < values.length; j++) {
      if (!matrix.has(key)) {
        matrix.set(key, []);
      }
      matrix.get(key).push(values[j]);

      if (!matrix.has(values[j])) {
        matrix.set(values[j], []);
      }
      matrix.get(values[j]).push(key);
    }
  }
  return matrix
}

function countPathsFromPoint(matrix, point) {
  let currStack = [point];
  let nextStack = [];
  let pathCount = 0;
  let gridPathCount = new Map();
  gridPathCount.set(point, -1);

  while (true) {
    for (let i = 0; i < currStack.length; i++) {
      let node = currStack[i];
      for (let neighbor of matrix.get(node)) {
        if (!gridPathCount.has(neighbor)) {
          gridPathCount.set(neighbor, pathCount + 1);
        } else {
          continue;
        }
        nextStack.push(neighbor);
      }
    }
    if (nextStack.length === 0) {
      break;
    }
    currStack = nextStack;
    nextStack = [];
    pathCount++;
  }

  gridPathCount.delete(point);
  return gridPathCount;
}

function getCorners(matrix) {
  let corners = [];
  for (let [key, values] of matrix.entries()) {
    if (values.length === 2) {
      corners.push(key);
    }
  }
  return corners;
}

const data = new Data('d06/data.txt');
// const data = new Data('d06/example.txt');
const matrix = getMatrix(data);

console.log("Part 1: \n%d", part1());
console.log("Part 2: \n%d", part2());
