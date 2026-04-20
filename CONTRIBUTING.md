# Contributing

Contributions welcome from developers, researchers, and dietitians.

## Formula Contributions

If you want to add a new BMR/TDEE formula:
1. The formula must be published in a peer-reviewed journal
2. Add the full citation to README.md's "Scientific Basis" section
3. Add the implementation to `src/index.ts` with the formula source as a comment
4. Add reference values from the paper for unit tests

## Bug Reports

If calculated values differ from another reputable calculator or published reference:
- Open an issue with: input values, expected output, your source, actual output
- For formula discrepancies, link to the source paper

## Testing

```bash
npm test
```

All PRs must maintain 100% passing tests. New formulas require at least 3 reference test cases from the original paper or a trusted calculator.
