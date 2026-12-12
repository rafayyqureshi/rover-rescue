# Rover Rescue

A lexicographic path search first minimizes the number of removed walls and then minimizes path cost, with water priced at four steps. Costs refer to the toy grid. The separate lab trains policies by trial and error.

## Lab companion

Open [Train rover](web/lab.html) for the separate PolicyGarden workspace. The following notes refer to that companion.

## An editable Markov decision process

A virtual rover starts on a 7 × 11 grid. A flower terminates a successful episode. Ponds terminate failed episodes and trees block movement. Use the paint tools to modify terrain and retrain, inspect four action values per state or export the model and recent learning history.

The learner uses a seeded epsilon-greedy policy and tabular off-policy Q-learning. Each update nudges an action value toward the immediate reward plus 0.95 times the next state's best estimate. Terminal targets exclude future value. Slip sends the rover sideways with equal probability to the left and right. A value-iteration baseline knows this transition model and calculates an expected return for all four actions until convergence or 600 sweeps.

Every preset opens with 1,500 training episodes. The evaluation uses a separate deterministic random stream and 100 trials of up to 150 moves. The animated greedy rollout suppresses slip to expose policy loops. The history groups training outcomes into windows of 50, retaining at most 5,000 episodes.

Reward optimization and raw success rate are different objectives. A fixed seed does not establish generalization. Some custom worlds are unsolvable. The simulation controls no hardware. In an interview, explain why a loop in deterministic replay can coexist with successful stochastic episodes, or compare the sample complexity of learning with the cost of knowing a transition model.

Tests cover legal moves, rewards, seeded reproducibility, reachable worlds, a trapped rover and a closed-form discounted return. [Reinforcement learning notes](https://inst.eecs.berkeley.edu/~cs188/textbook/rl/)
