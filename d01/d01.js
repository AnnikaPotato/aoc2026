const { Data } = require('../readfile.js');

const data = new Data('d01/data.txt');
//const data = new Data('d01/example.txt');
const map = new Map();

for (num of data.rowNumbers) {
  map.set(num, (map.get(num) || 0) + 1);
}

//const byValue = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
const byValue = Array.from(map.entries()).sort((a, b) => a[1] - b[1]);
let ans = 1;
for (let i = 0; i < 3; i++) {
  ans *= byValue[i][0];
}
console.log(ans);
