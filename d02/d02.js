const { Data } = require('../readfile.js');
class WayPointMap {
  constructor(waypoints) {
    this.len = waypoints.length;
    this.map = new Map();
    for (let i = 0; i < this.len; i++) {
      const waypoint = waypoints[i];
      if (!this.map.has(waypoint)) {
        this.map.set(waypoint, []);
      }
      this.map.get(waypoint).push(i);
    }
  }
}

function findNextPtr(start, indices) {
    for (let i = 0; i < indices.length; i++) {
        if (indices[i] > start) {
            return indices[i];
        }
    }
    return indices[0];
}

function part1() {
    let loop = 0;
    let tail = 0;
    let lastIndex = 0;
    var curr;
    for (let i = 0; i < program.lines[0].length; i++) {
        curr = program.lines[0][i];
        tail = findNextPtr(lastIndex, wayPointMap.map.get(curr));
        if (tail <= lastIndex) {
            loop++;
        } 
            lastIndex = tail;
    }
    return loop * wayPoints.length + tail;
}

function part2() {
    let stepMaps = new Map();
    for (let i = 0; i < program.lines[0].length; i++) {
        stepMaps.set(program.lines[0][i], (stepMaps.get(program.lines[0][i]) || 0) + 1);
    }

    let loop = 0;
    let tail = 0;
    var currCandidates;
    var currMax;
    var selectNext;
    while (true){
        currCandidates = new Map();
        currMax = -1;
        for (let [key, _] of stepMaps.entries()) {
            currCandidates.set(key, findNextPtr(tail, wayPointMap.map.get(key)));
        }
        // sort key by their next pointer value
        let sortedKeys = Array.from(currCandidates.entries()).sort((a, b) => a[1] - b[1]);
        for (let [key, val] of sortedKeys) {
            if (val < tail) {
                selectNext = key;
                currMax = val;
            } else {
                break;
            }
        }
        if (currMax != -1) {
            loop++;
        } else {
            selectNext = sortedKeys[sortedKeys.length-1][0];
            currMax = sortedKeys[sortedKeys.length-1][1];
        }
        tail = currMax;
        stepMaps.set(selectNext, stepMaps.get(selectNext) - 1);
        if (stepMaps.get(selectNext) === 0) {
            stepMaps.delete(selectNext);
        }

        if (stepMaps.size === 0) {
            break;
        }
    }
    return loop * wayPoints.length + tail;
}

const program = new Data('d02/data.txt');
//const program = new Data('d02/example.txt');
const wayPoints = "roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv";
const wayPointMap = new WayPointMap(wayPoints);

console.log("Part 1: \n%d", part1());
console.log("Part 2: \n%d", part2());
