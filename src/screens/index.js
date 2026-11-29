// Every screen, by the name used with go('name').

import { titleScreen } from './title.js';
import { countScreen } from './count.js';
import { namesScreen } from './names.js';
import { wordsScreen } from './words.js';
import { statementScreen } from './statement.js';
import { voteScreen } from './vote.js';
import { tieScreen } from './tie.js';
import { revealScreen } from './reveal.js';
import { gameOverScreen } from './game-over.js';

export const screens = {
  title: titleScreen,
  count: countScreen,
  names: namesScreen,
  words: wordsScreen,
  statement: statementScreen,
  vote: voteScreen,
  tie: tieScreen,
  reveal: revealScreen,
  gameOver: gameOverScreen,
};
