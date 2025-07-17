// @jest-environment node

const sum = (a, b) => a + b;

describe('Basic Test', () => {
  beforeAll(() => {
    console.log('Before all tests');
  });

  afterAll(() => {
    console.log('After all tests');
  });

  test('adds 1 + 2 to equal 3', () => {
    console.log('Running test: adds 1 + 2 to equal 3');
    expect(sum(1, 2)).toBe(3);
  });

  test('object assignment', () => {
    console.log('Running test: object assignment');
    const data = { one: 1 };
    data['two'] = 2;
    expect(data).toEqual({ one: 1, two: 2 });
  });
});
