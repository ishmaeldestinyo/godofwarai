import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import HomeScreen from './src/screens/Homescreen';
import GameScreen from './src/screens/Gamescreen';
import GameOverScreen from './src/screens/GameOverScreen';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [finalScore, setFinalScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const startGame = () => setScreen('game');

  const endGame = (score) => {
    setFinalScore(score);
    if (score > highScore) setHighScore(score);
    setScreen('gameover');
  };

  const goHome = () => setScreen('home');

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#050A18" />
      {screen === 'home' && (
        <HomeScreen onPlay={startGame} highScore={highScore} />
      )}
      {screen === 'game' && (
        <GameScreen onGameOver={endGame} />
      )}
      {screen === 'gameover' && (
        <GameOverScreen
          score={finalScore}
          highScore={highScore}
          onReplay={startGame}
          onHome={goHome}
        />
      )}
    </>
  );
}