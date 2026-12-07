const { Data } = require('../readfile.js');

class Points {
  constructor() {
    this.ops = new Map();
    this.indices = new Map();
  }

  define(name, op) {
    if (this.ops.has(name)) {
      throw new Error(`Point ${name} is already defined`);
    }
    this.ops.set(name, op);
  }

  loadAll() {
    let found = [];
    while(true) {
      for (let [name, op] of this.ops) {
        if (op.type ==='at') {
          this.indices.set(op.point, [op.x, op.y]);
          found.push(name);
          continue;
        }
        if (op.type === 'delta') {
          if (this.indices.get(op.from)) {
            const [x, y] = this.indices.get(op.from);
            this.indices.set(op.point, [x + op.dx, y + op.dy]);
            found.push(name);
            continue;
          }
          if (this.indices.get(op.point)) {
            this.indices.set(op.from, [this.indices.get(op.point)[0] - op.dx, this.indices.get(op.point)[1] - op.dy]);
            found.push(name);
            continue;
          }

        } else if (op.type === 'between') {
          if (this.indices.get(op.a) && this.indices.get(op.b)) {
            const [xa, ya] = this.indices.get(op.a);
            const [xb, yb] = this.indices.get(op.b);
            this.indices.set(op.point, [Math.floor((xa + xb) / 2), Math.floor((ya + yb) / 2)]);
            found.push(name);
            continue;
          }
          if (this.indices.get(op.a) && this.indices.get(op.point)) {
            const [xa, ya] = this.indices.get(op.a);
            const [x, y] = this.indices.get(op.point);
            this.indices.set(op.b, [2* x - xa, 2 * y - ya]);
            found.push(name);
            continue;
          }
          if (this.indices.get(op.b) && this.indices.get(op.point)) {
            const [xb, yb] = this.indices.get(op.b);
            const [x, y] = this.indices.get(op.point);
            this.indices.set(op.a, [2 * x - xb, 2 * y - yb]);
            found.push(name);
            continue;
          }
        }
      } 
      if (found.length === 0) {
        break;
      }
      for (const name of found) {
        this.ops.delete(name);
      }
      found = [];
    }
  }

}

function part1() {
  return points.indices.get('SHOVEL').join(',');
}

function exactFromLines(data) {
  const points = new Points();
  for (const line of data.lines) {
    let m;
    if ((m = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/))) {
      points.define(m[1], { point: m[1], type: 'at', x: Number(m[2]), y: Number(m[3]) });
    } else if ((m = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/))) {
      points.define(m[1] + "+" + m[4], { point: m[1], type: 'delta', dx: Number(m[2]), dy: Number(m[3]), from: m[4] });
      
    } else if ((m = line.match(/^(\w+) is between (\w+) and (\w+)$/))) {
      points.define(m[1] +"+" + m[2] + "+" + m[3], { point: m[1], type: 'between', a: m[2], b: m[3] });
    }
  }
  return points;
}

const data = new Data('d07/data.txt');
// const data = new Data('d07/example.txt');
const points = exactFromLines(data);
points.loadAll();


console.log("Part 1: \n%s", part1());
console.log("Part 2: \n%s", part2());
