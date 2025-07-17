describe('Simple Test Suite', () => {
  console.log('Running simple test suite...');
  
  test('addition works', () => {
    console.log('Running addition test...');
    expect(1 + 1).toBe(2);
  });

  test('subtraction works', () => {
    console.log('Running subtraction test...');
    expect(5 - 3).toBe(2);
  });

  test('async test', async () => {
    console.log('Running async test...');
    const value = await Promise.resolve(42);
    expect(value).toBe(42);
  });
});
