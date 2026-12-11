const fs = require('fs');
const path = require('path');

class Data {
  constructor(file) {
    const text = fs.readFileSync(path.join(__dirname, file), 'utf8');
    this.lines = text.split('\n').filter(l => l.length > 0);
    this.linesWithEmpty = text.split('\n');
    this.rows = this.lines.map(l => l.split(' '));
  }

  get rowNumbers() {
    return this.rows.map(l => parseInt(l, 10));
  }
}

module.exports = { Data };