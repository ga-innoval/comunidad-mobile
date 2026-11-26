export function getTotalVotes(choices: { votes: number }[] | undefined | null) {
  return choices ? choices.reduce((acc, cur) => acc + cur.votes, 0) : 0;
}

/** Porcentaje redondeado al entero. GOTCHA: la suma puede no dar exactamente 100%. */
export function getVotePercentage(votes: number, totalVotes: number) {
  return ((votes * 100) / totalVotes).toFixed() + '%';
}
