const { Data } = require('../readfile.js');
const { rrefWithSteps } = require('./gauss.js');

function part2() {
  let uniquePoints = new Set();
  let equationList = [];
  readData(uniquePoints, equationList);
  let pointsMap = new Map();
  let i = 0;
  for (const point of uniquePoints) {
    pointsMap.set(point, i++);
  }
  let count = uniquePoints.size;
  let xMatrix = [];
  let yMatrix = [];
  for (const eq of equationList) {
    let rowX = new Array(count + 1).fill(0);
    let rowY = new Array(count + 1).fill(0);
    if (eq.type === 'at') {
      rowX[pointsMap.get(eq.point)] = 1;
      rowY[pointsMap.get(eq.point)] = 1;
      rowX[count] = eq.x;
      rowY[count] = eq.y;
      xMatrix.push(rowX);
      yMatrix.push(rowY);
      continue;
    }
    if (eq.type === 'delta') {
      rowX[pointsMap.get(eq.point)] = 1;
      rowY[pointsMap.get(eq.point)] = 1;
      rowX[pointsMap.get(eq.from)] = -1;
      rowY[pointsMap.get(eq.from)] = -1;
      rowX[count] = eq.dx;
      rowY[count] = eq.dy;
      xMatrix.push(rowX);
      yMatrix.push(rowY);
      continue;
    }
    if (eq.type === 'between') {
      rowX[pointsMap.get(eq.point)] = 2;
      rowY[pointsMap.get(eq.point)] = 2;
      rowX[pointsMap.get(eq.a)] = -1;
      rowY[pointsMap.get(eq.a)] = -1;
      rowX[pointsMap.get(eq.b)] = -1;
      rowY[pointsMap.get(eq.b)] = -1;
      xMatrix.push(rowX);
      yMatrix.push(rowY);
      continue;
    }
  }
  let xRref = rrefWithSteps(xMatrix);
  let yRref = rrefWithSteps(yMatrix);
  let index = pointsMap.get('X');
  let xRow = xRref.pivots.indexOf(index);
  let yRow = yRref.pivots.indexOf(index);
  return { x: xRref.rref[xRow][count], y: yRref.rref[yRow][count] };
}

function readData(points, equationList) {
  for (const line of data.lines) {
    let m;
    if ((m = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/))) {
      points.add(m[1]);
      equationList.push({ type: 'at', point: m[1], x: Number(m[2]), y: Number(m[3]) });
    } else if ((m = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/))) {
      points.add(m[1]);
      points.add(m[4]);
      equationList.push({ type: 'delta', point: m[1], dx: Number(m[2]), dy: Number(m[3]), from: m[4] });      
    } else if ((m = line.match(/^(\w+) is between (\w+) and (\w+)$/))) {
      points.add(m[1]);
      points.add(m[2]);
      points.add(m[3]);
      equationList.push({ type: 'between', point: m[1], a: m[2], b: m[3] });
    }
  }
}

const data = new Data('d07/data.txt');
// const data = new Data('d07/example.txt');
let ans = part2(); 
console.log("Part 2: \n%s", ans.x + "," + ans.y);
