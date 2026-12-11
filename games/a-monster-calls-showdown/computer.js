export const difficulties = {
  easy: {
    label: "Easy",
    description: "The computer picks at random and misses more often.",
    accuracy: 0.55
  },
  medium: {
    label: "Medium",
    description: "The computer looks for stronger attacks and sometimes takes a risk.",
    accuracy: 0.75
  },
  difficult: {
    label: "Difficult",
    description: "The computer drafts for matchups and plans when to use signature moves.",
    accuracy: 0.92
  }
};

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function strongest(items, score) {
  return items.reduce((best, item) => score(item) > score(best) ? item : best);
}

export function pickFighter({ difficulty, available, opponents, stats, costs, draftPoints }) {
  if (difficulty === "easy") return randomChoice(available);

  function score(card) {
    const ratings = stats.map(stat => card[stat]);
    const price = draftPoints ? 5 * costs[card.i] : 0;
    if (difficulty === "medium" || !opponents.length) {
      return card.hp * 0.35 + Math.max(...ratings) + ratings.reduce((a, b) => a + b, 0) * 0.18 - price;
    }
    const matchups = opponents.map(opponent => {
      const bestAttack = Math.max(...stats.map(stat => card[stat] - opponent[stat]));
      const theirBestAttack = Math.max(...stats.map(stat => opponent[stat] - card[stat]));
      return bestAttack - 0.55 * theirBestAttack;
    });
    return card.hp * 0.4 + matchups.reduce((a, b) => a + b, 0) / opponents.length - price;
  }

  return strongest(available, score);
}

export function pickMove({ difficulty, stats, attacker, defender, defenderHP, signatureReady, questionsOn, damage }) {
  const moves = signatureReady ? [...stats, "sig"] : stats;
  const accuracy = questionsOn ? difficulties[difficulty].accuracy : 1;

  let move;
  if (difficulty === "easy" || (difficulty === "medium" && !signatureReady && Math.random() < 0.3)) {
    move = randomChoice(moves);
  } else if (difficulty === "medium") {
    move = signatureReady ? "sig" : strongest(stats, stat => attacker[stat] - defender[stat]);
  } else {
    // Compare every possible damage roll from the same rules the player uses.
    move = strongest(moves, stat => {
      const signature = stat === "sig";
      const rolls = Array.from({ length: signature ? 11 : 7 }, (_, roll) =>
        signature ? 30 + roll : damage(attacker[stat], defender[stat], roll)
      );
      const hitChance = signature ? 1 : accuracy;
      const damageOrKnockout = rolls.reduce((total, hit) =>
        total + Math.min(defenderHP, hit) + (hit >= defenderHP ? 18 : 0), 0
      );
      return hitChance * damageOrKnockout / rolls.length - (signature ? 7 : 0);
    });
  }

  return { move, hits: move === "sig" || Math.random() < accuracy };
}
