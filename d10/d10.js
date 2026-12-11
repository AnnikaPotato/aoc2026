const { Data } = require('../readfile.js');

function part1(matrices) {
  let ans = 1;
  var curr;
  for (let matrix of matrices) {
    curr = 0;
    for (let steps of bfs(matrix)) {
      curr += steps.length - 1;
    }
    ans *= curr;
  }
  return ans;
}

function part2(matrices) {
  let ans = 1;
  var curr
  for (let matrix of matrices) {
    curr = aSearch(matrix);
    ans *= curr;
  }
  return ans;
}

class MinHeap {
  constructor() { this.a = []; }
  size() { return this.a.length; }
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      while (true) {
        let l = 2 * i + 1, r = l + 1, m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

function aSearch(matrix) {
  let r = matrix.length, c = matrix[0].length;
  let [robots, shelters] = findRobotsAndShelters(matrix);

  let dist = Array.from({ length: r }, () => Array(c).fill(-1));
  for (let s of shelters) {
    getDistanceMatrixFromPoint(matrix, Math.floor(s / c), s % c, dist);
  }

  let isShelter = new Set(shelters);
  // h: the farthest any robot is from its own shelter
  function heur(st) {
    let worst = 0;
    for (let i = 0; i < st.length; i++) {
      let row = Math.floor(st[i] / c);
      let col = st[i] % c;
      if (dist[row][col] > worst) worst = dist[row][col];
    }
    return worst;
  }

  // string form of a state, used as the key in `best`
  function key(st) {
    return st.join(',');
  }

  // goal: every robot is standing on a shelter
  function goal(st) {
    for (let i = 0; i < st.length; i++) {
      if (!isShelter.has(st[i])) return false;
    }
    return true;
  }

  let best = new Map([[key(robots), 0]]);
  let pq = new MinHeap();
  pq.push([heur(robots), 0, robots]); // [f, g, state]

  while (pq.size() > 0) {
    let [, g, st] = pq.pop();
    if (goal(st)) return g;
    if (g > best.get(key(st))) continue;
    for (let di of directions) {
      let next = st.map(i => applyMovement(i, di, dist));
      let k = key(next), ng = g + 1;
      if (best.has(k) && best.get(k) <= ng) continue;
      best.set(k, ng);
      pq.push([ng + heur(next), ng, next]);
    }
  }
  return -1;
}

function applyMovement(idx, di, robotDistanceMap) {
  let r = Math.floor(idx / robotDistanceMap[0].length);
  let c = idx % robotDistanceMap[0].length;
  let nr = r + di[0];
  let nc = c + di[1];
  if (nr < 0 || nr >= robotDistanceMap.length || nc < 0 || nc >= robotDistanceMap[0].length || robotDistanceMap[nr][nc] === -1) {
    nr = r;
    nc = c;
  }
  return nr * robotDistanceMap[0].length + nc;
}

function findRobotsAndShelters(matrix) {
  let robots = [];
  let shelters = [];
  let rowLen = matrix.length;
  let colLen = matrix[0].length;
  for (let i = 0; i < rowLen; i++) {
    for (let j = 0; j < colLen; j++) {
      if (matrix[i][j] === "@") {
        robots.push(i * colLen + j);
      } else if (matrix[i][j] === "S") {
        shelters.push(i * colLen + j);
      }
    }
  }
  return [robots, shelters];
}


function getDistanceMatrixFromPoint(matrix, r, c, dist) {
  let rowLen = matrix.length;
  let colLen = matrix[0].length;
  let queue = [];
  dist[r][c] = 0;
  queue.push([r, c]);
  while (queue.length > 0) {
    let [cr, cc] = queue.shift();
    for (let [dr, dc] of directions) {
      let nr = cr + dr;
      let nc = cc + dc;
      if (nr < 0 || nr >= rowLen || nc < 0 || nc >= colLen) continue;
      if (matrix[nr][nc] === "#") continue;
      if (dist[nr][nc] === -1) {
        dist[nr][nc] = dist[cr][cc] + 1;
        queue.push([nr, nc]);
      }
    }
  }
  return dist;
}


function bfs(matrix) {
  let ans = [];
  let rowLen = matrix.length;
  let colMax = matrix[0].length;
  var found;
  var seen;
  var stack;
  var index, indices;
  var r, c;
  for (let i = 0; i < rowLen; i++) {
    for (let j = 0; j < colMax; j++) {
      index = i * colMax + j;
      if (matrix[i][j] != "S") continue;
      seen = new Set();
      found = false;
      stack = [[index]];
      seen.add(index);
      while (stack.length > 0) {
        indices = stack.shift();
        r = Math.floor(indices[indices.length - 1] / colMax);
        c = indices[indices.length - 1] % colMax;
        for (let [dr, dc] of directions) {
          let nr = r + dr;
          let nc = c + dc;
          if (nr < 0 || nr >= rowLen || nc < 0 || nc >= colMax) continue;
          index = nr * colMax + nc;
          if (seen.has(index)) continue;
          if (matrix[nr][nc] === "@") {
            ans.push([...indices, index]);
            found = true;
            break;
          }
          if (matrix[nr][nc] !== ".") continue;
          stack.push([...indices, index]);
          seen.add(index);
        }
        if (found) break;
      }
    }
  }
  return ans;
}


function getMatrices(data) {
  let matrices = [];
  let i = 0;
  let curr = [];
  let row = [];
  while (i < data.length) {
    if (data[i] === '') {
      if (curr.length > 0) {
        matrices.push(curr);
        curr = [];
        i++;
      }
      continue
    }
    row = data[i].split('');
    curr.push(row);
    i++;
  }
  if (curr.length > 0) {
    matrices.push(curr);
  }
  return matrices;
}



 const data = new Data('d10/data.txt');
//const data = new Data('d10/example.txt');
const matrices = getMatrices(data.linesWithEmpty);
const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
console.log("Part 1: \n%d", part1(matrices));
console.log("Part 2: \n%d", part2(matrices));
