import { Audio } from 'expo-av';

const effects = {
  click: require('../../assets/audio/click.wav'),
  correct: require('../../assets/audio/correct.wav'),
  wrong: require('../../assets/audio/wrong.wav'),
  joker: require('../../assets/audio/joker.wav'),
  victory: require('../../assets/audio/victory.wav'),
  gameOver: require('../../assets/audio/gameOver.wav'),
};

class SoundManager {
  constructor() {
    this.sounds = {};
    this.bgMusic = null;
    this.enabled = true;
    this.musicEnabled = false;
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return;

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      this.initialized = true;
    } catch (error) {
      console.warn('SoundManager init:', error);
    }
  }

  async loadAll() {
    if (!this.loading) this.loading = this.loadEffects();
    return this.loading;
  }

  async loadEffects() {
    await this.init();
    await Promise.all(
      Object.entries(effects).map(async ([name, source]) => {
        try {
          const { sound } = await Audio.Sound.createAsync(source);
          this.sounds[name] = sound;
        } catch (error) {
          console.warn(`SoundManager load(${name}):`, error);
        }
      }),
    );
  }

  async play(name) {
    if (!this.enabled) return;

    try {
      if (!this.sounds[name]) await this.loadAll();
      if (!this.enabled) return;
      const sound = this.sounds[name];

      if (!sound) {
        return;
      }

      await sound.replayAsync();
    } catch (error) {
      console.warn(`SoundManager play(${name}):`, error);
    }
  }

  async playBgMusic() {
    if (!this.musicEnabled) return;

    try {
      if (!this.track) {
        this.track = Audio.Sound.createAsync(
          require('../../assets/audio/music.mp3'),
          {
            isLooping: true,
            volume: 0.4,
          },
        ).then(({ sound }) => sound);
      }
      this.bgMusic = await this.track;
      if (this.musicEnabled) await this.bgMusic.playAsync();
    } catch (error) {
      this.track = null;
      console.warn('Background music:', error);
    }
  }

  async stopBgMusic() {
    try {
      if (this.bgMusic) await this.bgMusic.pauseAsync();
    } catch (error) {
      console.warn('Background music:', error);
    }
  }

  async onCorrect() {
    return this.play('correct');
  }

  async onWrong() {
    return this.play('wrong');
  }

  async onVictory() {
    return this.play('victory');
  }

  async onGameOver() {
    return this.play('gameOver');
  }

  async onClick() {
    // Important : cette fonction doit toujours se terminer
    // pour permettre à CategoriesScreen de naviguer vers Quiz.
    return this.play('click');
  }

  async onJoker() {
    return this.play('joker');
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;

    if (!enabled) {
      this.stopBgMusic();
    } else {
      this.playBgMusic();
    }
  }

  async unloadAll() {
    try {
      await this.loading;
      this.loading = null;
      this.musicEnabled = false;
      const track = await this.track;
      if (track) await track.unloadAsync();
      this.track = null;
      this.bgMusic = null;

      for (const key of Object.keys(this.sounds)) {
        try {
          await this.sounds[key].unloadAsync();
        } catch (error) {
          console.warn(`SoundManager unload(${key}):`, error);
        }
      }

      this.sounds = {};
      this.initialized = false;
    } catch (error) {
      console.warn('SoundManager unloadAll:', error);
    }
  }
}

export default new SoundManager();
