const { Data } = require('../readfile.js');

const Direction = Object.freeze({
  Up: Symbol("up"),
  Down: Symbol("down"),
  Left: Symbol("left"),
  Right: Symbol("right")
});

const TimeConsumption = new Map([
  ["|", 2],
  ["-", 3],
  ["F", 5],
  ["7", 7],
  ["L", 11],
  ["J", 13],
]);

function part1() {
  return calculateTime();
}

function part2() {
  var lineEnds;
  while (true) {
    lineEnds = getLineEnds();
    if (lineEnds.length === 1) {
      break;
    }
    for (let ends of lineEnds) {
      for (let i = 0; i < ends.length; i++) {
        for (let j = i + 1; j < ends.length; j++) {
          applyRestrictionsByEnds(ends[i], ends[j], matrix[0].length, matrix.length);
        }
      }
    }
  }  
  return calculateTime();
}

function applyRestrictionsByEnds( p1, p2, rowLen, colLen) {
  function restoreNeighbors(r, c) {
    let directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    let stack = [[r, c]];
    let seen = new Set();
    seen.add(r*rowLen + c);
    while (stack.length > 0) {
      let [r, c] = stack.pop();
      for (let [dr, dc] of directions) {
        let nr = r + dr;
        let nc = c + dc;
        if (nr >= 0 && 
          nr < rowLen && 
          nc >= 0 && 
          nc < colLen &&
          matrix[nr][nc].size > 2) {
          restoreDamageTiles(nr, nc);
          if (matrix[nr][nc].size === 2) {
            stack.push([nr, nc]);
            seen.add(nr*rowLen + nc);
          }
        }
      }
    }
  }

  if (p1 > p2) {
    [p1, p2] = [p2, p1];
  }
  let [r1, c1] = [Math.floor(p1 / rowLen), p1 % colLen];
  let [r2, c2] = [Math.floor(p2 / rowLen), p2 % colLen];
  // ends cannot be connected, otherwise inner circuit would be formed
  // thus, remove the possibility of connecting these ends directly here
  if (r2 - r1 === 1 && c1 === c2) {
      matrix[r1][c1].delete(Direction.Down);
      matrix[r2][c2].delete(Direction.Up);
  } else if (r1 === r2 && c2 - c1 === 1) {
      matrix[r1][c1].delete(Direction.Right);
      matrix[r2][c2].delete(Direction.Left);
  }

  // if the connections of the ends are fixed, check if their neighboring tiles have exact connection because of the restriction.
  if (matrix[r1][c1].size === 2) {
    restoreNeighbors(r1, c1);
  }
  if (matrix[r2][c2].size === 2) {
    restoreNeighbors(r2, c2);
  }
}

function getLineEnds() {
  let seen = new Set();
  let lineEnds = [];
  let rowLen = matrix[0].length;
  let colLen = matrix.length;
  var curr;
  var nextIndex;
  var r, c, ri, ci, oppositeDir;
  var ends;
  for (let index = 0; index < rowLen * colLen; index++) {
    if (seen.has(index)) {
      continue;
    }
    r = Math.floor(index / rowLen);
    c = index % colLen;
    if (matrix[r][c].size === 0 || matrix[r][c].size > 2) {
      continue;
    }
    ends = new Set();
    curr = [];
    if (matrix[r][c].size === 2) {
      for (let dir of matrix[r][c]) {
        nextIndex = getNextIndex(r, c, rowLen, colLen, dir);
        if (nextIndex === null) {
          throw new Error("Next index should not be null");
        }
        oppositeDir = getOppositeDirection(dir);
        if (oppositeDir === null) {
          throw new Error("Opposite direction should not be null");
        }
        curr.push([nextIndex, oppositeDir]);
      }
    }

    while (curr && curr.length > 0) {
      [nextIndex, oppositeDir] = curr.pop();
      ri = Math.floor(nextIndex / rowLen);
      ci = nextIndex % rowLen;
      seen.add(nextIndex);
      if (matrix[ri][ci].size > 2) {
        ends.add(nextIndex);
        continue;
      }
      if (matrix[ri][ci].size === 0) {
        throw new Error("Encountered a tile with no connections");
      }
      if (matrix[ri][ci].size === 1) {
        throw new Error("Encountered a tile with only one connection");
      }
      for (let dir of matrix[ri][ci]) {
        if (dir === oppositeDir) {
          continue;
        }
        nextIndex = getNextIndex(ri, ci, rowLen, colLen, dir);
        if (nextIndex == null) {
          throw new Error("Next index should not be null");
        }
        if (seen.has(nextIndex)) {
          continue;
        }
        oppositeDir = getOppositeDirection(dir);
        if (oppositeDir === null) {
          throw new Error("Opposite direction should not be null");
        }
        curr.push([nextIndex, oppositeDir]);
      }
    }
    lineEnds.push(Array.from(ends));
  }
  return lineEnds;
}

function getRestore() {
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < matrix.length; i++) {
      for (let j = 0; j < matrix[i].length; j++) {
        changed = restoreDamageTiles(i, j, matrix) || changed;
      }
    }
  }
}

