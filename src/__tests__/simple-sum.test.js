function sum(a, b) {
  return a + b;
}

describe('Simple Sum Test', () => {
  it('should add 1 + 2 to equal 3', () => {
    console.log('Running simple sum test...');
    expect(sum(1, 2)).toBe(3);
  });
});
