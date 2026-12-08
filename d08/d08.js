const { Data } = require('../readfile.js');

function part1() {
  let password = Array(passwordStart + passwordLen);
  for (let i = 0; i < seed.length; i++) {
    password[i] = seed[i];
  }
  let subStringLen = 1;
  let leftPtr = 0;
  let rightPtr = leftPtr + subStringLen;
  let ptr = seed.length;
  while (ptr < password.length) {
    for (let i = rightPtr - 1; i >= leftPtr; i--) {
      password[ptr] = password[i];
      ptr++;
      if (ptr >= password.length) break;
    }
    leftPtr++;
    subStringLen++;
    rightPtr = leftPtr + subStringLen;
  }
  return password.slice(passwordStart-1, passwordStart + passwordLen-1).join('');
}

function part2() {
  let password = Array(seed.length + 1);
  password[0] = '-';
  for (let i = 0; i < seed.length; i++) {
    password[i + 1] = seed[i];
  }

  let ans = [];
  const newPasswordStart = 100000000000000 + passwordStart;

  for (let i = 0; i < passwordLen; i++) {
    ans.push(dp(seed, newPasswordStart - 1 + i));
  }
  return ans.join('');
}

function dp(password, index) {
  if (memo.has(index)) {
    return memo.get(index)
  };
  if (index < password.length) {
    return password[index]
  };
  let { n, c } = breakdownIndex(index - password.length);
  let ans = dp(password, n + (n - c));
  memo.set(index, ans);
  return ans;
}

// the length growth of tail is 1 + 2 + 3 + ... + n, 
// thus, the new substring starting at index x is copied from the previous substring starting from n.
function breakdownIndex(index) {
  // x = n * (n + 1) / 2 + c => n^2 + n - 2 * x = 0
  // x = (-b +- sqrt(b^2 - 4 * a * c)) / (2 * a).
  // x should be greater than 0 so the negative root is dropped
  let n = Math.floor((Math.sqrt(8 * index + 1) - 1) / 2);
  // get the position within the current substring of length n
  while (n * (n + 1) / 2 > index) n--;
  while ((n + 1) * (n + 2) / 2 <= index) n++;
  const c = index - n * (n + 1) / 2;
  return { n, c };
}



const data = new Data('d08/data.txt');
//const data = new Data('d08/example.txt');
const seed = data.lines[0].split(':')[1].trim();
const passwordLen = Number(data.lines[2].split(':')[1].trim());
const passwordStart = Number(data.lines[1].split(':')[1].trim());
const memo = new Map();

console.log("Part 1: \n%s", part1());
console.log("Part 2: \n%s", part2());
