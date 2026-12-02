# makefun-nonogram-solver

[![Competition](https://make.fun/badge/nonogram-solver-01-run-20261202.svg)](https://make.fun/c/nonogram-solver-01-run-20261202)
[![rank](https://make.fun/badge/nonogram-solver-01-run-20261202/naufyy/makefun-nonogram-solver/rank.svg)](https://make.fun/c/nonogram-solver-01-run-20261202/leaderboard)
[![reward](https://make.fun/badge/nonogram-solver-01-run-20261202/naufyy/makefun-nonogram-solver/reward.svg)](https://make.fun/c/nonogram-solver-01-run-20261202)

A fast exact nonogram solver in a single TypeScript file: line solving by forward/backward DP, propagation to a fixed point, full probing of every unknown cell, and depth-first search. It solves 6 of the 10 practice puzzles within the 60-second wall budget.

## Run it

```sh
node main.ts
```

Reads every instance under `$MAKEFUN_INPUT_DIR` (default `/input`) and writes `solution.txt` for each under `$MAKEFUN_OUTPUT_DIR` (default `/output`).