function getOriginal(data) {
  let matrix = [];
  var row;
  for (let i = 0; i < data.lines.length; i++) {
    row = [];
    for (let j = 0; j < data.lines[i].length; j++) {
      if (data.lines[i][j] === '#') {
        row.push(new Set())
        continue;
      }
      if (data.lines[i][j] === '.') {
        row.push(new Set([Direction.Up, Direction.Down, Direction.Left, Direction.Right]));
        continue;
      }
      if (data.lines[i][j] === '|') {
        row.push(new Set([Direction.Up, Direction.Down]));
        continue;
      }
      if (data.lines[i][j] === '-') {
        row.push(new Set([Direction.Left, Direction.Right]));
        continue;
      }
      if (data.lines[i][j] === 'F') {
        row.push(new Set([Direction.Down, Direction.Right]));
        continue;
      }
      if (data.lines[i][j] === 'L') {
        row.push(new Set([Direction.Up, Direction.Right]));
        continue;
      }
      if (data.lines[i][j] === '7') {
        row.push(new Set([Direction.Down, Direction.Left]));
        continue;
      }
      if (data.lines[i][j] === 'J') {
        row.push(new Set([Direction.Up, Direction.Left]));
        continue;
      }
    }
    matrix.push(row);
  }
  return matrix;
}

function restoreDamageTiles(r, c) {
  let originalSize = matrix[r][c].size;
  if (matrix[r][c].size === 0 || matrix[r][c].size === 2) {
    return false;
  }
  if (matrix[r][c].size === 1) {
    throw new Error("Tile has only one possible direction");
  }
  let assignedAndAccessibleNeighbors = new Set();

  if (r == 0 || !matrix[r-1][c].has(Direction.Down)) {
    matrix[r][c].delete(Direction.Up);
  } else if (matrix[r-1][c].size === 2) {
    assignedAndAccessibleNeighbors.add(Direction.Up);
  }
  
  if (r == matrix.length - 1 || !matrix[r+1][c].has(Direction.Up)) {
    matrix[r][c].delete(Direction.Down);
  } else if (matrix[r+1][c].size === 2) {
    assignedAndAccessibleNeighbors.add(Direction.Down);
  }

  if (c == 0 || !matrix[r][c-1].has(Direction.Right)) {
    matrix[r][c].delete(Direction.Left);
  } else if (matrix[r][c-1].size === 2) {
    assignedAndAccessibleNeighbors.add(Direction.Left);
  }

  if (c == matrix[r].length - 1 || !matrix[r][c+1].has(Direction.Left)) {
    matrix[r][c].delete(Direction.Right);
  } else if (matrix[r][c+1].size === 2) {
    assignedAndAccessibleNeighbors.add(Direction.Right);
  }

  if (assignedAndAccessibleNeighbors.size === 2) {
    matrix[r][c] = assignedAndAccessibleNeighbors;
  }
  return matrix[r][c].size !== originalSize;
 }

function calculateTime() {
  let ans = 0;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c].size === 2) {
        let shape = getShapeFromDirection(matrix[r][c]);
        if (shape) {
          ans += TimeConsumption.get(shape) * (r + c * 1000 + 1)
        }
      }
    }
  }
  return ans;
}

function getShapeFromDirection(direction) {
  if (direction.size !== 2) {
    return null;
  }
  if (direction.has(Direction.Up)) {
    if (direction.has(Direction.Right)) {
      return 'L';
    }
    if (direction.has(Direction.Left)) {
      return 'J';
    }
    if (direction.has(Direction.Down)) {
      return '|';
    }
  }
  if (direction.has(Direction.Down)) {
    if (direction.has(Direction.Left)) {
      return '7';
    }
    if (direction.has(Direction.Right)) {
      return 'F';
    }
  }
  if (direction.has(Direction.Left) && direction.has(Direction.Right)) {
    return '-';
  }
  return null;
}

function getNextIndex(r, c, rowLen, colLen, direction) {
  switch (direction) {
    case Direction.Up:
      if (r > 0) {
        r--;
      } else {
        return null;
      }
      break;
    case Direction.Down:
      if (r < rowLen - 1) {
        r++;
      } else {
        return null;
      }
      break;
    case Direction.Left:
      if (c > 0) {
        c--;
      } else {
        return null;
      }
      break;
    case Direction.Right:
      if (c < colLen - 1) {
        c++;
      } else {
        return null;
      }
      break;
    default:
      return null;
  }
  return r * colLen + c;
}

function getOppositeDirection(direction) {
  switch (direction) {
    case Direction.Up:
      return Direction.Down;
    case Direction.Down:
      return Direction.Up;
    case Direction.Left:
      return Direction.Right;
    case Direction.Right:
      return Direction.Left;
    default:
      return null;
  }
}

const data = new Data('d09/data.txt');
//const data = new Data('d09/example.txt');
const matrix = getOriginal(data);
getRestore();
console.log("Part 1: \n%d", part1());
console.log("Part 2: \n%d", part2());
